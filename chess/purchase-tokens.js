// Local purchase-token wallet for JIHO CHESS LAB.
// One achievement gives exactly one token. One token unlocks exactly one item.
// This is a free in-game mock shop, not an actual payment system.
const PREFIX='jiho-chess-purchase-tokens-v1:';
export const TOKEN_PRODUCTS=['stockfish','premium','scenario'];
const blank=()=>({earned:[],spent:[],entitlements:[]});
function read(userId){
 if(!userId)return blank();
 try{
  const raw=JSON.parse(localStorage.getItem(PREFIX+userId)||'null');
  if(!raw||typeof raw!=='object')return blank();
  return {
   earned:Array.isArray(raw.earned)?raw.earned.filter(x=>typeof x==='string'):[],
   spent:Array.isArray(raw.spent)?raw.spent.filter(x=>typeof x==='string'):[],
   entitlements:Array.isArray(raw.entitlements)?raw.entitlements.filter(x=>TOKEN_PRODUCTS.includes(x)):[]
  };
 }catch{return blank();}
}
function write(userId,data){
 if(!userId)return false;
 try{localStorage.setItem(PREFIX+userId,JSON.stringify(data));return true;}catch{return false;}
}
export function tokenWallet(userId){
 const data=read(userId);
 return {earned:data.earned.length,spent:data.spent.length,balance:Math.max(0,data.earned.length-data.spent.length),entitlements:[...data.entitlements]};
}
export function tokenOwns(userId,product){
 return TOKEN_PRODUCTS.includes(product)&&read(userId).entitlements.includes(product);
}
export function grantAchievementToken(userId,achievementId){
 if(!userId||!achievementId)return false;
 const data=read(userId);
 if(data.earned.includes(achievementId))return false;
 data.earned.push(achievementId);
 if(!write(userId,data))return false;
 window.dispatchEvent(new Event('jiho-token-balance-changed'));
 return true;
}
export function syncAchievementTokens(userId,ids){
 let granted=0;
 for(const id of ids)if(grantAchievementToken(userId,id))granted++;
 return granted;
}
export function redeemPurchaseToken(userId,product){
 if(!userId||!TOKEN_PRODUCTS.includes(product))return {ok:false,error:'상품이 올바르지 않아.'};
 const data=read(userId);
 if(data.entitlements.includes(product))return {ok:false,error:'이미 해금한 상품이야.'};
 if(data.earned.length<=data.spent.length)return {ok:false,error:'구매토큰이 부족해. 업적을 달성해 봐!'};
 const achievement=data.earned.find(id=>!data.spent.includes(id));
 if(!achievement)return {ok:false,error:'사용 가능한 구매토큰이 없어.'};
 data.spent.push(achievement);
 data.entitlements.push(product);
 if(!write(userId,data))return {ok:false,error:'이 브라우저에 기록을 저장하지 못했어.'};
 window.dispatchEvent(new Event('jiho-token-balance-changed'));
 return {ok:true,product,balance:data.earned.length-data.spent.length};
}
