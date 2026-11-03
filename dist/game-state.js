export const ORDER=['about','work','honors','skills','contact'];
export function validProgress(value){if(!Array.isArray(value))return [];let result=[];for(const id of ORDER){if(!value.includes(id))break;result.push(id)}return result}
export function canInvestigate(id,found){const index=ORDER.indexOf(id);return index>=0&&index<=validProgress(found).length}
export function collectClue(id,found){const clean=validProgress(found);if(clean.includes(id))return clean;if(ORDER[clean.length]!==id)return clean;return [...clean,id]}
export function papersCleared(offsets){return offsets.length===2&&offsets.every(p=>Math.hypot(p.x,p.y)>=115)}
export function timelineCorrect(order){return order.length===4&&order.every((v,i)=>v===i)}
export function connectionCorrect(left,right){return left===right&&Number.isInteger(left)&&left>=0&&left<3}

export function terminalPasswordCorrect(value){return typeof value==='string'&&value==='2608'}
