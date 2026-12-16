import * as THREE from 'three';
import {createOriginalController} from './metal-arm-original.js';

// Original source poses, not the external forearm tracking animation.
const CLOSED_FRAME=1, OPEN_FRAME=10, TRANSITION_SECONDS=.36;
export function createInteractiveController(model,manifest,{onChange=()=>{}}={}){
  const root=model.getObjectByName(manifest.rootName);
  if(!root)throw new Error('Original assembly root missing');
  const state={jawOpen:false,jawProgress:0,jawMoving:false,fxEnabled:false,fxReady:false,fxFrame:manifest.defaultFrame,fxVertices:0};
  let lastTime=null;
  const tracks=manifest.tracks.map(track=>{
    const object=model.getObjectByName(track.name);
    if(!object)throw new Error('Original animated part missing: '+track.name);
    object.matrixAutoUpdate=false;
    object.matrix.fromArray(track.matrices[CLOSED_FRAME-manifest.frameStart]);
    object.matrixWorldNeedsUpdate=true;
    return {object,values:track.matrices};
  });
  // Wrist orientation stays fixed; original jaw/link/slider poses move independently.
  const jaws=tracks.filter(t=>t.object.name!=='MECH_WRIST');
  const positionA=new THREE.Vector3(),positionB=new THREE.Vector3(),scaleA=new THREE.Vector3(),scaleB=new THREE.Vector3(),rotationA=new THREE.Quaternion(),rotationB=new THREE.Quaternion(),matrixA=new THREE.Matrix4(),matrixB=new THREE.Matrix4();
  const notify=()=>onChange({...state});
  const fxController=createOriginalController(model,{...manifest,tracks:[]},{onChange:s=>{
    state.fxEnabled=s.fxEnabled;state.fxReady=s.fxReady;state.fxFrame=s.frame;state.fxVertices=s.fxVertices;notify();
  }});
  function applyJaw(){
    const source=(CLOSED_FRAME-manifest.frameStart)+state.jawProgress*(OPEN_FRAME-CLOSED_FRAME);
    const low=Math.floor(source),high=Math.min(Math.ceil(source),manifest.frameCount-1),mix=source-low;
    for(const t of jaws){
      if(low===high)t.object.matrix.fromArray(t.values[low]);
      else{
        matrixA.fromArray(t.values[low]).decompose(positionA,rotationA,scaleA);
        matrixB.fromArray(t.values[high]).decompose(positionB,rotationB,scaleB);
        positionA.lerp(positionB,mix);rotationA.slerp(rotationB,mix);scaleA.lerp(scaleB,mix);
        t.object.matrix.compose(positionA,rotationA,scaleA);
      }
      t.object.matrixWorldNeedsUpdate=true;
    }
    root.updateWorldMatrix(true,true);
  }
  function setJawOpen(open){state.jawOpen=Boolean(open);state.jawMoving=state.jawProgress!==(state.jawOpen?1:0);lastTime=null;notify();}
  function setFxEnabled(enabled){fxController.setFxEnabled(enabled);fxController.setPlaying(enabled);}
  function update(now){
    const delta=lastTime===null?0:Math.max(0,(now-lastTime)/1000);lastTime=now;
    let changed=fxController.update(now);
    if(state.jawMoving){
      const target=state.jawOpen?1:0,step=delta/TRANSITION_SECONDS;
      state.jawProgress=target>state.jawProgress?Math.min(target,state.jawProgress+step):Math.max(target,state.jawProgress-step);
      state.jawMoving=state.jawProgress!==target;applyJaw();notify();changed=true;
    }
    return changed;
  }
  applyJaw();
  return {root,state,setJawOpen,setFxEnabled,update,attachFx:(buffers,material)=>fxController.attachFx(buffers,material),getFx:fxController.getFx,getGeometry:fxController.getGeometry,dispose:fxController.dispose};
}
