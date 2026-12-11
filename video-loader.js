// This host does not serve byte ranges. Load only the selected clips as complete
// Blobs so the browser can seek locally without relying on server Range support.
const videoLoads = new Map();

function loadingCopy(state) {
  const copy = translations[language];
  state.label.textContent = copy[state.failed ? 'loadingError' : 'loadingVideo'];
  state.retry.textContent = copy.retryVideo;
  state.retry.hidden = !state.failed;
}

function refreshVideoLoadingCopy() {
  for (const state of videoLoads.values()) loadingCopy(state);
}

function cancelPreparedPlayback(video) {
  const state = videoLoads.get(video);
  if (state) state.autoplay = false;
}

function pausePreparedVideo(video) {
  cancelPreparedPlayback(video);
  video.pause();
}

function clearVideoSource(video) {
  const state = videoLoads.get(video);
  if (state) {
    state.autoplay = false;
    state.controller.abort();
    state.notice.remove();
    if (state.blobURL) URL.revokeObjectURL(state.blobURL);
    videoLoads.delete(video);
  }
  video.pause();
  video.removeAttribute('src');
  video.removeAttribute('aria-busy');
  delete video.dataset.mediaSource;
  video.load();
}

function prepareVideo(video, source) {
  if (!source) { clearVideoSource(video); return Promise.resolve(false); }
  const existing = videoLoads.get(video);
  if (existing?.source === source && !existing.failed) return existing.ready;
  clearVideoSource(video);
  video.dataset.mediaSource = source;
  video.setAttribute('aria-busy', 'true');
  const notice = document.createElement('span');
  notice.className = 'media-loading';
  notice.setAttribute('role', 'status');
  const label = document.createElement('span');
  const retry = document.createElement('button');
  retry.type = 'button';
  notice.append(label, retry);
  video.after(notice);
  const state = {source, notice, label, retry, controller:new AbortController(), autoplay:false};
  videoLoads.set(video, state);
  loadingCopy(state);
  retry.addEventListener('click', () => playPreparedVideo(video, source));
  state.ready = (async () => {
    try {
      const response = await fetch(source, {signal:state.controller.signal});
      if (!response.ok) throw new Error('Video download failed');
      const blob = await response.blob();
      if (videoLoads.get(video) !== state) return false;
      if (!blob.size) throw new Error('Empty video');
      state.blobURL = URL.createObjectURL(blob);
      video.src = state.blobURL;
      video.load();
      state.notice.hidden = true;
      video.removeAttribute('aria-busy');
      return true;
    } catch (error) {
      if (videoLoads.get(video) !== state || error.name === 'AbortError') return false;
      state.failed = true;
      video.removeAttribute('aria-busy');
      loadingCopy(state);
      return false;
    }
  })();
  return state.ready;
}

async function playPreparedVideo(video, source) {
  const ready = prepareVideo(video, source);
  const state = videoLoads.get(video);
  if (!state) return;
  state.autoplay = true;
  if (await ready && videoLoads.get(video) === state && state.autoplay) {
    video.play().catch(() => {});
  }
}
