# -*- coding: utf-8 -*-
"""Viewer QC Markers v0.23 — Fast Viewer reattach, conservative native tick-grid alignment, marker drag, QC CSV and snapshot, Nuke 17."""
import json
import csv
import os
import re
import time
from datetime import datetime
import nuke
try:
    from PySide6 import QtCore, QtGui, QtWidgets
    from shiboken6 import isValid, getCppPointer
except ImportError:
    from PySide2 import QtCore, QtGui, QtWidgets
    from shiboken2 import isValid, getCppPointer

Qt = QtCore.Qt
STORE = 'imok_viewer_markers_v1'
COLORS = {'Yellow': '#e9bb57', 'Red': '#e27373', 'Green': '#78bc8e',
          'Blue': '#75a9e8', 'Purple': '#b48ae5', 'White': '#dddddd'}
DEFAULT = COLORS['Yellow']
_bar = None
_registered = False
VERSION = '0.23'
_NATIVE = False
# The recovery timer belongs to QApplication, not to a disposable Viewer.
_enabled = False
_watchdog = None
_candidate = None
_candidate_hits = 0
_attempt_key = None
_attempts = 0
_recovery_error = None
_MAX_ATTEMPTS = 4
_RECOVERY_MS = 150
_ATTACH_MS = 60
_REFRESH_MS = 80
_RETRY_SECONDS = 0.4
_retry_after = 0.0
_recovery_state = 'not started'
# Remember margins this module actually requested, so a rebuilt native layout
# retaining our reserved row can be adopted without adding another 20 pixels.
_known_margins = {}



def _alive(obj):
    return obj is not None and isValid(obj)


def markers():
    k = nuke.root().knob(STORE)
    if k is None:
        return {}
    data = json.loads(k.value() or '{}')
    if not isinstance(data, dict):
        raise ValueError('Invalid marker storage')
    return {int(f): m for f, m in data.items()}


def save(data):
    root = nuke.root()
    k = root.knob(STORE)
    if k is None:
        k = nuke.String_Knob(STORE, 'Viewer markers')
        k.setFlag(nuke.INVISIBLE)
        root.addKnob(k)
    k.setValue(json.dumps(data, ensure_ascii=True, sort_keys=True))
    if hasattr(root, "setModified"):
        root.setModified(True)
    else:
        nuke.modified(True)
    if _bar is not None:
        try:
            _bar.refresh()
        except RuntimeError:
            pass


def add_marker(frame=None):
    frame = int(nuke.frame() if frame is None else frame)
    data = markers()
    if frame not in data:
        data[frame] = {'note': '', 'color': DEFAULT}
        save(data)
    show()


def edit_marker(frame=None):
    frame = int(nuke.frame() if frame is None else frame)
    data = markers()
    previous = data.get(frame, {'note': '', 'color': DEFAULT})
    dlg = QtWidgets.QDialog(_dialog_parent())
    dlg.setWindowTitle('Marker | Frame {}'.format(frame))
    dlg.resize(360, 185)
    layout = QtWidgets.QFormLayout(dlg)
    note = QtWidgets.QPlainTextEdit(previous['note'])
    note.setPlaceholderText('Enter a note...')
    layout.addRow('Note', note)
    combo = QtWidgets.QComboBox()
    for name, color in COLORS.items():
        pix = QtGui.QPixmap(14, 14)
        pix.fill(QtGui.QColor(color))
        combo.addItem(QtGui.QIcon(pix), name, color)
    combo.setCurrentIndex(max(0, combo.findData(previous['color'])))
    layout.addRow('Color', combo)
    buttons = QtWidgets.QDialogButtonBox(QtWidgets.QDialogButtonBox.Ok |
                                         QtWidgets.QDialogButtonBox.Cancel)
    snapshot = QtWidgets.QPushButton('Snapshot', dlg)
    snapshot.setAutoDefault(False)
    snapshot.setFixedWidth(max(64, snapshot.fontMetrics().horizontalAdvance('Snapshot') + 16))
    snapshot.setToolTip('Save this marker and export the Viewer and visible Node Graph as one PNG.')
    export_path = []
    def choose_snapshot():
        path = _choose_snapshot_path(frame, dlg)
        if path:
            export_path.append(path)
            dlg.done(2)
    snapshot.clicked.connect(choose_snapshot)
    buttons.accepted.connect(dlg.accept)
    buttons.rejected.connect(dlg.reject)
    button_row = QtWidgets.QHBoxLayout()
    button_row.setContentsMargins(0, 0, 0, 0)
    button_row.addWidget(snapshot, 0, Qt.AlignLeft)
    button_row.addStretch(1)
    button_row.addWidget(buttons, 0, Qt.AlignRight)
    layout.addRow(button_row)
    note.setFocus()
    run = getattr(dlg, 'exec', None) or dlg.exec_
    result = run()
    if result == QtWidgets.QDialog.Accepted or (result == 2 and export_path):
        record = {'note': note.toPlainText().strip(), 'color': combo.currentData()}
        data = markers()
        data[frame] = record
        save(data)
        show()
        if result == 2:
            dlg.deleteLater()
            _queue_snapshot(frame, record, export_path[0])


def delete_marker(frame=None):
    frame = int(nuke.frame() if frame is None else frame)
    data = markers()
    if frame in data:
        del data[frame]
        save(data)


def move_marker(source, target, expected=None):
    """Commit once on drop. Never overwrite another marker."""
    source, target = int(source), int(target)
    data = markers()
    if source not in data or (expected is not None and data[source] != expected):
        return False
    if source == target:
        return True
    if target in data:
        return False
    data[target] = data.pop(source)
    save(data)
    return True


def jump(direction):
    here = int(nuke.frame())
    candidates = [f for f in markers() if (f - here) * direction > 0]
    if candidates:
        nuke.frame(min(candidates) if direction > 0 else max(candidates))


def _dialog_parent():
    app = QtWidgets.QApplication.instance()
    for w in app.topLevelWidgets():
        if isinstance(w, QtWidgets.QMainWindow) and w.isVisible():
            return w
    return app.activeWindow()


def _names(w):
    return (w.metaObject().className() + ' ' + w.objectName()).lower()


def _ancestors(w):
    while w is not None:
        yield w
        w = w.parentWidget()


def _find_viewer():
    app = QtWidgets.QApplication.instance()
    under = app.widgetAt(QtGui.QCursor.pos())
    candidates = []
    for w in app.allWidgets():
        if not w.isVisible() or w.width() < 160 or w.height() < 100:
            continue
        if w.isWindow() or isinstance(w, (QtWidgets.QDialog, QtWidgets.QAbstractItemView)):
            continue
        names = _names(w)
        lineage = ' '.join(_names(p) for p in _ancestors(w))
        if 'viewer' in names and 'viewer' in lineage and 'nodegraph' not in names:
            # Prefer a canvas, then a viewer-specific container.
            score = 3 if 'viewergl' in names else 2
        elif ('opengl' in names or 'qglwidget' in names) and 'viewer' in lineage:
            score = 2
        else:
            continue
        if under is not None and (w == under or w.isAncestorOf(under)):
            score += 5
        candidates.append((score, w.width() * w.height(), w))
    return max(candidates, key=lambda item: item[:2])[2] if candidates else None


