import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createInteractiveController} from './metal-arm-interactive.js';
import {loadFxBuffers,originalFxMaterial} from './metal-arm-original.js';

export function mountModel(host,{src,label,onReady,onError,onState}){
  let disposed=false,frame=0,model=null,environmentTarget=null,interaction=null,manifest=null,fxRequest=null,active=true;
  const abort=new AbortController(),dataBase=new URL('assets/metal-arm-motion/',location.href);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);host.append(canvas);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.001,1000);
  const controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.enableDamping=false;
  const pivot=new THREE.Group();scene.add(pivot);
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
  environmentTarget=pmrem.fromScene(room,.04);scene.environment=environmentTarget.texture;room.dispose();pmrem.dispose();
  scene.environmentIntensity=.8;scene.add(new THREE.HemisphereLight(0xffffff,0x45403a,1));
  const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(-2,4,5);scene.add(key);
  let initialPosition=new THREE.Vector3(0,1,5),radius=1,extents=null;
  function fitPosition(){if(!extents)return;const verticalFov=THREE.MathUtils.degToRad(camera.fov),horizontalFov=2*Math.atan(Math.tan(verticalFov/2)*camera.aspect);const distance=Math.max(extents.y/(2*Math.tan(verticalFov/2)),extents.x/(2*Math.tan(horizontalFov/2)),radius)*1.35;initialPosition=new THREE.Vector3(.16,.28,1).normalize().multiplyScalar(distance+extents.z*.45);}
  function draw(){if(disposed)return;renderer.render(scene,camera);host.dataset.camera=camera.position.toArray().map(n=>n.toFixed(4)).join(',');}
  function requestDraw(){if(disposed||frame||!active||document.hidden)return;frame=requestAnimationFrame(now=>{frame=0;if(disposed||!active||document.hidden)return;interaction?.update(now);draw();if(interaction&&(interaction.state.jawMoving||interaction.state.fxEnabled))requestDraw();});}
  function stateChanged(state){host.dataset.jaw=state.jawOpen?'open':'closed';host.dataset.jawMoving=String(state.jawMoving);host.dataset.fxEnabled=String(state.fxEnabled);host.dataset.fxFrame=String(state.fxFrame);host.dataset.fxVertices=String(state.fxVertices);onState?.(state);requestDraw();}
  controls.addEventListener('change',requestDraw);
  function resize(){if(disposed)return;const r=host.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();if(extents){const previous=initialPosition.length();fitPosition();camera.position.multiplyScalar(initialPosition.length()/previous);controls.update();}requestDraw();}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const visibility=new IntersectionObserver(entries=>{active=entries.some(e=>e.isIntersecting);if(active)requestDraw();else{cancelAnimationFrame(frame);frame=0;}},{threshold:0});visibility.observe(host);
  const onVisibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else requestDraw();};document.addEventListener('visibilitychange',onVisibility);
  function reset(){if(disposed)return;camera.position.copy(initialPosition);controls.target.set(0,0,0);controls.update();requestDraw();}
  function keydown(e){
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','r','R'].includes(e.key))return;e.preventDefault();
    if(e.key.toLowerCase()==='r'){reset();return;}
    const v=camera.position.clone().sub(controls.target),s=new THREE.Spherical().setFromVector3(v);
    if(e.key==='ArrowLeft')s.theta+=.1;if(e.key==='ArrowRight')s.theta-=.1;if(e.key==='ArrowUp')s.phi-=.1;if(e.key==='ArrowDown')s.phi+=.1;
    if(e.key==='+'||e.key==='=')s.radius=Math.max(controls.minDistance,s.radius*.88);if(e.key==='-')s.radius=Math.min(controls.maxDistance,s.radius*1.12);
    s.makeSafe();camera.position.setFromSpherical(s).add(controls.target);controls.update();requestDraw();
  }
  canvas.addEventListener('keydown',keydown);canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function releaseModel(object){
    const textures=new Set(),materials=new Set(),geometries=new Set(),images=new Set();object?.traverse(node=>{if(node.geometry)geometries.add(node.geometry);for(const mat of Array.isArray(node.material)?node.material:node.material?[node.material]:[]){materials.add(mat);for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);}});
    textures.forEach(t=>{t.dispose();if(t.source?.data?.close)images.add(t.source.data);});images.forEach(i=>i.close());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());
  }
  async function readJson(url){const r=await fetch(url,{signal:abort.signal});if(!r.ok)throw new Error('Original model data download failed');return r.json();}
  Promise.all([fetch(src,{signal:abort.signal}).then(r=>{if(!r.ok)throw new Error('Model download failed');return r.arrayBuffer();}),readJson(new URL('original-motion-fx.json',dataBase))]).then(async([data,motion])=>{
    manifest=motion;if(disposed)return;
    return new GLTFLoader().parseAsync(data,new URL('.',new URL(src,location.href)).href);
  }).then(gltf=>{
    if(!gltf)return;if(disposed){releaseModel(gltf.scene);return;}
    model=gltf.scene;
    model.traverse(node=>{if(/^(04_Sliding_collar_inner[._]?001|Plane|emitter)$/.test(node.name))node.visible=false;});
    interaction=createInteractiveController(model,manifest,{onChange:stateChanged});
    model.updateMatrixWorld(true);const inverse=interaction.root.matrixWorld.clone().invert();model.matrixAutoUpdate=false;model.matrix.copy(inverse);pivot.add(model);pivot.updateMatrixWorld(true);
    const bounds=()=>{const b=new THREE.Box3();pivot.updateMatrixWorld(true);pivot.traverseVisible(n=>{if(n.isMesh)b.expandByObject(n,true);});return b;};
    // Fit both original end poses so opening the jaws does not crop the model.
    const presentation=bounds();interaction.setJawOpen(true);interaction.update(0);interaction.update(400);presentation.union(bounds());interaction.setJawOpen(false);interaction.update(500);interaction.update(900);
    pivot.position.sub(presentation.getCenter(new THREE.Vector3()));extents=presentation.getSize(new THREE.Vector3());radius=extents.length()/2;fitPosition();
    camera.near=Math.max(.001,radius/100);camera.far=radius*50;camera.updateProjectionMatrix();controls.minDistance=radius*.65;controls.maxDistance=radius*7;reset();
    host.dataset.modelSource='original-glb-and-mesh-cache';onReady?.();requestDraw();
  }).catch(error=>{if(!disposed&&error.name!=='AbortError')onError?.(error);});
  async function toggleFx(){
    if(disposed||!interaction)return;
    if(!interaction.state.fxReady){
      if(!fxRequest)fxRequest=Promise.all([loadFxBuffers(dataBase,manifest,{signal:abort.signal}),readJson(new URL('original-fx-shader.json',dataBase))]).then(([buffers,shader])=>{if(!disposed)interaction.attachFx(buffers,originalFxMaterial(shader));}).catch(error=>{fxRequest=null;throw error;});
      await fxRequest;
    }
    if(!disposed){interaction.setFxEnabled(!interaction.state.fxEnabled);requestDraw();}
  }
  return {reset,toggleFx,setJawOpen(value){interaction?.setJawOpen(value);requestDraw();},setLabel(text){canvas.setAttribute('aria-label',text);},dispose(){
    if(disposed)return;disposed=true;abort.abort();cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();document.removeEventListener('visibilitychange',onVisibility);controls.dispose();canvas.removeEventListener('keydown',keydown);
    interaction?.dispose();releaseModel(model);environmentTarget?.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();
  }};
}
