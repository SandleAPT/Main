async function verify(hintDay,normalizeHints,createHintBank){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 let now=new Date(2026,11,5,23,59).getTime(),data=new Map(),queue=Promise.resolve();
 const root={localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},navigator:{locks:{request(k,fn){const p=queue.then(fn);queue=p.catch(()=>{});return p;}}}};
 const a=createHintBank(root,()=>now),b=createHintBank(root,()=>now);
 assert(a.read().count===5,"initial");
 const used=await Promise.all([a.spend(),b.spend(),a.spend(),b.spend(),a.spend(),b.spend()]);
 assert(used.filter(x=>x.ok).length===5&&a.read().count===0,"two tabs and exhaustion");
 assert(createHintBank(root,()=>now).read().count===0,"reload");
 now=new Date(2026,11,6,0,0).getTime();assert(a.read().count===2,"midnight recharge");
 assert((await b.spend()).count===1,"spend");
 now=new Date(2026,11,8,0,0).getTime();assert(a.read().count===5,"cap");
 await a.spend();now=new Date(2026,11,7,0,0).getTime();assert(a.read().count===4,"clock rollback");
 root.localStorage.setItem("element-atlas:save:v1","{}");assert(a.read().count===4,"separate reset");
 return "PASS initial 5, daily +2, cap 5, reload, concurrent spend, reset isolation, clock rollback";
}
const {hintDay,normalizeHints,createHintBank}=require('./hint-bank.js');verify(hintDay,normalizeHints,createHintBank).then(console.log,e=>{console.error(e);process.exitCode=1;});