def debug_widgets():
    app = QtWidgets.QApplication.instance()
    for w in app.allWidgets():
        if w.isVisible() and w.width() >= 100 and w.height() >= 70:
            print('{} | {} | {}x{}'.format(w.metaObject().className(),
                  w.objectName(), w.width(), w.height()))


def _visible_timeline_range(previous=None):
    """Return ((first,last), source, diagnostic) without modifying Nuke."""
    try:
        active = nuke.activeViewer()
        if active is None:
            raise RuntimeError('No active Viewer')
        node = active.node()
        if node is None:
            raise RuntimeError('No active Viewer node')
        fr = node.visibleRange()
        if fr is None:
            raise RuntimeError('No visible frame range')
        first, last = int(fr.first()), int(fr.last())
        if last < first:
            raise ValueError('Reversed visible frame range')
        return (first, last), 'Viewer.visibleRange()', None
    except Exception as exc:
        # Retain the last successful Viewer range across transient pane changes.
        error = '{}: {}'.format(type(exc).__name__, exc)
        if previous is not None:
            return previous, 'last valid Viewer range (temporary)', error
        root = nuke.root()
        first, last = int(root.firstFrame()), int(root.lastFrame())
        return (first, max(first, last)), 'project fallback', error


def _tick_columns(width, height, stride, raw, dpr=1.0):
    """Narrow neutral tick strokes only. No label recognition or OCR.

    Inspect the upper/middle ruler band, not frame labels or the Viewer image.
    Return physical-pixel centers; reject broad horizontal elements.
    """
    if width < 80 or height < 16:
        return []
    y0, y1 = int(height*.34), min(height, int(height*.69)+1)
    minimum = max(2, round(2*dpr))
    max_width = max(2, round(2*dpr))
    # Require consecutive bright, neutral pixels in a narrow vertical stroke.
    cols = []
    for x in range(1, width-1):
        run = best = 0
        for y in range(y0, y1):
            off = y*stride+3*x
            r,g,b = raw[off:off+3]
            if min(r,g,b) >= 125 and max(r,g,b)-min(r,g,b) <= 18:
                run += 1
                best = max(best,run)
            else:
                run = 0
        if best >= minimum:
            cols.append(x)
    runs = []
    for x in cols:
        if runs and x == runs[-1][1]+1:
            runs[-1][1] = x
        else:
            runs.append([x,x])
    return [(a+b)/2.0 for a,b in runs if b-a+1 <= max_width]


