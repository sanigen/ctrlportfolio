import * as THREE from 'three';

export function createOriginalController(model,manifest,{onChange=()=>{}}={}){
  const root=model.getObjectByName(manifest.rootName);
  if(!root)throw new Error('Original assembly root missing');
  const tracks=manifest.tracks.map(t=>{const object=model.getObjectByName(t.name);if(!object)throw new Error('Original animated part missing: '+t.name);object.matrixAutoUpdate=false;return {object,values:t.matrices};});
  const state={frame:manifest.defaultFrame,playing:false,fxEnabled:false,fxReady:false};
  let fx=null,geometry=null,material=null,buffers=null,lastTime=null,elapsed=(state.frame-manifest.frameStart)/manifest.fps;
  function fxFrame(){return manifest.fx.frames[state.frame-manifest.frameStart];}
  function applyFrame(frame){
    state.frame=Math.max(manifest.frameStart,Math.min(manifest.frameEnd,Math.round(frame)));
    const index=state.frame-manifest.frameStart;
    tracks.forEach(t=>{t.object.matrix.fromArray(t.values[index]);t.object.matrixWorldNeedsUpdate=true;});
    if(fx&&buffers){
      const f=fxFrame(),topology=manifest.fx.topologies[f.topology],position=new Float32Array(buffers.positions,f.offset,f.vertices*3),normal=new Float32Array(buffers.normals,f.offset,f.vertices*3);
      geometry.attributes.position.array.set(position);geometry.attributes.normal.array.set(normal);geometry.attributes.position.needsUpdate=true;geometry.attributes.normal.needsUpdate=true;
      const indices=topology.bytesPerIndex===2?new Uint16Array(buffers.indices,topology.offset,topology.count):new Uint32Array(buffers.indices,topology.offset,topology.count);
      geometry.index.array.set(indices);geometry.index.needsUpdate=true;geometry.setDrawRange(0,topology.count);
      fx.visible=state.fxEnabled&&f.vertices>0;fx.userData.sourceFrame=f.frame;fx.userData.sourceVertexCount=f.vertices;fx.userData.sourceIndexCount=topology.count;
    }
    root.updateWorldMatrix(true,true);onChange({...state,fxVertices:fx?.visible?fxFrame().vertices:0});
  }
  function setFrame(frame){elapsed=(Math.round(frame)-manifest.frameStart)/manifest.fps;lastTime=null;applyFrame(frame);}
  function setPlaying(value){state.playing=Boolean(value);lastTime=null;onChange({...state,fxVertices:fx?.visible?fxFrame().vertices:0});}
  function setFxEnabled(value){state.fxEnabled=Boolean(value);applyFrame(state.frame);}
  function update(now){
    if(!state.playing){lastTime=null;return false;}
    if(lastTime===null){lastTime=now;return false;}
    elapsed+=(now-lastTime)/1000;lastTime=now;
    const frame=manifest.frameStart+(Math.floor(elapsed*manifest.fps)%manifest.frameCount);
    if(frame!==state.frame){applyFrame(frame);return true;}return false;
  }
  function attachFx(data,fxMaterial){
    if(fx)throw new Error('Original FX already attached');buffers=data;material=fxMaterial;
    geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(manifest.fx.maxVertices*3),3).setUsage(THREE.DynamicDrawUsage));geometry.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(manifest.fx.maxVertices*3),3).setUsage(THREE.DynamicDrawUsage));geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(manifest.fx.maxIndices),1).setUsage(THREE.DynamicDrawUsage));
    fx=new THREE.Mesh(geometry,material);fx.name='ORIGINAL_FX_CACHE';fx.frustumCulled=false;fx.visible=false;fx.userData.provenance={sourceObject:manifest.fx.sourceObject,sourceNodeGroup:manifest.fx.sourceNodeGroup,generatedReplacement:false};root.add(fx);state.fxReady=true;applyFrame(state.frame);
    return fx;
  }
  applyFrame(state.frame);
  return {root,state,setFrame,setPlaying,setFxEnabled,update,attachFx,getFx:()=>fx,getGeometry:()=>geometry,getFrame:()=>fxFrame(),dispose(){setPlaying(false);fx?.removeFromParent();geometry?.dispose();material?.dispose();}};
}

export async function loadFxBuffers(base,manifest,{signal}={}){
  async function load(name){const r=await fetch(new URL(name,base),{signal});if(!r.ok)throw new Error('Original FX download failed');const raw=await r.arrayBuffer(),header=new Uint8Array(raw,0,Math.min(raw.byteLength,2));if(!name.endsWith('.gz')||header[0]!==31||header[1]!==139)return raw;const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(stream).arrayBuffer();}
  const [positions,normals,indices]=await Promise.all(['positions','normals','indices'].map(k=>load(manifest.fx[k])));return {positions,normals,indices};
}

export function originalFxMaterial(shader){
  const lut=new Float32Array(shader.rampSamples.length*4);shader.rampSamples.forEach((v,i)=>{lut[i*4]=lut[i*4+1]=lut[i*4+2]=v;lut[i*4+3]=1;});
  const texture=new THREE.DataTexture(lut,shader.rampSamples.length,1,THREE.RGBAFormat,THREE.FloatType);texture.minFilter=texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;
  const material=new THREE.MeshPhysicalMaterial({color:new THREE.Color(...shader.baseColor),metalness:shader.metalness,roughness:shader.roughness,ior:shader.ior,emissive:new THREE.Color(...shader.principledEmission),emissiveIntensity:shader.principledStrength,side:THREE.DoubleSide});
  material.userData.sourceShader=shader;material.userData.sourceRampTexture=texture;
  material.onBeforeCompile=program=>{
    program.uniforms.sourceRamp={value:texture};program.uniforms.sourceBlend={value:shader.layerWeightBlend};program.uniforms.sourceEmissionA={value:new THREE.Vector3(...shader.principledEmission).multiplyScalar(shader.principledStrength)};program.uniforms.sourceEmissionB={value:new THREE.Vector3(...shader.pureEmission).multiplyScalar(shader.pureStrength)};
    program.fragmentShader='uniform sampler2D sourceRamp;\nuniform float sourceBlend;\nuniform vec3 sourceEmissionA;\nuniform vec3 sourceEmissionB;\n'+program.fragmentShader;
    program.fragmentShader=program.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\nfloat sourceExponent=sourceBlend<0.5?2.0*sourceBlend:0.5/max(1.0-sourceBlend,0.00001);\nfloat sourceFacing=1.0-pow(abs(dot(normal,normalize(vViewPosition))),sourceExponent);\nfloat sourceRampU=(sourceFacing*${(shader.rampSamples.length-1).toFixed(1)}+0.5)/${shader.rampSamples.length.toFixed(1)};\nfloat sourceWeight=texture2D(sourceRamp,vec2(sourceRampU,0.5)).r;\ntotalEmissiveRadiance=mix(sourceEmissionA,sourceEmissionB,sourceWeight);`);
    program.fragmentShader=program.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;','vec3 outgoingLight = (totalDiffuse + totalSpecular) * (1.0-sourceWeight) + totalEmissiveRadiance;');
  };
  const dispose=material.dispose.bind(material);material.dispose=()=>{texture.dispose();dispose();};
  return material;
}
