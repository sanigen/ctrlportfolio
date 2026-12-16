(() => {
  const copy = {
    ko: {
      title:'메탈암', role:'CG 컴포지팅', time:'10일',
      intro:'실사 인물의 팔을 기계 장치로 바꾼 CG 합성 작업입니다. 초기 콘셉트부터 집게 구조 검토, 팔 배치 테스트와 최종 합성까지의 과정을 담았습니다.',
      conceptTitle:'콘셉트 탐색', conceptBody:'의수의 형태와 장면의 분위기를 비교하며 방향을 검토했습니다. 아래 이미지는 생성형 AI를 활용해 만든 초기 콘셉트 참고 자료입니다.', aiLabel:'생성형 AI 활용 · 콘셉트 시안',
      concepts:[['오작동하는 의수','과출력과 스파크로 기계 팔의 이상 작동을 표현하는 방향.'],['몸에 닿는 외골격','팔을 감싸는 구조와 피부에 닿는 접합부를 검토한 방향.'],['무기화 변형 팔','평상시 형태에서 날과 집게가 전개되는 변형 장치.'],['실험실의 피실험체','장비와 케이블에 연결된 의수, 차가운 실험실 분위기.'],['훼손된 임시 보철','손상과 보강 흔적으로 사용감을 드러내는 형태.'],['에너지 코어 탑재형','내부 코어의 발광을 중심으로 빛과 분위기를 검토한 방향.']],
      structureTitle:'집게 구조와 개폐 동작', structureBody:'집게형 구조로 방향을 좁혀 그리퍼, 구동부, 하우징과 코어, 팔 연결부를 나눠 검토했습니다. 이 시안은 구조와 동작을 탐색하기 위한 AI 참고 이미지이며, 최종 모델과 차이가 있습니다.',
      structureHero:'집게형 기계 팔 콘셉트', exploded:'그리퍼 · 구동부 · 하우징과 코어 · 연결부', parts:['구동 기어와 힌지','하우징과 에너지 코어','케이블 연결부'], motionTitle:'개폐 동작 검토', states:['닫힌 상태','개방 시작','집게 개방','닫힘'],
      viewsTitle:'형태와 방향 검토', viewsBody:'집게를 닫은 상태의 옆면, 앞면, 윗면, 뒷면을 확인하기 위한 모델링 참고 자료입니다.', views:['옆면','앞면 · 날끝 방향','윗면','뒷면 · 팔 연결 방향'],
      footageTitle:'실사 영상에 팔 배치하기', footageBody:'원본 촬영 영상과 기계 팔을 배치한 중간 작업본입니다. 팔의 위치와 원근, 인물과 맞닿는 부분을 확인했습니다.', source:'원본 촬영 영상', placement:'기계 팔 배치 테스트 · 중간 작업본', pause:'미리보기 일시정지', play:'미리보기 재생',
      modelTitle:'3D 모델 살펴보기', modelBody:'마우스로 드래그해 회전하고, 휠로 확대·축소할 수 있습니다. 모바일에서는 터치로 돌려볼 수 있습니다.', modelAlt:'메탈암 3D 모델. 드래그로 회전, 휠로 확대·축소. 방향키로 회전, 더하기와 빼기로 확대·축소.', loading:'3D 모델 불러오는 중', error:'3D 화면을 불러오지 못했습니다.', retry:'다시 불러오기', reset:'시점 초기화', fullscreen:'전체화면', exitFullscreen:'전체화면 종료', ready:'드래그하여 회전 · 휠로 확대·축소',
      chapters:[]
    },
    en: {
      title:'Metal Arm', role:'CG Compositing', time:'10 days',
      intro:'A CG composite replacing a live-action performer’s arm with a mechanical device. This process follows the initial concepts, gripper structure, placement tests and final composite.',
      conceptTitle:'Exploring the concept', conceptBody:'I explored different prosthetic forms and moods. The images below are early concept references created with generative AI.', aiLabel:'Generative AI · Concept studies',
      concepts:[['Malfunctioning prosthetic','An overloaded mechanical arm, expressed through sparks and unstable operation.'],['Body-mounted exoskeleton','A structure surrounding the arm, with attention to the skin connection.'],['Transforming weapon arm','A device that deploys blades and grippers from its resting form.'],['Laboratory test subject','A prosthetic linked to equipment and cables in a cold laboratory.'],['Damaged temporary prosthetic','A worn form defined by damage and makeshift reinforcement.'],['Energy-core arm','An exploration of light and atmosphere around an illuminated inner core.']],
      structureTitle:'Gripper structure and movement', structureBody:'I narrowed the concept to a gripper and studied its jaws, drive, housing, core and arm connection. These AI references explore structure and movement; they differ from the final model.',
      structureHero:'Mechanical gripper-arm concept', exploded:'Gripper · Drive · Housing and core · Connection', parts:['Drive gears and hinges','Housing and energy core','Cable connections'], motionTitle:'Opening and closing', states:['Closed','Beginning to open','Gripper open','Closing'],
      viewsTitle:'Checking the form', viewsBody:'Modeling references showing the side, front, top and back of the closed gripper.', views:['Side','Front · Jaw-tip direction','Top','Back · Arm connection'],
      footageTitle:'Placing the arm in live-action footage', footageBody:'The original footage and an intermediate mechanical-arm placement test. I reviewed its position, perspective and connection to the performer.', source:'Original footage', placement:'Arm placement test · Work in progress', pause:'Pause previews', play:'Play previews',
      modelTitle:'Explore the 3D model', modelBody:'Drag to rotate and scroll to zoom. On mobile, rotate the model by touch.', modelAlt:'Metal Arm 3D model. Drag to rotate and scroll to zoom. Use arrow keys to rotate, plus and minus to zoom.', loading:'Loading 3D model', error:'The 3D view could not be loaded.', retry:'Try again', reset:'Reset view', fullscreen:'Fullscreen', exitFullscreen:'Exit fullscreen', ready:'Drag to rotate · Scroll to zoom',
      chapters:[]
    },
    ja: {
      title:'メタルアーム', role:'CG合成', time:'10日',
      intro:'実写の人物の腕を機械装置に置き換えたCG合成です。初期コンセプトからグリッパー構造の検討、配置テスト、最終合成までの過程をまとめました。',
      conceptTitle:'コンセプトの検討', conceptBody:'義手の形と場面の雰囲気を比較し、方向性を検討しました。以下は生成AIを活用して制作した初期コンセプトの参考画像です。', aiLabel:'生成AIを活用したコンセプト案',
      concepts:[['誤作動する義手','過出力と火花で機械の腕の異常を表す方向性。'],['身体に接する外骨格','腕を包む構造と、肌に接する接合部の検討。'],['武器に変形する腕','通常の形から刃やグリッパーが展開する装置。'],['実験室の被験者','機器やケーブルにつながった義手と、冷たい実験室の雰囲気。'],['損傷した仮の義手','傷や補強の跡によって使用感を表す形。'],['エネルギーコア搭載型','内部コアの発光を中心に、光と雰囲気を検討した案。']],
      structureTitle:'グリッパーの構造と開閉', structureBody:'グリッパー型に方向を絞り、爪、駆動部、ハウジング、コア、腕の接続部を分けて検討しました。構造と動作を探るためのAI参考画像で、最終モデルとは異なります。',
      structureHero:'グリッパー型の機械腕コンセプト', exploded:'グリッパー・駆動部・ハウジングとコア・接続部', parts:['駆動ギアとヒンジ','ハウジングとエネルギーコア','ケーブルの接続部'], motionTitle:'開閉動作の検討', states:['閉じた状態','開き始め','グリッパー展開','閉じる'],
      viewsTitle:'形と方向の確認', viewsBody:'グリッパーを閉じた状態の側面、正面、上面、背面を確認するためのモデリング参考資料です。', views:['側面','正面・刃先の方向','上面','背面・腕の接続方向'],
      footageTitle:'実写映像への腕の配置', footageBody:'元の撮影映像と、機械の腕を配置した途中段階の映像です。位置やパース、人物との接合部を確認しました。', source:'元の撮影映像', placement:'腕の配置テスト・制作途中', pause:'プレビューを一時停止', play:'プレビューを再生',
      modelTitle:'3Dモデルを見る', modelBody:'ドラッグで回転、ホイールで拡大・縮小できます。スマートフォンではタッチで回せます。', modelAlt:'メタルアームの3Dモデル。ドラッグで回転、ホイールで拡大・縮小。方向キーで回転、プラスとマイナスで拡大・縮小。', loading:'3Dモデルを読み込み中', error:'3D画面を読み込めませんでした。', retry:'再読み込み', reset:'視点をリセット', fullscreen:'全画面表示', exitFullscreen:'全画面表示を終了', ready:'ドラッグで回転・ホイールで拡大縮小',
      chapters:[]
    }
  };
  copy.ko.unsupported='이 브라우저에서는 3D를 표시할 수 없어 미리보기 이미지를 보여드립니다.';
  copy.en.unsupported='This browser cannot display 3D. A preview image is shown instead.';
  copy.ja.unsupported='このブラウザでは3D表示ができないため、プレビュー画像を表示しています。';
  const processCopy={"ko":{"role":"3D 컴포지팅","intro":"실사 인물의 팔을 기계 장치로 바꾼 CG 합성 작업입니다. 초기 콘셉트와 모델링 참고 자료, 팔 배치, 애니메이션과 FX, 최종 합성까지의 과정을 담았습니다.","animationTitle":"애니메이팅","animationBody":"실사 영상에 배치할 기계 팔에 집게 개폐와 내부 장치의 움직임을 더했습니다.","animationCaption":"집게와 내부 장치 애니메이션","fxTitle":"FX 첨가","fxBody":"기계 팔의 에너지 코어에 전기·스파크 효과를 추가했습니다.","fxCaption":"기계 팔의 원본 전기·스파크 FX","emissionTitle":"멀티패스 출력 · Emission","emissionBody":"멀티패스로 출력한 뒤 Emission 패스를 조정해 발광을 강화했습니다. 아래는 전기효과의 형태와 발광을 확인한 테스트 영상입니다.","emissionCaption":"전기효과 · 발광 테스트","cameraTitle":"After Effects 카메라워크","cameraBody":"기계 팔 주변에 스모크를 더하고, 화면의 단조로움을 줄이기 위해 After Effects에서 카메라 움직임을 추가했습니다.","cameraCaption":"스모크와 카메라 움직임을 더한 최종 합성","jawOpen":"집게 열기","jawClose":"집게 닫기","fxOn":"원본 전기효과 켜기","fxOff":"원본 전기효과 끄기","loadingFx":"전기효과 불러오는 중","fxError":"전기효과를 불러오지 못했습니다. 다시 눌러주세요.","modelBody":"마우스로 드래그해 회전하고, 휠로 확대·축소할 수 있습니다. 집게 아이콘으로 열기·닫기, 번개 아이콘으로 원본 전기효과를 켜고 끌 수 있습니다.","combinedTitle":"전기 FX와 애니메이팅","combinedBody":"Blender의 지오메트리 노드를 활용해 전기 FX를 제작하고 테스트했습니다. 멀티패스로 출력한 뒤 Emission 패스를 조정해 발광을 강화했습니다.","fxPanelTitle":"전기 FX · Emission","viewsBody":"집게를 닫은 상태의 옆면, 앞면, 윗면, 뒷면을 확인하기 위한 모델링 참고 자료입니다. AI를 활용해 3D 모델을 제작하고, 프롬프트를 수정하며 최종 형태를 확정했습니다.","footageBody":"팔의 움직임에 맞춰 트래킹을 시도했습니다. 초기에는 2D 영상 기반으로 작업해 깊이 방향(Z축)의 움직임을 충분히 반영하지 못했고, 결과가 부드럽지 않고 덜컹거렸습니다. 이후 ChatGPT의 도움을 받아 Z축 움직임을 고려하는 트래킹 방식으로 수정해 개선했습니다.","trackingCaption":"3D 트래킹 시도"},"en":{"role":"3D Compositing","intro":"A CG composite replacing a live-action performer’s arm with a mechanical device. The process covers concept and modeling references, arm placement, animation, FX and the final composite.","animationTitle":"Animating","animationBody":"I animated the gripper and internal mechanisms of the mechanical arm for the live-action shot.","animationCaption":"Gripper and internal mechanism animation","fxTitle":"Adding FX","fxBody":"I added electrical and spark effects around the arm’s energy core.","fxCaption":"Original electrical and spark FX","emissionTitle":"Multipass rendering · Emission","emissionBody":"After rendering separate passes, I adjusted the Emission pass to strengthen the glow. The test below explores the shape and glow of the electrical effect.","emissionCaption":"Electrical effect and emission test","cameraTitle":"Camera motion in After Effects","cameraBody":"I added smoke around the mechanical arm and camera movement in After Effects to give the shot more visual variation.","cameraCaption":"Final composite with smoke and camera movement","jawOpen":"Open gripper","jawClose":"Close gripper","fxOn":"Enable original electrical FX","fxOff":"Disable original electrical FX","loadingFx":"Loading electrical FX","fxError":"Electrical FX could not be loaded. Click to retry.","modelBody":"Drag to rotate and scroll to zoom. Use the gripper icons to open or close the jaws and the lightning icon to toggle the original electrical FX.","combinedTitle":"Electrical FX and animation","combinedBody":"I created and tested the electrical FX using Geometry Nodes in Blender, then rendered separate passes and adjusted the Emission pass to strengthen the glow.","fxPanelTitle":"Electrical FX · Emission","viewsBody":"Modeling references showing the side, front, top and back of the closed gripper. I used AI to create the 3D model and refined the prompts to finalize its form.","footageBody":"I attempted to track the arm’s movement. My initial approach was based on 2D footage and did not sufficiently account for motion in depth (the Z axis), leaving the result uneven and shaky. With ChatGPT’s help, I revised the tracking approach to account for Z-axis motion and improved the result.","trackingCaption":"3D tracking attempt"},"ja":{"role":"3Dコンポジット","intro":"実写の人物の腕を機械装置に置き換えたCG合成です。初期コンセプトとモデリング参考資料、腕の配置、アニメーションとFX、最終合成までの過程をまとめました。","animationTitle":"アニメーション","animationBody":"実写映像に配置する機械の腕に、グリッパーの開閉と内部装置の動きを加えました。","animationCaption":"グリッパーと内部装置のアニメーション","fxTitle":"FXの追加","fxBody":"機械の腕のエネルギーコアに、電気と火花のエフェクトを加えました。","fxCaption":"元の電気・火花のFX","emissionTitle":"マルチパス出力・Emission","emissionBody":"パスを分けて出力し、Emissionパスを調整して発光を強めました。以下は電気エフェクトの形と発光を確認したテスト映像です。","emissionCaption":"電気エフェクト・発光テスト","cameraTitle":"After Effectsでのカメラワーク","cameraBody":"機械の腕の周りに煙を加え、画面が単調にならないようにAfter Effectsでカメラの動きを追加しました。","cameraCaption":"煙とカメラの動きを加えた最終合成","jawOpen":"グリッパーを開く","jawClose":"グリッパーを閉じる","fxOn":"元の電気FXをオン","fxOff":"元の電気FXをオフ","loadingFx":"電気FXを読み込み中","fxError":"電気FXを読み込めませんでした。もう一度押してください。","modelBody":"ドラッグで回転、ホイールで拡大・縮小できます。グリッパーのアイコンで開閉、稲妻のアイコンで元の電気FXをオン・オフできます。","combinedTitle":"電気FXとアニメーション","combinedBody":"Blenderのジオメトリノードで電気FXを制作・テストしました。パスを分けて出力し、Emissionパスを調整して発光を強めました。","fxPanelTitle":"電気FX・Emission","viewsBody":"グリッパーを閉じた状態の側面、正面、上面、背面を確認するためのモデリング参考資料です。AIを活用して3Dモデルを制作し、プロンプトを修正しながら最終的な形を決めました。","footageBody":"腕の動きに合わせてトラッキングを試しました。初めは2D映像を基にした方法で、奥行き方向（Z軸）の動きを十分に反映できず、動きが滑らかになりませんでした。その後、ChatGPTの力を借りてZ軸の動きを考慮する方法に修正し、改善しました。","trackingCaption":"3Dトラッキングの試行"}};
  for(const lang of Object.keys(processCopy))Object.assign(copy[lang],processCopy[lang]);
  const svgNS='http://www.w3.org/2000/svg';
  const assets={concept:'assets/metal-arm-concepts-full.png',structure:'assets/metal-arm-structure-board.png',views:'assets/metal-arm-four-views.png'};
  const sizes={concept:[1536,1024],structure:[1672,941],views:[2048,1228]};
  const conceptCrops=[[0,0,772,344],[773,0,763,344],[0,345,772,316],[773,345,763,316],[0,662,772,362],[773,662,763,362]];
  const icons={pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="m8 5 11 7-11 7Z"/>',reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',fullscreen:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>'};
  Object.assign(icons,{jawOpen:'<path d="M12 3v5M12 8 6 12l-3 8 5 1M12 8l6 4 3 8-5 1"/>',jawClose:'<path d="M12 3v5M12 8 7 12l3 8 2 1M12 8l5 4-3 8-2 1"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7Z" fill="currentColor" stroke="none"/>'});
  const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  function el(tag,className,parent){const n=document.createElement(tag);if(className)n.className=className;if(parent)parent.append(n);return n;}
  function crop(kind,rect,label,cls=''){
    const figure=el('figure','ma-figure '+cls),svg=document.createElementNS(svgNS,'svg');
    svg.classList.add('ma-crop');const viewport=kind==='concept'?[rect[0]+3,rect[1]+3,rect[2]-6,rect[3]-6]:rect;svg.setAttribute('viewBox',viewport.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',label);svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    const img=document.createElementNS(svgNS,'image');img.setAttribute('href',assets[kind]);img.setAttribute('width',sizes[kind][0]);img.setAttribute('height',sizes[kind][1]);svg.append(img);figure.append(svg);
    return figure;
  }
  function render(container,initialLanguage){
    let language=initialLanguage,disposed=false,viewer=null,loading=false,previewsPaused=false,loadingFx=false;
    const translations=[],previews=[],videos=[];
    const root=el('div','metal-arm-case',container),detail=document.getElementById('detail-page');
    const bind=(node,key)=>{translations.push([node,key]);return node;};
    function section(title,body){const s=el('section','detail-chapter ma-chapter',root);bind(el('h2','',s),title);bind(el('p','ma-intro',s),body);return s;}
    const concept=section('conceptTitle','conceptBody');bind(el('span','ma-ai-label',concept),'aiLabel');
    const concepts=el('div','ma-concepts',concept);
    const conceptNodes=conceptCrops.map((rect,i)=>{const f=crop('concept',rect,'','ma-concept');const cap=el('figcaption','',f),h=el('h3','',cap),p=el('p','',cap);concepts.append(f);return [h,p,f.querySelector('svg')];});
    const viewsSection=section('viewsTitle','viewsBody'),views=el('div','ma-views',viewsSection);
    const viewNodes=[[120,210,1300,335],[1570,210,390,345],[120,745,1300,300],[1570,735,390,345]].map(rect=>{const f=crop('views',rect,'');views.append(f);return [el('figcaption','',f),f.querySelector('svg')];});
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function syncPreview(r){
      const play=!disposed&&!previewsPaused&&!r.paused&&r.visible&&!document.hidden&&detail.classList.contains('is-open');
      r.toggle.innerHTML=icon(play?'pause':'play');r.toggle.setAttribute('aria-label',copy[language][play?'pause':'play']);
      if(play){if(!r.video.getAttribute('src'))r.video.src=r.video.dataset.source;r.video.play().catch(()=>{});}else r.video.pause();
    }
    const previewObserver=new IntersectionObserver(entries=>{for(const entry of entries){const r=previews.find(item=>item.video===entry.target);if(r){r.visible=entry.isIntersecting;syncPreview(r);}}},{root:detail,threshold:.12});
    function preview(parent,name,caption,wide=false){
      const figure=el('figure','ma-footage-card'+(wide?' ma-wide':''),parent),video=el('video','',figure);
      video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.poster=`assets/metal-arm-${name}-poster.jpg`;video.dataset.source=`assets/metal-arm-${name}.mp4`;
      const toolbar=el('div','ma-preview-controls'),toggle=el('button','ma-icon-button',toolbar),full=el('button','ma-icon-button',toolbar);toggle.type=full.type='button';full.innerHTML=icon('fullscreen');full.hidden=!document.fullscreenEnabled;
      const record={video,toggle,full,visible:false,paused:reduced.matches};previews.push(record);videos.push(video);bind(el('figcaption','',figure),caption);
      toggle.addEventListener('click',()=>{if(previewsPaused){previewsPaused=false;record.paused=false;}else record.paused=!record.paused;previews.forEach(syncPreview);});
      full.addEventListener('click',async()=>{try{if(document.fullscreenElement===figure)await document.exitFullscreen();else await figure.requestFullscreen();}catch{}});
      previewObserver.observe(video);return figure;
    }
    const footage=section('footageTitle','footageBody'),previewToggle=el('button','ma-icon-button ma-preview-toggle');previewToggle.type='button';previewToggle.innerHTML=icon('pause');
    const placementLayout=el('div','ma-placement-layout',footage);
    const trackingFigure=el('figure','ma-figure ma-tracking-reference',placementLayout),trackingImage=el('img','',trackingFigure);trackingImage.src='assets/metal-arm-tracking-attempt.png';trackingImage.loading='lazy';bind(el('figcaption','',trackingFigure),'trackingCaption');
    const footageGrid=el('div','ma-footage',placementLayout);preview(footageGrid,'placement-test','placement');preview(footageGrid,'source','source');
    const placementSummary=footage.querySelector('.ma-intro');placementSummary.classList.add('ma-placement-summary');footage.append(placementSummary);
    previewToggle.addEventListener('click',()=>{previewsPaused=!previewsPaused;previews.forEach(syncPreview);update(language);});
    const fxAnimation=section('combinedTitle','combinedBody');fxAnimation.dataset.process='fx-animation';
    const flow=el('div','ma-fx-flow',fxAnimation),test=el('div','ma-flow-panel ma-flow-test',flow);bind(el('h3','',test),'fxPanelTitle');preview(test,'emission-fx','emissionCaption',true);
    const arrow=el('div','ma-flow-arrow',flow);arrow.setAttribute('aria-hidden','true');arrow.innerHTML='<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h33m-9-8 9 8-9 8"/></svg>';
    const animation=el('div','ma-flow-panel ma-flow-animation',flow);bind(el('h3','',animation),'animationTitle');
    const animationMedia=el('div','ma-flow-animation-media',animation);preview(animationMedia,'fx','fxCaption');preview(animationMedia,'animation','animationCaption');
    const cameraChapter=section('cameraTitle','cameraBody');cameraChapter.dataset.process='smoke-v2';const cameraMedia=el('div','ma-process-media is-wide',cameraChapter);preview(cameraMedia,'smoke-v2','cameraCaption',true);
    const onHidden=()=>{previews.forEach(syncPreview);};document.addEventListener('visibilitychange',onHidden);
    const model=section('modelTitle','modelBody'),stage=el('div','ma-model-stage',model);stage.dataset.modelState='idle';
    const poster=el('img','ma-model-poster',stage);poster.src='assets/metal-arm-model-poster.png';poster.alt='';poster.loading='lazy';
    const canvasHost=el('div','ma-canvas-host',stage);
    const status=bind(el('div','ma-model-status',stage),'loading');status.setAttribute('role','status');
    const retry=bind(el('button','ma-model-retry',stage),'retry');retry.type='button';retry.hidden=true;
    const toolbar=el('div','ma-model-toolbar',stage);
    function modelButton(name){const b=el('button','ma-icon-button',toolbar);b.type='button';b.innerHTML=icon(name);b.disabled=true;return b;}
    const jawOpen=modelButton('jawOpen'),jawClose=modelButton('jawClose'),fx=modelButton('bolt');jawOpen.dataset.action='jaw-open';jawClose.dataset.action='jaw-close';fx.dataset.action='fx-toggle';jawOpen.setAttribute('aria-pressed','false');jawClose.setAttribute('aria-pressed','true');fx.setAttribute('aria-pressed','false');
    const reset=modelButton('reset');
    const fullscreen=el('button','ma-icon-button',toolbar);fullscreen.type='button';fullscreen.innerHTML=icon('fullscreen');fullscreen.hidden=!document.fullscreenEnabled;
    const fxStatus=el('div','ma-fx-status',stage);fxStatus.setAttribute('role','status');fxStatus.hidden=true;
    const hint=bind(el('div','ma-model-hint',stage),'ready');
    function updateState(state){
      jawOpen.setAttribute('aria-pressed',String(state.jawOpen));jawClose.setAttribute('aria-pressed',String(!state.jawOpen));fx.setAttribute('aria-pressed',String(state.fxEnabled));const label=copy[language][state.fxEnabled?'fxOff':'fxOn'];fx.title=label;fx.setAttribute('aria-label',label);
    }
    async function loadModel(){
      if(loading||viewer||disposed||document.hidden||!detail.classList.contains('is-open'))return;loading=true;stage.dataset.modelState='loading';retry.hidden=true;status.hidden=false;status.textContent=copy[language].loading;
      try{
        const module=await import('./metal-arm-viewer.js');if(disposed)return;
        viewer=module.mountModel(canvasHost,{src:'assets/metal-arm-model.glb',label:copy[language].modelAlt,onState:updateState,onReady:()=>{if(disposed)return;stage.dataset.modelState='ready';status.hidden=true;poster.classList.add('is-hidden');for(const b of [jawOpen,jawClose,fx,reset])b.disabled=false;},onError:()=>{if(disposed)return;stage.dataset.modelState='error';status.hidden=false;status.textContent=copy[language].error;retry.hidden=false;viewer?.dispose();viewer=null;loading=false;for(const b of [jawOpen,jawClose,fx,reset])b.disabled=true;}});
      }catch(error){if(disposed)return;const unsupported=/WebGL/.test(error?.message||'');stage.dataset.modelState=unsupported?'unsupported':'error';status.textContent=copy[language][unsupported?'unsupported':'error'];retry.hidden=unsupported;loading=false;}
    }
    const modelObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))loadModel();},{root:detail,rootMargin:'250px',threshold:.01});modelObserver.observe(stage);
    retry.addEventListener('click',loadModel);reset.addEventListener('click',()=>viewer?.reset());jawOpen.addEventListener('click',()=>viewer?.setJawOpen(true));jawClose.addEventListener('click',()=>viewer?.setJawOpen(false));
    fx.addEventListener('click',async()=>{if(!viewer||loadingFx)return;loadingFx=true;fx.disabled=true;fxStatus.hidden=false;fxStatus.dataset.state='loading';fxStatus.textContent=copy[language].loadingFx;try{await viewer.toggleFx();if(!disposed)fxStatus.hidden=true;}catch(error){if(!disposed&&error.name!=='AbortError'){fxStatus.dataset.state='error';fxStatus.textContent=copy[language].fxError;}}finally{loadingFx=false;if(!disposed)fx.disabled=stage.dataset.modelState!=='ready';}});
    fullscreen.addEventListener('click',async()=>{try{if(document.fullscreenElement===stage)await document.exitFullscreen();else await stage.requestFullscreen();}catch{}});
    const fullChange=()=>{fullscreen.setAttribute('aria-label',copy[language][document.fullscreenElement===stage?'exitFullscreen':'fullscreen']);};document.addEventListener('fullscreenchange',fullChange);
    function update(lang){
      language=lang;const c=copy[lang];for(const [n,key] of translations)n.textContent=c[key];trackingImage.alt=c.trackingCaption;
      if(stage.dataset.modelState==='error')status.textContent=c.error;if(stage.dataset.modelState==='unsupported')status.textContent=c.unsupported;
      if(!fxStatus.hidden)fxStatus.textContent=c[fxStatus.dataset.state==='error'?'fxError':'loadingFx'];
      conceptNodes.forEach(([h,p,svg],i)=>{h.textContent=c.concepts[i][0];p.textContent=c.concepts[i][1];svg.setAttribute('aria-label',c.concepts[i][0]);});
      viewNodes.forEach(([cap,svg],i)=>{cap.textContent=c.views[i];svg.setAttribute('aria-label',c.views[i]);});
      previewToggle.setAttribute('aria-label',c[previewsPaused?'play':'pause']);previewToggle.innerHTML=icon(previewsPaused?'play':'pause');
      for(const record of previews){record.full.setAttribute('aria-label',c.fullscreen);record.full.title=c.fullscreen;syncPreview(record);}
      for(const [button,key] of [[jawOpen,'jawOpen'],[jawClose,'jawClose'],[fx,fx.getAttribute('aria-pressed')==='true'?'fxOff':'fxOn'],[reset,'reset']]){button.setAttribute('aria-label',c[key]);button.title=c[key];}
      fullChange();fullscreen.title=fullscreen.getAttribute('aria-label');viewer?.setLabel(c.modelAlt);
    }
    update(language);
    return {update,dispose(){if(disposed)return;disposed=true;previewObserver.disconnect();modelObserver.disconnect();viewer?.dispose();for(const v of videos){v.pause();v.removeAttribute('src');v.load();}document.removeEventListener('visibilitychange',onHidden);document.removeEventListener('fullscreenchange',fullChange);}};
  }
  window.caseStudies.metalarm={index:9,tools:'Blender · Nuke · After Effects',category:'CG / COMPOSITING',meta:copy,media:[],render};
  window.caseByIndex[9]='metalarm';
})();
