export const ORDER=['about','work','honors','skills','contact'];
export function validProgress(value){
 if(!Array.isArray(value))return [];
 const clean=[...new Set(value.filter(id=>ORDER.includes(id)))];
 return clean.filter(id=>id!=='contact'||ORDER.slice(0,4).every(key=>clean.includes(key)));
}
export function terminalReady(found){const clean=validProgress(found);return ORDER.slice(0,4).every(id=>clean.includes(id))}
export function resumeReady(found){const clean=validProgress(found);return ORDER.every(id=>clean.includes(id))}
// The computer is always inspectable; only its password form requires the four records.
export function canInvestigate(id,found){return ORDER.includes(id)}
export function collectClue(id,found){const clean=validProgress(found);if(!ORDER.includes(id)||clean.includes(id)||(id==='contact'&&!terminalReady(clean)))return clean;return [...clean,id]}
export function papersCleared(offsets){return offsets.length===2&&offsets.every(p=>Math.hypot(p.x,p.y)>=115)}
export function timelineCorrect(order){return order.length===4&&order.every((v,i)=>v===i)}
export function connectionCorrect(left,right){return left===right&&Number.isInteger(left)&&left>=0&&left<3}

export function terminalPasswordCorrect(value){return typeof value==='string'&&value==='2708'}
