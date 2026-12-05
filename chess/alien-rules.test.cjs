const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'alien-rules.js'),'utf8');
const a=new Function(source.replace(/\bexport /g,'')+'\nreturn {START,newGame,moves,apply,play,pass,uci,eventState,chooseAlienMove};')();
let count=0;const check=(name,ok)=>{assert.ok(ok,name);count++;console.log('PASS '+name);};
const find=(s,u)=>a.moves(s).find(m=>a.uci(m)===u);
const pos=(pieces,turn='w',rights=0,ep=-1)=>{
 const board=Array(64).fill('.');
 for(const [sq,p] of Object.entries(pieces))board[(8-Number(sq[1]))*8+'abcdefgh'.indexOf(sq[0])]=p;
 return {board,turn,rights,ep,winner:null,ply:0};
};
let s=a.newGame();check('64 squares',a.START.length===64);
check('20 opening moves',a.moves(s).length===20);check('white starts',s.turn==='w');
check('bot only plays black',a.chooseAlienMove(s)===null);
s=a.apply(s,find(s,'e2e4'));let r=a.chooseAlienMove(s,()=>0.5);
check('legal black move',a.moves(s).some(m=>a.uci(m)===a.uci(r.move)));
check('score within threshold',r.loss>=0&&r.loss<120);
const capture=pos({a1:'K',e7:'Q',e8:'k'}),taken=a.apply(capture,find(capture,'e7e8'));
check('king capture ends game',taken.winner==='w'&&a.moves(taken).length===0);
const expose=pos({e1:'K',e8:'r',a8:'k'});
check('king can enter attacked square',!!find(expose,'e1e2'));
check('check does not end game',!expose.winner&&a.moves(expose).length>0);
check('four promotion choices',a.moves(pos({a1:'K',h8:'k',a7:'P'})).filter(m=>a.uci(m).startsWith('a7a8')).length===4);
const castle=pos({e1:'K',h1:'R',a1:'R',e8:'k'},'w',3),c=a.apply(castle,find(castle,'e1g1'));
check('castling moves rook',c.board[61]==='R'&&c.board[62]==='K'&&!(c.rights&3));
const ep=pos({a1:'K',h8:'k',e5:'P',d5:'p'},'w',0,19),em=find(ep,'e5d6');
check('en passant',!!em&&a.apply(ep,em).board[27]==='.');
r=a.chooseAlienMove(pos({e1:'K',e2:'q',e8:'k'},'b'));
check('bot takes king when available',a.uci(r.move)==='e2e1'&&r.loss===0);
check('2026 preview',a.eventState(new Date('2026-12-31T14:59:59Z'))==='preview');
check('2027 start KST',a.eventState(new Date('2026-12-31T15:00:00Z'))==='active');
check('2028 closed KST',a.eventState(new Date('2027-12-31T15:00:00Z'))==='closed');
let total=0,maxLoss=0;
for(let i=0;i<12&&!s.winner;i++){
 if(s.turn==='w'){const opts=a.moves(s);s=opts.length?a.apply(s,opts[(i*7)%opts.length]):a.pass(s);}
 if(s.turn==='b'&&!s.winner){const b=a.chooseAlienMove(s,()=>0.4);if(!b){s=a.pass(s);continue;}total++;maxLoss=Math.max(maxLoss,b.loss);s=a.apply(s,b.move);}
}
check('simulated losses stay below mistake threshold',total>0&&maxLoss<120);
console.log(count+' tests passed');
