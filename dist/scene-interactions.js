export const PORTRAIT_FRAME='ST_Deco_Frame05.mo';
// Match the source glTF names: Three.js strips punctuation from runtime node.name.
// The portrait and the two honor frames must remain separate exploration targets.
export function identifyStudyObject(sourceName,records){
 if(sourceName===PORTRAIT_FRAME)return 'portrait';
 const item=records.find(d=>d.id==='honors'?d.match.includes(sourceName):d.match.some(part=>sourceName.includes(part)));
 return item?.id??null;
}
