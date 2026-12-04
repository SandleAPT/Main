// Original built-in chess avatar artwork. No uploads or remote image services.
const designs=[
 ['king','♚','#1c2548','#d6ad55'],['queen','♛','#432451','#e6a9ff'],['knight','♞','#133e4c','#7ee8df'],
 ['rook','♜','#293d69','#94c9ff'],['bishop','♝','#3c203d','#ff9ab8'],['pawn','♟','#263f31','#a2e8a4'],
 ['diamond','◆','#123f68','#b6f4ff'],['crown','♔','#512c15','#ffd879'],['star','★','#382451','#ffe593'],['glitch','♞','#17192f','#e893ff']
];
const shopDesigns=[
 ['ruby','♛','#612b39','#ffc1c8'],['ocean','♞','#135567','#95e6ff'],['forest','♜','#285b43','#c4ffaf'],['sun','♚','#744222','#ffdf91'],['moon','♝','#363461','#d6d7ff'],['snow','♟','#3a5b72','#e8faff'],['comet','✦','#562f61','#ffd1ff']
];
export const uploadLimitForTier=tier=>[0,15,15,15,20][tier]??0;
export const defaultAvatarCount=tier=>[0,3,5,5,10][tier]??0;
export const availableAvatarIds=(tier,ownsPack=false)=>[
 ...(tier===4?Array.from({length:10},(_,i)=>'admin:'+(i+1)):designs.slice(0,defaultAvatarCount(tier)).map(d=>'default:'+d[0])),
 ...(ownsPack||tier===4?shopDesigns.map(d=>'pack:'+d[0]):[])
];
export function avatarArt(id){
 const [group,key]=String(id||'').split(':');
 if(group==='admin'&&/^(?:[1-9]|10)$/.test(key))return './avatars/admin-'+key+'.webp?v=20261204-1';
 const d=(group==='default'?designs:group==='pack'?shopDesigns:[]).find(x=>x[0]===key);
 if(!d)return '';
 const [,glyph,bg,fg]=d;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="'+bg+'"/><circle cx="64" cy="64" r="55" fill="none" stroke="'+fg+'" stroke-width="3" opacity=".8"/><circle cx="64" cy="64" r="47" fill="none" stroke="'+fg+'" stroke-width="1" opacity=".35"/><path d="M64 9l4 6-4 6-4-6zM64 107l4 6-4 6-4-6zM9 64l6-4 6 4-6 4zM107 64l6-4 6 4-6 4z" fill="'+fg+'"/><text x="64" y="67" text-anchor="middle" dominant-baseline="central" font-family="DejaVu Sans,Segoe UI Symbol,serif" font-size="66" fill="'+fg+'">'+glyph+'</text></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
export function resolveAvatar(user,tier,ownsPack=false){
 const ids=availableAvatarIds(tier,ownsPack);
 if(ids.includes(user?.avatarPreset))return avatarArt(user.avatarPreset);
 // Preserve the old built-in selection for administrators when migrating to image artwork.
 if(tier===4&&typeof user?.avatarPreset==='string'&&user.avatarPreset.startsWith('default:')){const i=designs.findIndex(d=>'default:'+d[0]===user.avatarPreset);if(i>=0)return avatarArt('admin:'+(i+1));}
 if(typeof user?.avatar==='string'&&user.avatar.startsWith('data:image/png;base64,'))return user.avatar;
 return avatarArt(ids[0]);
}
export function uploadedAvatars(user){
 return Array.isArray(user?.avatarLibrary)?user.avatarLibrary.filter(x=>typeof x==='string'&&x.startsWith('data:image/png;base64,')):typeof user?.avatar==='string'&&user.avatar.startsWith('data:image/png;base64,')?[user.avatar]:[];
}
export function canAppendAvatar(user,tier,data){
 const list=uploadedAvatars(user);
 return uploadLimitForTier(tier)>0&&(list.includes(data)||list.length<uploadLimitForTier(tier));
}
