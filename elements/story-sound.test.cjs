function verify(sceneCue,comicSound){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 for(const [s,i] of [["intro",0],["intro",4],["intro",5],["human",0],["human",2],["idea",0],["idea",3],["electricity",0],["laser",1],["counter",0],["ending",0]])assert(sceneCue(s,i)===null,"quiet "+s+":"+i);
 for(const [s,i] of [["intro",3],["human",1],["idea",2]])assert(sceneCue(s,i)==="greyders","villain cue");
 let nodes=[],starts=[],stops=[];
 const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
 class Context{
  constructor(){this.state="running";this.currentTime=0;this.sampleRate=8000;this.destination={};}
  createGain(){return {gain:param(),connect(){}};}
  createBiquadFilter(){return {frequency:param(),connect(){}};}
  createBuffer(ch,n){return {getChannelData(){return new Float32Array(n)}}}
  node(kind){let id=nodes.length;const n={kind,frequency:param(),connect(){},start(t){starts.push({id,t,kind})},stop(t){stops.push({id,t})}};nodes.push(n);return n}
  createOscillator(){return this.node("osc")}
  createBufferSource(){return this.node("noise")}
 }
 const sound=comicSound({AudioContext:Context});sound.unlock();sound.play(null);sound.play("desk");assert(starts.length===0,"silent ordinary cuts");
 sound.play("greyders");assert(starts.filter(x=>x.kind==="osc").length===6&&starts.filter(x=>x.kind==="noise").length===4,"three impacts and rumble");
 const at=starts.length;sound.stop();assert(stops.filter(x=>x.t===undefined).length===at,"cancel pending tails");
 sound.play("laser");assert(starts.length===at+2,"laser on actual hit");
 sound.setEnabled(false);const n=starts.length;sound.play("greyders");assert(starts.length===n,"muted");
 return "PASS scene-specific cues, silent ordinary panels, three bass impacts, laser, mute/cancel";
}
const {sceneCue,comicSound}=require('./story-ui.js');console.log(verify(sceneCue,comicSound));
