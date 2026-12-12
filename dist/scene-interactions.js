export const PORTRAIT_FRAME='ST_Deco_Frame05.mo';
const PORTFOLIO_OBJECTS=new Set(['ST_Acc_Globe01.mo','ST_Acc_PencilJar01.mo','ST_Acc_Pencils.mo']);
// Match the source glTF names: Three.js strips punctuation from runtime node.name.
// The portrait and the two honor frames must remain separate exploration targets.
export function identifyStudyObject(sourceName,records){
 if(sourceName==='ST_Papers_KateFiles01.mo')return 'resume';
 if(sourceName===PORTRAIT_FRAME)return 'portrait';
 if(PORTFOLIO_OBJECTS.has(sourceName))return 'portfolio';
 const item=records.find(d=>d.id==='honors'?d.match.includes(sourceName):d.match.some(part=>sourceName.includes(part)));
 return item?.id??null;
}
