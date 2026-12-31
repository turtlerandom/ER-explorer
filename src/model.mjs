import {indexEvidence, evidenceAt, compare} from '../data/rules.mjs'

import {studyText,analysisText} from '../data/readings.mjs'

// Only the view model receives the reviewed wording. Keep the extraction, estimates,
// expert linkage and assessment classifications available for audit and comparison.
function applyReview(row){
  const study=studyText[row.questionId], analysis=analysisText[row.id]
  row.H={...row.H,text:study.text,source:study.source??row.H.source,
    formulation:study.formulation??row.H.formulation}
  row.question=analysis.question??row.question
  row.region=study.region??row.region
  if(['L1','L2'].includes(row.questionId))row.design='Observational field survey across two reservoirs'
  if(row.questionId==='L2')row.methodLabel='Condition model across basins'
  if(row.questionId==='L4')row.methodLabel='Condition model across host species'
  row.C={...row.C,detail:analysis.context??study.context??row.C.detail,
    source:study.contextSource??row.C.source}
  row.O={...row.O,detail:analysis.method??row.O.detail}
  row.E={...row.E,observation:analysis.observation,source:analysis.evidenceSource??row.E.source}
  row.authors=analysis.authors??row.authors
}
export let data, index, rows, glossary, terms
export function init(model, dictionary) {
  data = model
  index = indexEvidence(data)
  rows = [...index.values()]
  // Use study-specific display terms without changing the coded measures or source records.
  for(const row of rows){
    applyReview(row)
    const {indicator,measure}=row.navigation
    if(indicator)indicator.label=indicator.value==='infestation'?'Infestation':'Performance'
    if(row.id==='R4.condition')measure.label='Residual body condition'
    if(row.id==='L1.abundance')measure.label='Mean abundance'
    if(row.id==='L1.pooled'||row.id==='L1.richness')measure.label='Endoparasite taxon richness'
  }
  glossary = dictionary
  terms = Object.fromEntries(Object.values(dictionary).flat())
}
export const branches = ['HAI','ANI','P HA','P AN']
export function reading(a,besideChart=false){
  const entry=analysisText[a.id]
  return {
    observation:besideChart && entry.chart ? entry.chart : entry.observation,
    reason:entry.reason,
    limitations:entry.limitations??a.E.assessment.limitations
  }
}
export const predictions = {
  HAI: ['Infestation across ranges','This sub-hypothesis of enemy release predicts that fish carry fewer parasite species or individuals in their introduced range than fish of the same species in their native range.'],
  ANI: ['Infestation relative to local fish','This sub-hypothesis of enemy release predicts that introduced fish carry fewer parasites than native fish living alongside them.'],
  'P HA': ['Performance across ranges','This sub-hypothesis of enemy release predicts a weaker link between infection and poor body condition in the introduced range than in the native range of the same fish species.'],
  'P AN': ['Performance relative to local fish','This sub-hypothesis of enemy release predicts a weaker link between infection and poor body condition in introduced fish than in local native fish.'],
  original: ['Loss of original parasites','Which parasite species recorded in the native range are still present after the fish are introduced elsewhere? A comparison across ranges and a survey of origins give different kinds of evidence.'],
  acquisition: ['Acquisition of local parasites','Introduced fish may acquire parasites in their new range even if some original parasites have been left behind.'],
  success: ['Invasion success','Does escaping natural enemies help a species establish or spread in its new range?']
}
export const titles = {
  S:'Parasites of non-native freshwater fishes introduced into England and Wales suggest enemy release and parasite acquisition',
  R:'Higher parasite richness, abundance and impact in native versus introduced cichlid fishes',
  L:'Parasites of the fish Cichla piquiti (Cichlidae) in native and invaded Brazilian basins: release not from the enemy, but from its effects'
}
export const hRef='https://doi.org/10.1111/j.1600-0706.2013.01263.x'
export const network='https://v2020.hi-knowledge.org/invasion-biology/'
export const brief = {
  'R1.origin':'Parasite origins', 'R2.richness':'Richness per fish','R2.pooled':'Pooled richness','R3.abundance':'Parasite abundance','R4.condition':'Residual body condition',
  'S1.richness':'Original parasite richness','S2.richness':'All-origin richness','S3.original':'Original specialists','S3.all':'Specialists of all origins','S4.richness':'Local community richness','S5.exchange':'Shared generalists',
  'L1.richness':'Richness per fish','L1.pooled':'Pooled taxa','L1.nematode':'Nematode abundance','L1.intensity':'Tapeworm intensity','L1.prevalence':'Tapeworm prevalence','L1.abundance':'Mean tapeworm abundance',
  'L2.tapeworm':'Tapeworms and condition','L2.nematode':'Nematodes and condition','L2.eye_fluke':'Eye flukes and condition',
  'L3.hoplias':'Nematodes vs Hoplias','L3.raphiodon':'Nematodes vs Raphiodon','L3.eye_fluke':'Eye flukes vs Hoplias','L4.condition':'Relative body condition'
}
export function at(branch) {
  const found=branches.includes(branch) ? rows.filter(r=>r.code===branch) : evidenceAt(index,branch).rows
  // Show the all-origin fit beside the original-only fit as a contextual contrast.
  if(branch==='original') found.splice(found.findIndex(a=>a.id==='S1.richness')+1,0,index.get('S2.richness'))
  const order=branch==='HAI'||branch==='original'?'SLR':'RLS'
  return found.sort((a,b)=>order.indexOf(a.study)-order.indexOf(b.study))
}
export const home=a=>a.code||a.target
export const groups=(arr,key)=>Object.entries(Object.groupBy(arr,r=>r[key]))
// Retain the coded families, then distinguish finer operational details in the papers.
export function diff(a,b){
  const result=compare(index,a.id,b.id)
  function add(axis,field,from,to){
    result.differences[axis].push(field)
    result.changes.push({axis,field,from,to})
  }
  if(a.O.measure==='species_richness' && b.O.measure==='species_richness' &&
      a.navigation.measure.label!==b.navigation.measure.label)
    add('measurement','resolution',a.navigation.measure.label,b.navigation.measure.label)
  if(a.O.method===b.O.method && a.methodLabel!==b.methodLabel)
    add('analysis','method',a.methodLabel,b.methodLabel)
  return result
}
export const firstPage={R:1525,L:279,S:2235}
export function pageNumbers(text) {
  const pages=new Set()
  for (const [,section] of text.matchAll(/pp?\.\s*(\d+(?:[–-]\d+)?(?:,\s*\d{3,4})*)/g)) {
    for(const range of section.split(',')){
      const [start,end=start]=range.split(/[–-]/).map(Number)
      for(let i=start;i<=end;i++)pages.add(i)
    }
  }
  return [...pages]
}
export const primaryPage=a=>({
  R1:1527,R2:1526,R3:1528,R4:1529,S1:2240,S2:2240,S3:2239,S4:2240,S5:2240,L2:282,L3:285,L4:282
}[a.questionId] || (['L1.richness','L1.nematode'].includes(a.id)?284:283))
export function sources(a) {
  const more=[...a.C.samples,...a.E.estimates||[]]
  return [
    ['Hypothesis',a.H.source],['Operationalization',a.O.source],['Context',a.C.source],
    ['Evidence',a.E.source],['Authors’ interpretation',a.authors.source],
    ...more.filter(s=>s.source).map(s=>[s.description?'Sample':'Estimate',s.source]),
    ...(a.questionId==='S4'?[['Figure','p. 2242, Fig. 2 (use the reported estimate in the text)']]:[])
  ].filter((r,i,all)=>i<5 || all.findIndex(v=>v[1]===r[1])===i).map(([label,source])=>({label,source,pages:pageNumbers(source)}))
}
// Editorial starting points illustrate contrasts. Every other pairing is also available.
const examples = {
  'R2.richness':['S4.richness','R3.abundance','R2.pooled'],
  'R2.pooled':['R2.richness','L1.pooled','S4.richness'],
  'R3.abundance':['R2.richness','L3.hoplias','S4.richness'],
  'S4.richness':['R2.richness','S2.richness','R3.abundance'],
  'S1.richness':['S2.richness','S3.original','R1.origin'],
  'S2.richness':['S1.richness','S3.all','L1.richness'],
  'S3.original':['S3.all','S1.richness','S4.richness'],
  'S3.all':['S3.original','S2.richness','S4.richness'],
  'S5.exchange':['S1.richness','R1.origin','S2.richness'],
  'R1.origin':['S1.richness','S5.exchange','S2.richness'],
  'R4.condition':['L4.condition','R2.richness','L2.tapeworm'],
  'L1.richness':['L1.pooled','S2.richness','R2.richness'],
  'L1.pooled':['L1.richness','R2.pooled','S2.richness'],
  'L1.nematode':['L1.abundance','L2.nematode','L3.hoplias'],
  'L1.prevalence':['L1.intensity','L1.abundance','L1.richness'],
  'L1.intensity':['L1.prevalence','L1.abundance','L1.richness'],
  'L1.abundance':['L1.prevalence','L1.intensity','L2.tapeworm'],
  'L2.tapeworm':['L2.nematode','L1.abundance','R4.condition'],
  'L2.nematode':['L2.tapeworm','L1.nematode','L4.condition'],
  'L2.eye_fluke':['L2.tapeworm','L3.eye_fluke','R4.condition'],
  'L3.hoplias':['L3.raphiodon','L3.eye_fluke','R3.abundance'],
  'L3.raphiodon':['L3.hoplias','L4.condition','R3.abundance'],
  'L3.eye_fluke':['L3.hoplias','R3.abundance','L2.eye_fluke'],
  'L4.condition':['R4.condition','L3.raphiodon','L2.nematode']
}
export const suggestions=a=>examples[a.id].map(id=>index.get(id))
export const fieldNames={target:'Prediction',reference:'Reference group',comparator:'Comparator',indicator:'Outcome',origin:'Parasite origin',specificity:'Host specificity',taxon:'Parasite group',expected:'Expected direction',measure:'Measurement',resolution:'Taxonomic resolution',unit:'Unit or denominator',method:'Method',selection:'Data selection',region:'Region',design:'Study design',coverage:'Survey coverage',samples:'Samples',nativeComparator:'Native host'}
export function focus(a,b){
  const {changes}=diff(a,b)
  const priorities=!a.code||!b.code?['target','reference','measure']:['indicator','reference','comparator','origin','specificity','taxon','target','measure','unit','resolution','nativeComparator','method','region','samples']
  for(const key of priorities){
    const c=changes.find(v=>v.field===key)
    if(c) return c
  }
  return changes[0]
}
