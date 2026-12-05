// Alien Junior: isolated king-capture chess variant. No standard Elo or Stockfish grades.
// Kings move as pieces and may enter attacked squares; capturing either king ends play.
export const START='rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';
export const side=p=>p==='.'?null:p===p.toUpperCase()?'w':'b';
const other=c=>c==='w'?'b':'w';
const inside=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const steps={n:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],b:[[-1,-1],[-1,1],[1,-1],[1,1]],r:[[-1,0],[1,0],[0,-1],[0,1]],k:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]};
const rookRights={0:8,7:4,56:2,63:1};
export const square=i=>'abcdefgh'[i%8]+(8-Math.floor(i/8));
export const uci=m=>square(m.from)+square(m.to)+(m.promotion||'');
export function newGame(){return {board:[...START],turn:'w',rights:15,ep:-1,winner:null,ply:0};}
export function moves(s){
 if(s.winner)return [];
 const out=[],b=s.board,c=s.turn,forward=c==='w'?-1:1;
 for(let f=0;f<64;f++){
  if(side(b[f])!==c)continue;
  const p=b[f].toLowerCase(),r=f>>3,col=f%8;
  const add=(t,flag='')=>{
   if(side(b[t])===c)return;
   if(p==='p'&&(t>>3===0||t>>3===7)){for(const promotion of ['q','r','b','n'])out.push({from:f,to:t,promotion,flag});}
   else out.push({from:f,to:t,flag});
  };
  if(p==='p'){
   const r1=r+forward;
   if(inside(r1,col)&&b[r1*8+col]==='.'){
    add(r1*8+col);const r2=r+2*forward;
    if(r===(c==='w'?6:1)&&b[r2*8+col]==='.')add(r2*8+col,'double');
   }
   for(const dc of [-1,1])if(inside(r1,col+dc)){
    const t=r1*8+col+dc;
    if(side(b[t])===other(c))add(t);
    else if(t===s.ep&&b[t]==='.'&&b[r*8+col+dc]===(c==='w'?'p':'P'))add(t,'ep');
   }
  }else{
   const dirs=p==='q'?[...steps.b,...steps.r]:steps[p];
   for(const [dr,dc] of dirs){
    for(let rr=r+dr,cc=col+dc;inside(rr,cc);rr+=dr,cc+=dc){
     const t=rr*8+cc;if(side(b[t])===c)break;
     add(t);if(b[t]!=='.'||p==='k'||p==='n')break;
    }
   }
   if(p==='k'&&f===(c==='w'?60:4)){
    const rook=c==='w'?'R':'r',kingBit=c==='w'?1:4,queenBit=c==='w'?2:8;
    // In this variant checks don't constrain movement, including castling.
    if((s.rights&kingBit)&&b[f+3]===rook&&b[f+1]==='.'&&b[f+2]==='.')add(f+2,'castle');
    if((s.rights&queenBit)&&b[f-4]===rook&&b[f-1]==='.'&&b[f-2]==='.'&&b[f-3]==='.')add(f-2,'castle');
   }
  }
 }
 return out;
}
export function apply(s,m){
 const b=s.board.slice(),p=b[m.from],captured=b[m.to],color=s.turn;
 let rights=s.rights;
 if(p==='K')rights&=~3;if(p==='k')rights&=~12;
 if(p.toLowerCase()==='r')rights&=~(rookRights[m.from]||0);
 if(captured.toLowerCase()==='r')rights&=~(rookRights[m.to]||0);
 b[m.from]='.';b[m.to]=m.promotion?(color==='w'?m.promotion.toUpperCase():m.promotion):p;
 if(m.flag==='ep')b[m.to+(color==='w'?8:-8)]='.';
 if(m.flag==='castle'){
  const rf=m.to>m.from?m.from+3:m.from-4,rt=m.to>m.from?m.from+1:m.from-1;
  b[rt]=b[rf];b[rf]='.';
 }
 return {board:b,turn:other(color),rights,ep:m.flag==='double'?(m.from+m.to)/2:-1,winner:captured.toLowerCase()==='k'?color:null,ply:s.ply+1};
}
export function play(s,m){const found=moves(s).find(x=>uci(x)===uci(m));return found?apply(s,found):null;}
export function pass(s){return !s.winner&&!moves(s).length?{...s,turn:other(s.turn),ep:-1,ply:s.ply+1}:null;}
const values={p:100,n:320,b:330,r:500,q:900,k:0};
const MATE=100000;
function evaluate(s){
 if(s.winner)return s.winner==='b'?MATE:-MATE;
 let score=0;
 for(let i=0;i<64;i++){
  const p=s.board[i];if(p==='.')continue;
  const c=side(p),r=i>>3,col=i%8,kind=p.toLowerCase();
  const center=7-Math.abs(r-3.5)-Math.abs(col-3.5);
  const advancement=c==='b'?r-1:6-r;
  let bonus=kind==='p'?advancement*9+center*4:kind==='k'?-center*7:center*6;
  if(kind==='n'||kind==='b')bonus+=advancement*4;
  score+=(c==='b'?1:-1)*(values[kind]+bonus);
 }
 return score;
}
function order(s,list){
 return list.map(m=>({m,v:(s.board[m.to].toLowerCase()==='k'?MATE:values[s.board[m.to].toLowerCase()]||0)*10+(m.promotion?values[m.promotion]:0)-(values[s.board[m.from].toLowerCase()]||0)})).sort((a,b)=>b.v-a.v).map(x=>x.m);
}
function search(s,depth,alpha,beta){
 if(s.winner)return evaluate(s)+(s.winner==='b'?depth:-depth);
 const all=moves(s);
 // At the horizon, notice immediately capturable kings instead of ignoring them.
 if(all.some(m=>s.board[m.to].toLowerCase()==='k'))return s.turn==='b'?MATE+depth:-MATE-depth;
 if(depth===0)return evaluate(s);
 if(!all.length)return search({...s,turn:other(s.turn),ep:-1},depth-1,alpha,beta);
 if(s.turn==='b'){
  let best=-Infinity;
  for(const m of order(s,all)){best=Math.max(best,search(apply(s,m),depth-1,alpha,beta));alpha=Math.max(alpha,best);if(alpha>=beta)break;}
  return best;
 }else{
  let best=Infinity;
  for(const m of order(s,all)){best=Math.min(best,search(apply(s,m),depth-1,alpha,beta));beta=Math.min(beta,best);if(alpha>=beta)break;}
  return best;
 }
}
const weird=(s,m)=>{
 const p=s.board[m.from].toLowerCase(),file=m.to%8;
 return (p==='p'&&[0,7].includes(file)?8:0)+(p==='n'&&[0,7].includes(file)?7:0)+(p==='k'?5:0)+(p==='q'&&s.ply<12?4:0);
};
export function chooseAlienMove(s,random=Math.random){
 if(s.turn!=='b'||s.winner)return null;
 const candidates=moves(s).map(m=>({move:m,score:search(apply(s,m),2,-Infinity,Infinity)}));
 if(!candidates.length)return null;
 const best=Math.max(...candidates.map(x=>x.score));
 // Same numeric band as the main game's heuristic, but variant-specific scores.
 // Never deliberately choose a move losing >=120 units or changing a won/safe
 // position to a forced king loss in the search horizon.
 const safe=candidates.filter(x=>best-x.score<120&&(best<=-MATE+10||x.score>-MATE+10));
 const inaccurate=safe.filter(x=>best-x.score>=60&&Math.abs(best)<MATE-10&&Math.abs(x.score)<MATE-10);
 const pool=inaccurate.length?inaccurate:safe.filter(x=>x.score===best);
 const final=pool.length?pool:candidates.filter(x=>x.score===best);
 const preferred=final.filter(x=>weird(s,x.move)===Math.max(...final.map(y=>weird(s,y.move))));
 const chosen=preferred[Math.min(preferred.length-1,Math.floor(Math.max(0,random())*preferred.length))];
 return {...chosen,loss:best-chosen.score,grade:inaccurate.length?'inaccuracy':'best',best};
}
export function eventState(date=new Date()){
 const year=new Intl.DateTimeFormat('en',{timeZone:'Asia/Seoul',year:'numeric'}).format(date);
 return year==='2027'?'active':Number(year)<2027?'preview':'closed';
}
