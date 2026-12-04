function verifyStory(storyCore,scenes,goals){
 const api=storyCore(scenes,goals),assert=(x,m)=>{if(!x)throw Error(m)};let s=api.start(api.normalize(null));function finish(){let n=0;while(s.scene){s=api.next(s);if(++n>30)throw Error("loop");}}
 finish();assert(s.stage==="human","intro");for(const [id,stage] of [["human","wizard"],["wizard","idea"],["idea","electricity"],["electricity","circuitModule"],["circuitModule","laser"],["laser","counter"]]){s=api.advance(s,[id]);assert(!!s.scene,"trigger "+id);finish();assert(s.stage===stage,"next "+stage);}
 s=api.hit(s);s=api.hit(s);assert(s.hits===2&&!s.scene,"two hits");s=api.hit(s);assert(s.scene==="counter","three hits");finish();assert(s.stage==="both","both stage");assert(!api.advance(s,["revolution"]).scene,"both required");s=api.advance(s,["revolution","civilization"]);finish();assert(s.stage==="chapter4Intro","complete");
 let reload=api.normalize(JSON.parse(JSON.stringify(s)));assert(reload.stage==="chapter4Intro","resume");let early=api.advance(api.normalize({stage:"electricity"}),["electricity","circuitModule"]);assert(early.scene==="electricity","early discovery");return "PASS full campaign, conditional electricity, three hits, AND goal, resume";
}
const {storyCore,scenes,goals}=require('./story-data.js');console.log(verifyStory(storyCore,scenes,goals));
