function verify(sceneCue,comicSound,scenes){
 const assert=(x,m)=>{if(!x)throw Error(m)};const all=Object.entries(scenes).flatMap(([id,s])=>s.panels.map((_,i)=>sceneCue(id,i)));const types=[...new Set(all.filter(Boolean))];
 assert(all.filter(Boolean).length/all.length>=.9,"coverage");assert(types.length>=20,"variety");
 for(const [s,i] of [["intro",3],["human",1],["idea",2],["c4intro",0],["c6reveal",1]])assert(sceneCue(s,i)==="greyders","villain cue");
 assert(sceneCue("c4ending",2)===null&&sceneCue("c6end",1)===null,"end cards silent");
 let starts=[],stops=[],nodes=[];const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
 class Context{
  constructor(){this.state="running";this.currentTime=0;this.sampleRate=8000;this.destination={};}
  createGain(){return {gain:param(),connect(){}};}
  createBiquadFilter(){return {frequency:param(),Q:param(),connect(){}};}
  createBuffer(ch,n){return {getChannelData(){return new Float32Array(n)}}}
  node(kind){let id=nodes.length;const n={kind,frequency:param(),connect(){},start(t){starts.push({id,t,kind})},stop(t){stops.push({id,t})}};nodes.push(n);return n;}
  createOscillator(){return this.node("osc")}createBufferSource(){return this.node("noise")}
 }
 const sound=comicSound({AudioContext:Context});sound.unlock();sound.play(null);sound.play("unknown");assert(starts.length===0,"no generic effect");
 for(const cue of types.concat(["laser","connect","retry"])){let count=starts.length;sound.play(cue);assert(starts.length>count,"sound "+cue);sound.stop();}
 const n=starts.length;sound.play("greyders");assert(starts.slice(n).filter(x=>x.kind==="osc").length===6&&starts.slice(n).filter(x=>x.kind==="noise").length===4,"three heavy impacts");
 const stopped=stops.filter(x=>x.t===undefined).length;sound.stop();assert(stops.filter(x=>x.t===undefined).length===stopped+10,"stop pending tails");
 sound.setEnabled(false);const m=starts.length;sound.play("greyders");assert(starts.length===m,"mute");
 return {panels:all.length,audible:all.filter(Boolean).length,types:types.length};
}
const {sceneCue,comicSound}=require('./story-ui.js');const {scenes}=require('./story-data.js');console.log('PASS scene sounds',verify(sceneCue,comicSound,scenes));
