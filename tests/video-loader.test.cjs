const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
function setup() {
  const requests=[]; let serial=0; const revoked=[];
  const element=()=>({hidden:false,textContent:'',dataset:{},setAttribute(){},removeAttribute(){},append(){},remove(){},addEventListener(){}});
  const scope={AbortController,translations:{en:{loadingVideo:'Loading',loadingError:'Error',retryVideo:'Retry'}},language:'en',document:{createElement:element},URL:{createObjectURL:()=>`blob:${++serial}`,revokeObjectURL:u=>revoked.push(u)},fetch:(url,opts)=>new Promise((resolve,reject)=>requests.push({url,opts,resolve,reject}))};
  vm.createContext(scope);vm.runInContext(fs.readFileSync('video-loader.js','utf8'),scope);
  const video={...element(),pause(){this.paused=true;},load(){},after(){},removeAttribute(name){if(name==='src')this.src='';},play(){this.plays=(this.plays||0)+1;return Promise.resolve();}};
  const complete=i=>requests[i].resolve({ok:true,blob:async()=>({size:100})});
  return {scope,requests,video,complete,revoked};
}
test('late completion cannot replace a newly selected video',async()=>{
 const {scope:s,requests,video:v,complete}=setup();
 const old=s.prepareVideo(v,'old.mp4');const next=s.prepareVideo(v,'new.mp4');
 assert.equal(requests[0].opts.signal.aborted,true);
 complete(1);assert.equal(await next,true);const src=v.src;
 complete(0);assert.equal(await old,false);assert.equal(v.src,src);assert.equal(v.dataset.mediaSource,'new.mp4');
});
test('closing or pausing during download cancels pending autoplay',async()=>{
 const {scope:s,video:v,complete,revoked}=setup();
 const pending=s.playPreparedVideo(v,'reel.mp4');s.pausePreparedVideo(v);complete(0);await pending;
 assert.equal(v.plays,undefined);assert.match(v.src,/^blob:/);
 s.clearVideoSource(v);assert.equal(revoked.length,1);assert.equal(v.src,'');
});
test('failed download is retryable without reusing failed state',async()=>{
 const {scope:s,requests,video:v,complete}=setup();
 const first=s.prepareVideo(v,'motion.mp4');requests[0].reject(new Error('offline'));
 assert.equal(await first,false);
 const retry=s.prepareVideo(v,'motion.mp4');assert.equal(requests.length,2);complete(1);
 assert.equal(await retry,true);assert.match(v.src,/^blob:/);
});