def _fit_unit_tick_grid(ticks, first, last, left, right):
    """Conservative fit of one-frame tick intervals to the range estimate.

    Unlabeled ticks alone cannot determine an absolute frame number. Use the
    API range as the prior and accept only a close, unambiguous assignment.
    Never replace or suppress markers if this fit fails.
    """
    span=last-first
    if span < 4 or right<=left:
        return None
    approx=(right-left)/float(span)
    if approx < 12.0:
        return None
    points=sorted(set(float(t) for t in ticks if left-4<=t<=right+4))
    if len(points)<3 or len(points)>span+3:
        return None
    gaps=[b-a for a,b in zip(points,points[1:])]
    unit=sorted(g for g in gaps if .72*approx<=g<=1.28*approx)
    if len(unit)<2:
        return None
    pitch=unit[len(unit)//2]
    indices=[round((x-points[0])/pitch) for x in points]
    if len(set(indices))!=len(indices):
        return None
    if any(abs(x-(points[0]+i*pitch))>max(2.,pitch*.035) for i,x in zip(indices,points)):
        return None
    # Fit all observed ticks; missing ticks (e.g. under the playhead) are OK.
    mi=sum(indices)/len(indices); mx=sum(points)/len(points)
    den=sum((i-mi)**2 for i in indices)
    if not den:
        return None
    scale=sum((i-mi)*(x-mx) for i,x in zip(indices,points))/den
    if not .72*approx<=scale<=1.28*approx:
        return None
    zero=mx-mi*scale
    if max(abs(x-(zero+i*scale)) for i,x in zip(indices,points))>2.0:
        return None
    # A frame number assignment is accepted only if the center of the actual
    # grid is close to the center implied by the API, and the extrapolated
    # endpoints are within one frame of that estimate. Ambiguous half-frame
    # assignments use the original v0.18 mapping instead.
    expected=first+(mx-left)/approx-mi
    anchor=round(expected)
    if abs(expected-anchor)>.35:
        return None
    if max(abs((zero+(f-anchor)*scale)-x) for f,x in ((first,left),(last,right)))>.65*scale:
        return None
    return (anchor,zero,scale)


def _read_tick_columns(slider):
    # QWidget.grab is read-only. Never synthesize clicks, move the timeline,
    # change the playhead, or access the Viewer image.
    pixmap=slider.grab()
    if pixmap.isNull():
        return []
    image=pixmap.toImage().convertToFormat(QtGui.QImage.Format_RGB888)
    width,height=image.width(),image.height()
    stride=image.bytesPerLine()
    bits=image.constBits()
    if hasattr(bits,'setsize'):
        bits.setsize(stride*height)
    ratio=width/float(max(1,slider.width()))
    return [x/ratio for x in _tick_columns(width,height,stride,bytes(bits),ratio)]


class MarkerBar(QtWidgets.QWidget):
    HEIGHT = 20
    LEFT = 58
    RIGHT = 83

    def __init__(self, parent):
        super().__init__(parent)
        self.setObjectName('ImokMarkerStrip')
        # A native child can stack above the native Viewer canvas. Do not
        # force native windows for the ancestor widgets.
        if _NATIVE:
            self.setAttribute(Qt.WA_DontCreateNativeAncestors, True)
            self.setAttribute(Qt.WA_NativeWindow, True)
        self.setAttribute(Qt.WA_OpaquePaintEvent, True)
        self.setMouseTracking(True)
        self.setFocusPolicy(Qt.NoFocus)
        self.setFixedHeight(self.HEIGHT)
        self.setSizePolicy(QtWidgets.QSizePolicy.Expanding, QtWidgets.QSizePolicy.Fixed)
        self._snapshot = None
        self._drag = None
        self._data = {}
        self._range = (1, 100)
        self._last_visible_range = None
        self._range_source = "not read"
        self._range_error = None
        self._mapping = None
        self._mapping_key = None
        self._mapping_at = 0.0
        self._frame = 1
        self._error = None
        self._wanted = True
        self._controls = None
        self._slot = None
        self._slot_attempted = False
        self._checks = 0
        self._track = (self.LEFT, self.LEFT+1)
        self._placement = "not attached"
        self._failure = None
        self._pending = 0
        self._diagnostic = None
        self._paused = False
        self._slider = None
        self._info = None
        self._track = (self.LEFT, max(self.LEFT+1, self.width()-self.RIGHT))
        parent.installEventFilter(self)
        self._timer = QtCore.QTimer(self)
        self._timer.timeout.connect(self.refresh)
        self._timer.start(_ATTACH_MS)
        # Position only after the instance has been fully constructed.


    def eventFilter(self, obj, event):
        if event.type() in (QtCore.QEvent.Resize, QtCore.QEvent.Move,
                           QtCore.QEvent.Show, QtCore.QEvent.Hide):
            # Let the periodic refresh revalidate the geometry. Do not
            # hide on each move/show event (which may cause flickering).
            if event.type() == QtCore.QEvent.Hide:
                self.hide()
        return False

    def set_wanted(self, wanted):
        self._wanted = bool(wanted)
        if not self._wanted:
            self._timer.stop()
            self.hide()
            self._remove_slot()
            self._slot_attempted = False
        elif not self._paused:
            self._timer.start(_ATTACH_MS)
            self.refresh()

    def _remove_slot(self):
        tx, self._slot = self._slot, None
        if tx is None:
            return
        self.hide()
        parent = self.parentWidget()
        layouts = [tx['layout']]
        if _alive(parent):
            controls = _bottom_controls(parent)
            found = _find_timeline_slot(controls) if _alive(controls) else None
            if found is not None:
                candidate = found[0].layout()
                if _alive(candidate) and candidate not in layouts:
                    layouts.append(candidate)
        for lay in layouts:
            if tx['original'] == tx['requested']:
                break  # borrowed empty space; no margin mutation to undo
            if _alive(lay) and tuple(lay.getContentsMargins()) == tx['requested']:
                lay.setContentsMargins(*tx['original'])
                lay.invalidate()
                owner = lay.parentWidget()
                if _alive(owner):
                    owner.updateGeometry()
        self._slider = None

    def _fail(self, reason):
        if self._paused:
            return
        self._paused = True
        self._timer.stop()
        self.hide()
        self._placement = 'not attached'
        self._failure = str(reason)
        print('Viewer QC Markers v{}: {}'.format(VERSION, self._failure))
        if self._diagnostic:
            print('Measured: ' + self._diagnostic)
        try:
            self._remove_slot()
        except Exception as exc:
            print('Margin restore error: {}'.format(exc))
        print('Waiting for a stable Viewer layout; recovery is bounded.')

    def _try_slot(self, controls):
        self._slot_attempted = True
        found = _find_timeline_slot(controls)
        if found is None:
            self._fail('Native timeline anchors not found')
            return
        playback, slider, info, stats = found
        parent = self.parentWidget()
        def rect(w):
            return QtCore.QRect(w.mapTo(parent, QtCore.QPoint()), w.size())
        sr, tr, pr, cr = map(rect, (stats, slider, playback, controls))
        gap = tr.top() - sr.bottom() - 1
        if not (gap == self.HEIGHT or 0 <= gap <= 8) or not (20 <= tr.height() <= 60 and 40 <= pr.height() <= 110):
            self._fail('Unexpected initial geometry: gap={}, slider={}, playback={}'.format(gap,tr.height(),pr.height()))
            return
        lay = playback.layout()
        if not isinstance(lay, QtWidgets.QVBoxLayout):
            self._fail('Playback layout is not QVBoxLayout')
            return
        old = tuple(lay.getContentsMargins())
        # A previous Viewer may have vanished before its margin transaction
        # could be released. Reuse an already allocated row; never add twice.
        if gap == self.HEIGHT:
            requested = old
            original = _known_margins.get(old, old)
        else:
            original = old
            requested = (old[0], old[1]+self.HEIGHT-gap, old[2], old[3])
            _known_margins[requested] = original
        self._slot = dict(layout=lay, original=original, requested=requested,
                          slider_h=tr.height(), playback_h=pr.height(),
                          stats_h=sr.height(), controls_h=cr.height(),
                          before_gap=gap, initial_slider=tr, initial_stats=sr)
        self._pending = 24  # retain ~1.44s initial layout settling budget
        self._checks = 0
        print('QC margin request: {} -> {}; before gap={}px; playback layout items={}; sizeHint={}; minimumSize={}'.format(old,requested,gap,lay.count(),lay.sizeHint(),lay.minimumSize()))
        # One mutation only. No forced geometry, size limits, widget insertion,
        # reparenting, or native child window creation.
        if requested == old:
            print('QC recovery: reusing existing {}px row'.format(gap))
            return
        lay.setContentsMargins(*requested)
        if _alive(lay):
            lay.invalidate()
        if _alive(playback):
            playback.updateGeometry()

    def _slot_rect(self):
        tx = self._slot
        parent = self.parentWidget()
        controls = _bottom_controls(parent)
        if not _alive(controls):
            return None, 'Bottom controls not found after layout request'
        found = _find_timeline_slot(controls)
        if found is None:
            return None, 'Timeline anchors not found after layout request'
        playback, slider, info, stats = found
        lay = playback.layout()
        if not all(_alive(w) for w in (lay, playback, slider, info, stats)):
            return None, 'Native anchors invalid'
        if not all(w.isVisible() for w in (playback,slider,stats)):
            return None, 'Native controls hidden'
        def rect(w):
            return QtCore.QRect(w.mapTo(parent, QtCore.QPoint()), w.size())
        sr,tr,pr,cr = map(rect,(stats,slider,playback,controls))
        gap = tr.top()-sr.bottom()-1
        margins = tuple(lay.getContentsMargins())
        self._diagnostic = 'gap={} margins={} requested={} originalLayoutAlive={} slider={} stats={} playback={} bottom={}'.format(gap,margins,tx['requested'],_alive(tx['layout']),tr,sr,pr,cr)
        if margins != tx['requested']:
            return None, 'Native playback margin request was discarded'
        if gap != self.HEIGHT:
            return None, 'Native layout did not allocate exactly {}px (actual {}px)'.format(self.HEIGHT,gap)
        if tr.height()!=tx['slider_h'] or sr.height()!=tx['stats_h'] or pr.height()<tx['playback_h'] or not parent.rect().contains(cr):
            return None, 'Native controls resized or clipped'
        target = QtCore.QRect(cr.x(),sr.bottom()+1,cr.width(),gap)
        if not cr.contains(target):
            return None, 'Marker row outside controls'
        # Exclude only container ancestors; no visible native leaf or
        # separate control may be covered, including frame entry fields.
        for child in controls.findChildren(QtWidgets.QWidget):
            if not child.isVisible() or child.width()<=0 or child.height()<=0:
                continue
            if child.isAncestorOf(slider) or child.isAncestorOf(stats):
                continue
            if target.intersects(rect(child)):
                return None, 'Marker would overlap '+_names(child)
        for child in parent.children():
            if not isinstance(child,QtWidgets.QWidget) or child in (self,controls) or not child.isVisible():
                continue
            if target.intersects(rect(child)):
                return None, 'Marker would overlap Viewer child '+_names(child)
        self._controls,self._slider,self._info = controls,slider,info
        return target,None

    def _position(self):
        parent = self.parentWidget()
        if self._paused or not self._wanted or not _alive(parent) or not parent.isVisible():
            self.hide()
            return False
        if self._slot is None and not self._slot_attempted:
            controls = _bottom_controls(parent)
            if not _alive(controls):
                self._fail('Native bottom controls not found')
                return False
            self._try_slot(controls)
            return False
        if self._slot is None:
            return False
        target,reason = self._slot_rect()
        if target is None:
            self.hide()
            self._checks = 0
            if self._pending>0:
                self._pending-=1
                return False
            self._fail(reason)
            return False
        self._checks+=1
        if self._checks<3:
            return False
        self._pending=5  # tolerate transient geometry changes (~400ms)
        if self._timer.interval() != _REFRESH_MS:
            self._timer.setInterval(_REFRESH_MS)
        self._placement='between image stats and timeslider / native margin'
        if self.geometry()!=target:
            self.setGeometry(target)
        self._track=_track_bounds(self._controls,self)
        if self.isHidden():
            self.show()
        self.raise_()
        return True

    def refresh(self):
        if self._paused:
            return
        try:
            if not self._position():
                return
        except Exception as exc:
            self._fail('Positioning error: {}'.format(exc))
            return
        try:
            visible, source, diagnostic = _visible_timeline_range(self._last_visible_range)
            if visible != self._range:
                # Never commit a drag based on the old zoom mapping.
                self._cancel_drag()
            self._range = visible
            self._range_source, self._range_error = source, diagnostic
            if diagnostic is None:
                self._last_visible_range = visible
            self._frame = int(nuke.frame())
            self._update_tick_mapping()
            self._data = markers()
            self._error = None
        except Exception as exc:
            self._error = str(exc)
        snap = (self._range, self._frame, self._data, self._error, self.width(), self.height(), self._track, self._mapping)
        if snap != self._snapshot:
            self._snapshot = snap
            self.update()

    def _update_tick_mapping(self):
        first,last=self._range
        left,right=self._track
        slider=self._slider
        now=time.monotonic()
        key=(self._range,self._track,id(slider))
        if key==self._mapping_key and now-self._mapping_at<.20:
            return
        self._mapping_key=key
        self._mapping_at=now
        new=None
        try:
            root=nuke.root()
            full=(int(root.firstFrame()),int(root.lastFrame()))
            # Preserve the original full-range appearance and low-zoom
            # behavior. The limited correction is for useful zoom levels.
            if (_alive(slider) and slider.isVisible() and self._range!=full
                    and self._range_error is None and last-first>=4
                    and (right-left)/float(last-first)>=12):
                origin=slider.mapToGlobal(QtCore.QPoint()).x()-self.mapToGlobal(QtCore.QPoint()).x()
                ticks=[origin+x for x in _read_tick_columns(slider)]
                new=_fit_unit_tick_grid(ticks,first,last,left,right)
        except Exception:
            # A theme, native renderer, or layout may not expose usable ticks.
            # The original mapping is always retained as a fallback.
            new=None
        if new is not None:
            new=tuple(round(v,4) for v in new)
        if self._mapping != new:
            if self._drag is not None:
                old=self.frame_x(self._drag['source'])
                self._mapping=new
                if abs(self.frame_x(self._drag['source'])-old)>2:
                    self._cancel_drag()
            else:
                self._mapping=new

    def _coordinate_mapping(self):
        first,last=self._range
        left,right=self._track
        return self._mapping or (first,left,(right-left)/float(max(1,last-first)))

    def frame_x(self, frame):
        anchor,x,scale=self._coordinate_mapping()
        return int(round(x+(frame-anchor)*scale))

    def frame_at(self, x):
        first,last=self._range
        anchor,ax,scale=self._coordinate_mapping()
        return max(first,min(last,int(round(anchor+(x-ax)/max(.000001,scale)))))

    def _frame_visible(self, frame):
        # Only clip a frame whose corrected position really lies outside
        # the displayed strip. Never hide due to calibration failure.
        return (self._range[0]<=frame<=self._range[1] and
                self._track[0]-4<=self.frame_x(frame)<=self._track[1]+4)

    def marker_at(self, x):
        first, last = self._range
        visible = [f for f in self._data if self._frame_visible(f)]
        f = min(visible, key=lambda f: abs(self.frame_x(f) - x), default=None)
        return f if f is not None and abs(self.frame_x(f) - x) <= 6 else None

    def paintEvent(self, event):
        p = QtGui.QPainter(self)
        p.setRenderHint(QtGui.QPainter.Antialiasing)
        p.fillRect(self.rect(), QtGui.QColor('#303030'))
        left, right = self._track
        h = self.height()
        dy = (h-self.HEIGHT)//2
        p.fillRect(max(0,left-4), 0, max(1,right-left+9), h, QtGui.QColor('#1b1b1b'))
        p.setPen(QtGui.QColor('#484848'))
        p.drawLine(0, 0, self.width()-1, 0)
        p.drawLine(0, h-1, self.width()-1, h-1)
        if self._error:
            p.setPen(QtGui.QColor('#e27373'))
            p.drawText(8, 14, 'Marker storage error')
            p.end()
            return
        first, last = self._range
        font = QtGui.QFont(self.font())
        font.setPixelSize(9)
        p.setFont(font)
        fm = p.fontMetrics()
        # Preview on a copy only; the project data is written on release.
        display = self._data
        drag = self._drag
        if drag is not None and drag['active']:
            source, target = drag['source'], drag['target']
            if source in display and target != source and target not in display:
                display = dict(display)
                display[target] = display.pop(source)
        visible = [(f, m, self.frame_x(f)) for f, m in sorted(display.items())
                   if self._frame_visible(f)]
        p.setPen(QtGui.QColor('#444444'))
        p.drawLine(left, h-3, right, h-3)
        p.setPen(QtGui.QColor('#999999'))
        p.drawText(QtCore.QRect(0,0,max(0,left-5),h), Qt.AlignCenter, 'Markers')
        p.drawText(QtCore.QRect(right+6,0,max(0,self.width()-right-6),h),
                   Qt.AlignCenter, str(len(visible)))
        if self._frame_visible(self._frame):
            p.setPen(QtGui.QPen(QtGui.QColor('#ef984c'), 1))
            x = self.frame_x(self._frame)
            p.drawLine(x, 1, x, h-2)
        # Give each label only the space before the next marker. No overlap.
        for i, (f, m, x) in enumerate(visible):
            c = QtGui.QColor(m['color'])
            p.setPen(Qt.NoPen)
            p.setBrush(c)
            p.drawPolygon(QtGui.QPolygon([QtCore.QPoint(x-3, 5+dy),
                QtCore.QPoint(x+4, 5+dy), QtCore.QPoint(x+4, 11+dy),
                QtCore.QPoint(x, 15+dy), QtCore.QPoint(x-3, 11+dy)]))
            note = m['note'].splitlines()[0] if m['note'] else ''
            next_x = visible[i+1][2] if i+1 < len(visible) else right+4
            text_x = x + 6
            width = min(110, next_x - 6 - text_x, right+4-text_x)
            if note and width >= max(12, fm.horizontalAdvance('…') + 3):
                p.setPen(c)
                p.save()
                p.setClipRect(text_x, 1, width, h-2)
                p.drawText(text_x, 12+dy, fm.elidedText(note, Qt.ElideRight, width))
                p.restore()
        p.end()

    def _cancel_drag(self):
        if self._drag is not None:
            self._drag = None
            self.unsetCursor()
            self.update()

    def hideEvent(self, event):
        self._cancel_drag()
        super().hideEvent(event)

    def _update_drag(self, pos):
        drag = self._drag
        if not drag['active']:
            if (pos - drag['press']).manhattanLength() < QtWidgets.QApplication.startDragDistance():
                return
            drag['active'] = True
            QtWidgets.QToolTip.hideText()
            self.setToolTip('')
        # Preserve the initial grab offset so the marker does not jump.
        drag['target'] = self.frame_at(pos.x() - drag['offset'])
        blocked = drag['target'] != drag['source'] and drag['target'] in self._data
        self.setCursor(Qt.ForbiddenCursor if blocked else Qt.ClosedHandCursor)
        self.update()

    def mouseMoveEvent(self, event):
        if self._drag is not None:
            if event.buttons() & Qt.LeftButton:
                self._update_drag(event.pos())
                event.accept()
                return
            # A lost release (e.g. focus switch) must not commit a move.
            self._cancel_drag()
        if event.pos().x() < self._track[0]-4:
            self.unsetCursor()
            self.setToolTip('Markers — right-click for CSV import/export and management')
            return
        f = self.marker_at(event.pos().x())
        if f is not None:
            self.setCursor(Qt.OpenHandCursor)
            note = self._data[f]['note'] or '(No note)'
            self.setToolTip('Frame {}\n{}\nDrag to move'.format(f, note))
        else:
            self.unsetCursor()
            self.setToolTip('Frame {}'.format(self.frame_at(event.pos().x())))

    def mousePressEvent(self, event):
        if not self._track[0]-4 <= event.pos().x() <= self._track[1]+4:
            return
        if event.button() == Qt.LeftButton:
            self._cancel_drag()
            f = self.marker_at(event.pos().x())
            if f is None:
                nuke.frame(self.frame_at(event.pos().x()))
            else:
                self._drag = {'source': f, 'target': f, 'press': QtCore.QPoint(event.pos()),
                              'offset': event.pos().x() - self.frame_x(f),
                              'record': dict(self._data[f]), 'active': False}
            event.accept()

    def mouseReleaseEvent(self, event):
        if event.button() != Qt.LeftButton or self._drag is None:
            return
        self._update_drag(event.pos())
        drag = self._drag
        self._cancel_drag()
        source, target = drag['source'], drag['target']
        if not drag['active'] or target == source:
            nuke.frame(source)
        else:
            try:
                if move_marker(source, target, drag['record']):
                    nuke.frame(target)
                else:
                    # Occupied destination or changed source: leave both intact.
                    nuke.frame(source)
                    QtWidgets.QToolTip.showText(event.globalPos(),
                        'Marker not moved: destination occupied or source changed.', self)
            except Exception as exc:
                nuke.message('Could not move marker: ' + str(exc))
        self.refresh()
        event.accept()

    def mouseDoubleClickEvent(self, event):
        if not self._track[0]-4 <= event.pos().x() <= self._track[1]+4:
            return
        if event.button() == Qt.LeftButton:
            self._cancel_drag()
            f = self.marker_at(event.pos().x())
            edit_marker(f if f is not None else self.frame_at(event.pos().x()))
            event.accept()

    def contextMenuEvent(self, event):
        if event.pos().x() < self._track[0]-4:
            menu = QtWidgets.QMenu(self)
            menu.addAction('Import Markers (CSV)', import_csv)
            menu.addAction('Export Markers (CSV)', export_csv)
            menu.addSeparator()
            menu.addAction('Clear All Markers', clear_all_markers)
            menu.addSeparator()
            menu.addAction('Hide marker bar', hide)
            run = getattr(menu, 'exec', None) or menu.exec_
            run(event.globalPos())
            return
        if not self._track[0]-4 <= event.pos().x() <= self._track[1]+4:
            return
        f = self.marker_at(event.pos().x())
        menu = QtWidgets.QMenu(self)
        if f is not None:
            menu.addAction('Edit note / color', lambda: edit_marker(f))
            menu.addAction('Delete marker', lambda: delete_marker(f))
        else:
            target = self.frame_at(event.pos().x())
            menu.addAction('Add marker', lambda: add_marker(target))
            menu.addAction('Add marker with note', lambda: edit_marker(target))
        menu.addSeparator()
        menu.addAction('Hide marker bar', hide)
        run = getattr(menu, 'exec', None) or menu.exec_
        run(event.globalPos())


def _find_timeline_slot(controls):
    def named(suffix, root):
        return [w for w in root.findChildren(QtWidgets.QWidget)
                if w.isVisible() and w.metaObject().className().lower().endswith(suffix)]
    playbacks = named('::viewerplaybackcontrols', controls)
    indicators = named('::imagestatswidget', controls)
    for playback in playbacks:
        layout = playback.layout()
        if not isinstance(layout, QtWidgets.QVBoxLayout):
            continue
        sliders = named('::timeslider', playback)
        for slider in sliders:
            if slider.parentWidget() != playback or slider.width() < 80:
                continue
            for stats in indicators:
                # Use the full-height indicator parent (20px in the supplied
                # dump), not only the 18px image stats content.
                info = stats
                for ancestor in _ancestors(stats):
                    if ancestor == controls:
                        break
                    if ancestor.metaObject().className().lower() == 'indicatorcontrols':
                        info = ancestor
                        break
                if (info.height() > 0 and
                        info.mapTo(controls, QtCore.QPoint()).y() <
                        slider.mapTo(controls, QtCore.QPoint()).y()):
                    return playback, slider, info, stats
    return None


def _track_bounds(controls, bar):
    # Actual timeslider bounds follow resizing; the native tick insets are
    # estimated from the 1257px screenshot (6px left, 16px right).
    slider = bar._slider
    x = slider.mapToGlobal(QtCore.QPoint()).x()-bar.mapToGlobal(QtCore.QPoint()).x()
    return x+6, max(x+7, x+slider.width()-16)


def _viewer_window():
    app = QtWidgets.QApplication.instance()
    if app is None:
        return None
    windows = [w for w in app.allWidgets()
               if _alive(w) and w.metaObject().className().lower() == 'viewer_window'
               and w.isVisible() and w.width() >= 160 and w.height() >= 100]
    if not windows:
        return None
    # Prefer a Viewer with the actual native controls, not a hidden/stale
    # canvas selected by mouse location or a different empty viewer pane.
    ready = []
    for w in windows:
        controls = _bottom_controls(w)
        if _alive(controls) and _find_timeline_slot(controls) is not None:
            ready.append(w)
    pool = ready or windows
    selected = _find_viewer()
    if _alive(selected):
        for w in _ancestors(selected):
            if w in pool:
                return w
    return max(pool, key=lambda w: w.width()*w.height())


def _bottom_controls(viewer):
    layout = viewer.layout()
    if layout is None:
        return None
    candidates = []
    for i in range(layout.count()):
        item = layout.itemAt(i)
        w = item.widget() if item is not None else None
        if w is None or isinstance(w, MarkerBar) or not w.isVisible():
            continue
        if w.parentWidget() is not viewer:
            continue
        r = w.geometry()
        # Observed: QRect(0, 460, 1257, 88) in a 1257x548 viewer.
        # Match by geometry, not the fixed layout index or pixel values.
        if (r.width() >= viewer.width() * .80
                and 35 <= r.height() <= min(180, viewer.height() * .55)
                and r.y() >= MarkerBar.HEIGHT
                and abs(r.y()+r.height()-viewer.height()) <= 4):
            candidates.append(w)
    if len(candidates) == 1:
        return candidates[0]
    for w in sorted(candidates, key=lambda w: w.geometry().y(), reverse=True):
        if _find_timeline_slot(w) is not None:
            return w
    # During pane resizing the controls may temporarily exceed the old 55%
    # height heuristic. Only accept a direct, visible, bottom-aligned child
    # that contains the actual native timeline anchors. _slot_rect still
    # enforces the exact 20px gap and all overlap checks before showing.
    for w in viewer.children():
        if not isinstance(w, QtWidgets.QWidget) or isinstance(w, MarkerBar) or not _alive(w) or not w.isVisible():
            continue
        r = w.geometry()
        if (r.width() >= viewer.width() * .80 and r.height() >= 35
                and r.y() >= MarkerBar.HEIGHT and viewer.rect().contains(r)
                and abs(r.y()+r.height()-viewer.height()) <= 4
                and _find_timeline_slot(w) is not None):
            return w
    return None


def debug_bottom():
    viewer = _viewer_window()
    controls = _bottom_controls(viewer) if viewer is not None else None
    if controls is None:
        print('Viewer Markers v0.23: bottom controls not found')
        return
    def walk(w, depth=0):
        if depth > 7 or not w.isVisible():
            return
        print('{}{} | {} | layout: {}'.format('  '*depth, _names(w),
              w.geometry(), type(w.layout()).__name__))
        for child in w.children():
            if isinstance(child, QtWidgets.QWidget):
                walk(child, depth+1)
    walk(controls)


def debug_layouts():
    viewer = _find_viewer()
    if viewer is None:
        print('Viewer not found')
        return
    for depth, owner in enumerate(_ancestors(viewer)):
        layout = owner.layout()
        print('{} {} | {}x{} | layout: {}'.format(depth, _names(owner),
              owner.width(), owner.height(), type(layout).__name__))
        if layout is not None:
            for i in range(layout.count()):
                item = layout.itemAt(i)
                w = item.widget()
                print('    {}: {} | {}'.format(i, _names(w) if w is not None
                      else type(item.layout()).__name__, item.geometry()))
        if owner.isWindow():
            break


def _viewer_ready(viewer):
    return (_alive(viewer) and viewer.isVisible()
            and viewer.width() >= 160 and viewer.height() >= 100)


def _layout_key(viewer):
    """Fingerprint native anchors without keeping deleted Qt wrappers alive."""
    if not _viewer_ready(viewer):
        return None
    controls = _bottom_controls(viewer)
    if not _alive(controls):
        return None
    found = _find_timeline_slot(controls)
    if found is None:
        return None
    playback, slider, info, stats = found
    lay = playback.layout()
    objects = (viewer, controls, playback, lay, slider, info, stats)
    if not all(_alive(obj) for obj in objects):
        return None
    # Size/position changes also permit a new attempt after a failed fit.
    # Never use marker contents or frame changes to trigger layout mutations.
    return (tuple(getCppPointer(obj)[0] for obj in objects),
            (viewer.width(), viewer.height()),
            tuple((w.geometry().x(), w.geometry().y(), w.width(), w.height())
                  for w in (controls, playback, slider, stats)),
            tuple(lay.getContentsMargins()))


def _dispose_bar():
    global _bar
    bar, _bar = _bar, None
    if not _alive(bar):
        return
    # Release only our margin transaction before deleting our own widget.
    # Do not delete, insert, or reparent native Nuke widgets.
    try:
        bar._timer.stop()
        parent = bar.parentWidget()
        if _alive(parent):
            parent.removeEventFilter(bar)
        bar.set_wanted(False)
    except (RuntimeError, ReferenceError) as exc:
        print('Viewer Markers cleanup: {}'.format(exc))
    finally:
        if _alive(bar):
            bar.hide()
            bar.deleteLater()


def _clear_recovery():
    global _candidate, _candidate_hits, _attempt_key, _attempts, _recovery_error, _retry_after
    _retry_after = 0.0
    _candidate = None
    _candidate_hits = 0
    _attempt_key = None
    _attempts = 0
    _recovery_error = None


def _set_recovery_state(message):
    global _recovery_state
    if message != _recovery_state:
        _recovery_state = message
        print('Viewer Markers recovery: ' + message)


def _recover_tick():
    global _bar, _candidate, _candidate_hits, _attempt_key, _attempts, _recovery_error, _retry_after
    if not _enabled:
        return
    try:
        if _alive(_bar):
            parent = _bar.parentWidget()
            if (_viewer_ready(parent) and not _bar._paused and _bar._wanted
                    and _bar._timer.isActive()):
                if _bar.isVisible() and _bar._checks >= 3:
                    if _recovery_state != 'attached':
                        _clear_recovery()
                        _set_recovery_state('attached')
                else:
                    _set_recovery_state('validating marker row')
                return
            if not _viewer_ready(parent):
                _clear_recovery()
                _set_recovery_state('Viewer hidden or too small; waiting for return')
            else:
                _recovery_error = _bar._failure or 'Marker refresh timer stopped'
                _set_recovery_state('reattach needed: ' + _recovery_error)
                _retry_after = time.monotonic() + _RETRY_SECONDS
            _dispose_bar()
            _candidate = None
            _candidate_hits = 0
            return
        if _bar is not None:
            _bar = None
            _clear_recovery()
            _set_recovery_state('old Viewer destroyed; waiting for new Viewer')
        viewer = _viewer_window()
        key = _layout_key(viewer)
        if key is None:
            _clear_recovery()
            if not _viewer_ready(viewer):
                _set_recovery_state('waiting for visible Viewer')
            elif not _alive(_bottom_controls(viewer)):
                _set_recovery_state('waiting for native bottom controls')
            else:
                _set_recovery_state('waiting for native timeline anchors')
            return
        if key != _candidate:
            _candidate = key
            _candidate_hits = 1
            return
        _candidate_hits += 1
        if _candidate_hits < 2:
            return
        if key != _attempt_key:
            _attempt_key = key
            _attempts = 0
            _retry_after = 0.0
        if _attempts >= _MAX_ATTEMPTS:
            _set_recovery_state('layout still incompatible; waiting for geometry change or repair()')
            return
        if time.monotonic() < _retry_after:
            return
        _attempts += 1
        _set_recovery_state('attaching (attempt {}/{})'.format(_attempts, _MAX_ATTEMPTS))
        _bar = MarkerBar(viewer)
        _bar.set_wanted(True)
    except Exception as exc:
        msg = '{}: {}'.format(type(exc).__name__, exc)
        _recovery_error = msg
        _set_recovery_state('error: ' + msg)
        if _alive(_bar):
            _dispose_bar()
        _candidate = None
        _candidate_hits = 0
        _retry_after = time.monotonic() + _RETRY_SECONDS


def _start_watchdog():
    global _watchdog
    app = QtWidgets.QApplication.instance()
    if app is None:
        return False
    if not _alive(_watchdog):
        _watchdog = QtCore.QTimer(app)
        _watchdog.setObjectName('ImokMarkerRecoveryTimer')
        _watchdog.timeout.connect(_recover_tick)
    if not _watchdog.isActive():
        _watchdog.start(_RECOVERY_MS)
    return True


def show():
    global _enabled
    was_enabled = _enabled
    _enabled = True
    if not was_enabled or not _alive(_bar) or _bar._paused:
        _clear_recovery()
    if _start_watchdog():
        _recover_tick()
        if not was_enabled:
            QtCore.QTimer.singleShot(800, status)


def status():
    print('Viewer Markers v{} | {}'.format(VERSION, __file__))
    try:
        print('Auto recovery: enabled={} | watchdog={} | attempts={}/{}'.format(_enabled, _alive(_watchdog) and _watchdog.isActive(), _attempts, _MAX_ATTEMPTS))
        print('Recovery state: ' + _recovery_state)
        print('Stored markers: {}'.format(len(markers())))
        if _recovery_error:
            print('Recovery diagnostic: ' + _recovery_error)
        viewer = _viewer_window()
        if _viewer_ready(viewer):
            controls = _bottom_controls(viewer)
            print('Current Viewer: {} | {} | native anchors={}'.format(_names(viewer), viewer.size(), _alive(controls) and _find_timeline_slot(controls) is not None))
        if not _alive(_bar):
            print('Bar: waiting for stable Viewer' if _enabled else 'Bar: disabled')
            print('Stored markers: {}'.format(len(markers())))
            if _recovery_error:
                print('Recovery diagnostic: ' + _recovery_error)
            return
        parent = _bar.parentWidget()
        controls = _bottom_controls(parent) if parent is not None else None
        print('Viewer: {} | {}'.format(_names(parent), parent.rect()) if parent is not None else 'Viewer: none')
        print('Controls: {}'.format(controls.geometry() if controls is not None else 'not found'))
        print('Bar: {} | visible={} | native={} | wanted={}'.format(
            _bar.geometry(), _bar.isVisible(),
            _bar.testAttribute(Qt.WA_NativeWindow), _bar._wanted))
        print('Markers: {} | frame: {} | range: {}'.format(len(markers()), nuke.frame(), _bar._range))
        print('Range source: {}'.format(_bar._range_source))
        if _bar._range_error:
            print('Range diagnostic: {}'.format(_bar._range_error))
        point = _bar.mapToGlobal(_bar.rect().center())
        hit = QtWidgets.QApplication.widgetAt(point)
        print('Widget at bar center: {}'.format(_names(hit) if hit is not None else 'none'))
        if controls is not None:
            print('Overlaps controls container: {} (may include empty space inside controls; native child overlaps checked separately)'.format(_bar.geometry().intersects(controls.geometry())))
        print('Placement: {} | track: {}'.format(_bar._placement, _bar._track))
        if _bar._failure:
            print('Insertion diagnostic: {}'.format(_bar._failure))
        if _bar._diagnostic:
            print('Last measured geometry: {}'.format(_bar._diagnostic))
    except Exception as exc:
        print('Marker diagnostic error: {}'.format(exc))


def hide():
    global _enabled
    _enabled = False
    if _alive(_watchdog):
        _watchdog.stop()
    _dispose_bar()
    _clear_recovery()
    _set_recovery_state('disabled')


def repair():
    """Rebuild only the marker UI; preserve all project marker data."""
    reset(native=_NATIVE)


def reset(native=False):
    global _NATIVE
    hide()
    _NATIVE = bool(native)
    show()


def toggle():
    if _enabled:
        hide()
    else:
        show()


def debug_geometry():
    viewer = _viewer_window()
    if not _alive(viewer):
        print('No Viewer found')
        return
    print('===== Viewer direct children =====')
    for w in viewer.children():
        if isinstance(w, QtWidgets.QWidget):
            print('{} | {} | visible={} | min={} max={}'.format(
                _names(w), w.geometry(), w.isVisible(), w.minimumSize(), w.maximumSize()))
    print('===== Viewer layout items =====')
    def walk_layout(layout, depth=0):
        if layout is None or depth > 4:
            return
        for i in range(layout.count()):
            item = layout.itemAt(i)
            w = item.widget()
            print('{}{}: {} | {}'.format('  '*depth, i, _names(w) if _alive(w) else type(item.layout()).__name__, item.geometry()))
            if item.layout() is not None:
                walk_layout(item.layout(), depth+1)
    walk_layout(viewer.layout())
    print('===== Native controls =====')
    debug_bottom()


def export_csv():
    data = markers()
    filename, _ = QtWidgets.QFileDialog.getSaveFileName(
        _dialog_parent(), 'Export QC markers', 'qc_markers.csv', 'CSV (*.csv)')
    if not filename:
        return
    if not filename.lower().endswith('.csv'):
        filename += '.csv'
    try:
        with open(filename, 'w', encoding='utf-8-sig', newline='') as stream:
            writer = csv.writer(stream)
            writer.writerow(['Frame', 'Note', 'Color'])
            for f, m in sorted(data.items()):
                # Prevent notes from becoming formulas in spreadsheet apps.
                note = m['note']
                note = _encode_csv_note(note)
                writer.writerow([f, note, m['color']])
        print('Exported {} QC markers: {}'.format(len(data),filename))
    except OSError as exc:
        nuke.message('Could not export QC markers: '+str(exc))



def _formula_like(note):
    return note.lstrip().startswith(('=', '+', '-', '@')) or note.startswith(('\t', '\r', '\n'))


def _encode_csv_note(note):
    # Escape existing leading apostrophes as well, so our exports round-trip.
    return "'" + note if note.startswith("'") or _formula_like(note) else note


def _decode_csv_note(note):
    if note.startswith("'") and (note[1:].startswith("'") or _formula_like(note[1:])):
        return note[1:]
    return note


def _read_marker_csv(filename):
    result = {}
    with open(filename, encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        fields = {f.strip().lower(): f for f in (reader.fieldnames or [])}
        if not {'frame', 'note', 'color'}.issubset(fields):
            raise ValueError('CSV must contain Frame, Note, Color columns.')
        for row in reader:
            try:
                frame = int(row[fields['frame']].strip())
                note = _decode_csv_note(row[fields['note']])
                color = row[fields['color']].strip().lower()
                if not re.fullmatch(r'#[0-9a-f]{6}', color):
                    raise ValueError('Color must be #RRGGBB')
                if frame in result:
                    raise ValueError('Duplicate frame {}'.format(frame))
                result[frame] = {'note': note, 'color': color}
            except (ValueError, TypeError, AttributeError, KeyError) as exc:
                raise ValueError('CSV line {}: {}'.format(reader.line_num, exc)) from exc
    return result


def import_csv():
    filename, _ = QtWidgets.QFileDialog.getOpenFileName(
        _dialog_parent(), 'Import QC markers', '', 'CSV (*.csv)')
    if not filename:
        return
    try:
        incoming = _read_marker_csv(filename)
        current = markers()
        duplicates = len(set(incoming).intersection(current))
        if not incoming:
            nuke.message('No markers found in CSV.')
            return
        question = 'Import {} markers? Existing markers on other frames will be kept.'.format(len(incoming))
        if duplicates:
            question += '\n{} existing marker(s) on matching frames will be replaced.'.format(duplicates)
        if not nuke.ask(question):
            return
        current.update(incoming)
        save(current)
        print('Imported {} QC markers: {}'.format(len(incoming), filename))
    except (OSError, UnicodeError, ValueError, csv.Error) as exc:
        nuke.message('Could not import QC markers: ' + str(exc))


def clear_all_markers():
    count = len(markers())
    if count and nuke.ask('Delete all {} QC markers in this project?'.format(count)):
        save({})


def _choose_snapshot_path(frame, parent):
    script = os.path.splitext(os.path.basename(nuke.root().name()))[0]
    script = re.sub(r'[^\w.-]+', '_', script) or 'untitled'
    default = '{}_F{:04d}_QC.png'.format(script, frame)
    filename, _ = QtWidgets.QFileDialog.getSaveFileName(
        parent, 'Export QC Snapshot', default, 'PNG image (*.png)')
    if filename and not filename.lower().endswith('.png'):
        filename += '.png'
    return filename


def _find_node_graph():
    # Nuke uses private Qt widget names. Prefer explicitly named DAG widgets;
    # do not accidentally capture the Properties or Script Editor pane.
    candidates = []
    for w in QtWidgets.QApplication.allWidgets():
        if not _alive(w) or not w.isVisible() or w.width() < 120 or w.height() < 80 or w.isWindow():
            continue
        name = w.objectName().lower()
        cls = w.metaObject().className().lower()
        if re.fullmatch(r'dag(?:[._]\d+)?', name) or re.fullmatch(r'dag(?:[._]\d+)?', cls):
            score = 3
        elif 'nodegraph' in cls or 'nodegraph' in name or 'node_graph' in name:
            score = 2
        elif re.search(r'(?:^|::)dag(?:widget|window|view)?$', cls):
            score = 2
        else:
            continue
        candidates.append((score, w.width()*w.height(), w))
    return max(candidates, key=lambda item: item[:2])[2] if candidates else None


def _capture_visible_widget(widget):
    # Desktop screen capture instead of QWidget.grab(): Nuke's native/GL
    # image area may not participate in ordinary QWidget rendering.
    if not _alive(widget) or not widget.isVisible():
        raise RuntimeError('Capture pane is not visible.')
    rect = QtCore.QRect(widget.mapToGlobal(QtCore.QPoint()), widget.size())
    screen = QtGui.QGuiApplication.screenAt(rect.center())
    if screen is None or not screen.geometry().contains(rect):
        raise RuntimeError('Keep each capture pane fully inside one monitor.')
    shot = screen.grabWindow(0)
    if shot.isNull():
        raise RuntimeError('Screen capture returned an empty image.')
    geo = screen.geometry()
    # Screen geometry is in logical pixels, pixmap dimensions in device pixels.
    sx, sy = shot.width()/geo.width(), shot.height()/geo.height()
    x = round((rect.x()-geo.x())*sx)
    y = round((rect.y()-geo.y())*sy)
    x2 = round((rect.x()+rect.width()-geo.x())*sx)
    y2 = round((rect.y()+rect.height()-geo.y())*sy)
    image = shot.toImage().copy(x, y, x2-x, y2-y)
    image.setDevicePixelRatio(1.0)
    if image.isNull():
        raise RuntimeError('Could not crop capture pane.')
    return image


def _snapshot_image(viewer_image, graph_image, frame, record):
    pad, label_h = 24, 38
    width = max(760, viewer_image.width()+2*pad, graph_image.width()+2*pad)
    title_font = QtGui.QFont('Arial'); title_font.setPixelSize(23); title_font.setBold(True)
    body_font = QtGui.QFont('Arial'); body_font.setPixelSize(16)
    body = 'Frame: {}   |   {}   |   {}'.format(frame, os.path.basename(nuke.root().name()), datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
    note = record['note'] or '(No note)'
    fm = QtGui.QFontMetrics(body_font)
    # Let Qt compute word-wrapped text height, including multiline notes.
    flags = int(getattr(Qt.AlignLeft, 'value', Qt.AlignLeft)) | int(getattr(Qt.AlignTop, 'value', Qt.AlignTop)) | int(getattr(Qt.TextWordWrap, 'value', Qt.TextWordWrap))
    info = body + '\nNote: ' + note
    text_h = max(46, fm.boundingRect(QtCore.QRect(0,0,width-2*pad-16,100000), flags, info).height()+6)
    header_h = pad + 34 + text_h + pad
    height = header_h + 2*label_h + viewer_image.height() + graph_image.height() + 2*pad
    out = QtGui.QImage(width, height, QtGui.QImage.Format_RGB32)
    if out.isNull():
        raise RuntimeError('Could not allocate snapshot image.')
    out.fill(QtGui.QColor('#1d1d1d'))
    p = QtGui.QPainter(out)
    try:
        p.setFont(title_font); p.setPen(QtGui.QColor('#e5e5e5'))
        p.drawText(pad, pad+23, 'QC SNAPSHOT')
        p.fillRect(pad, pad+37, 4, text_h, QtGui.QColor(record['color']))
        p.setFont(body_font); p.setPen(QtGui.QColor('#d0d0d0'))
        p.drawText(QtCore.QRect(pad+12,pad+34,width-2*pad-12,text_h), flags, info)
        y = header_h
        for title, img in (('VIEWER', viewer_image), ('NODE GRAPH', graph_image)):
            p.setPen(QtGui.QColor('#e5ad58')); p.drawText(pad,y+24,title)
            y += label_h
            p.drawImage(pad,y,img)
            y += img.height()+pad
    finally:
        p.end()
    return out


def _queue_snapshot(frame, record, filename):
    # The marker editor and save dialog have exited before this runs.
    nuke.frame(frame)
    viewer = _bar.parentWidget() if _alive(_bar) else _viewer_window()
    if _alive(viewer):
        viewer.window().activateWindow()
    def capture():
        try:
            if int(nuke.frame()) != frame:
                raise RuntimeError('Frame changed before capture. Pause playback and try again.')
            if not _alive(viewer) or not viewer.isVisible():
                raise RuntimeError('Viewer not visible.')
            graph = _find_node_graph()
            if not _alive(graph):
                raise RuntimeError('Visible Node Graph not found. Open the Node Graph and retry; debug_widgets() can identify its name.')
            # Reject another active app/dialog rather than knowingly capturing it.
            active = QtWidgets.QApplication.activeWindow()
            if active is None or isinstance(active, QtWidgets.QDialog):
                raise RuntimeError('Keep Nuke in front with no dialogs during capture.')
            QtWidgets.QToolTip.hideText()
            vi = _capture_visible_widget(viewer)
            gi = _capture_visible_widget(graph)
            out = _snapshot_image(vi, gi, frame, record)
            if not out.save(filename, 'PNG'):
                raise RuntimeError('Could not write PNG: ' + filename)
            print('Exported QC Snapshot: ' + filename)
            nuke.message('QC Snapshot saved:\n' + filename)
        except Exception as exc:
            nuke.message('QC Snapshot failed:\n' + str(exc))
    QtCore.QTimer.singleShot(500, capture)


def register():
    global _registered
    if _registered:
        return
    menu = nuke.menu('Viewer')
    menu.addCommand('Viewer Markers/Add Marker', add_marker, '*')
    # Ctrl+* avoids Qt's ambiguity when Shift+8 itself produces an asterisk.
    menu.addCommand('Viewer Markers/Edit or Add Note', edit_marker, 'ctrl+*')
    # Keep Nuke's native Ctrl+Arrow and Alt+Arrow navigation intact.
    menu.addCommand('Viewer Markers/Previous Marker', lambda: jump(-1), 'alt+,')
    menu.addCommand('Viewer Markers/Next Marker', lambda: jump(1), 'alt+.')
    menu.addCommand('Viewer Markers/Toggle Bar', toggle, 'alt+m')
    menu.addCommand('Viewer Markers/Repair Bar', repair)
    menu.addCommand('Viewer Markers/Delete Current Marker', delete_marker)
    menu.addCommand('Viewer Markers/Export QC CSV', export_csv)
    menu.addCommand('Viewer Markers/Import QC CSV', import_csv)
    menu.addCommand('Viewer Markers/Clear All Markers', clear_all_markers)
    _registered = True
    print('Viewer Markers v{} registered | {}'.format(VERSION, __file__))
