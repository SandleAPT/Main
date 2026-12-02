// Fictional JIHO CHESS LAB bot roster. Elo values are intended difficulty
// labels, not measured FIDE ratings. Special premium bot has a fictional 3995 target rating.
export const CHESS_BOTS=Object.freeze([
 Object.freeze({id:'green-core',name:'그린 코어',title:'Green Core',elo:250,icon:'🟢'}),
 Object.freeze({id:'students',name:'스튜댄츠',title:'Students',elo:400,icon:'🎒'}),
 Object.freeze({id:'stocking',name:'스타킹',title:'Stocking',elo:900,icon:'⭐'}),
 Object.freeze({id:'gorsal',name:'고르살',title:'Gorsal',elo:1350,icon:'⚔️'}),
 Object.freeze({id:'teacher-flik',name:'티처. 플리크',title:'Teacher Flik',elo:1700,icon:'📚'}),
 Object.freeze({id:'fm-grayer',name:'FM. 그레이머',title:'FM Gramer',elo:2050,icon:'🎖️'}),
 Object.freeze({id:'gm-smoi',name:'GM. 스모이',title:'GM Smoi',elo:2500,icon:'👑'}),
 Object.freeze({id:'ai-robot-marokiro',name:'AI ROBOT. 매로키로',title:'AI ROBOT Marokiro',elo:3000,icon:'🤖'}),
 Object.freeze({id:'brilliant-iromeris-jerry',name:'Brilliant-이로메리스 제리',title:'Brilliant Iromeris Jerry',elo:3995,premium:true,icon:'💎'})
]);
export function findChessBot(id){return CHESS_BOTS.find(bot=>bot.id===id)||null;}
export function botLabel(bot){return bot?bot.icon+' '+bot.name+' · '+(bot.premium?bot.elo+' Elo · Premium':bot.elo+' Elo'):'';}
