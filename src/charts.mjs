import {brief} from './model.mjs'
import {svg,smallFish,worm,pulseMini,esc} from './ui.mjs'

const fmt=v=>String(v).replace('-','−')
const value=(a,i=0)=>a.E.estimates[i].value
const paired=['R2.richness','R2.pooled','L1.pooled','L1.intensity','L1.prevalence','L1.abundance']
const barMax={'R2.richness':25,'R2.pooled':25,'L1.pooled':7,'L1.prevalence':.6,'L1.intensity':85,'L1.abundance':10}
const names={'R2.richness':'Mean species per fish','R2.pooled':'Species per sample','L1.prevalence':'Prevalence','L1.intensity':'Per infected fish','L1.abundance':'Per examined fish','S1.richness':'Original only','S2.richness':'All origins','S3.original':'Original only','S3.all':'All origins','S4.richness':'Local community'}
const label=a=>names[a.id]||brief[a.id]
export const keyFor=a=>`<span class="key"><i>${a.reference==='local_natives'?'Introduced fish':'Introduced range'}</i><i>${a.reference==='local_natives'?'Local natives':'Native range'}</i></span>`
const note=s=>`<span class="plot-note">${s}</span>`
const repeats=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('')

function bars(a,compact=false){
  const max=compact?Math.max(...a.E.estimates.slice(0,2).map(e=>e.value)):barMax[a.id]
  return `<span class="bars">${[0,1].map(i=>`<span style="--width:${100*value(a,i)/max}%"><b>${value(a,i)}</b></span>`).join('')}</span>`
}
function scale(a){
  const [min,max,ticks]=a.id==='S4.richness'?[-3,4,[-3,-2,-1,0,1,2,3,4]]:[-1,1.5,[-1,-.5,0,.5,1,1.5]]
  return {x:n=>100*(n-min)/(max-min),ticks}
}
function interval(a,mini=false,first=true,last=true) {
  const {x,ticks}=scale(a)
  const {value:v,ci95:[lo,hi]}=a.E.estimates[0]
  return `<span class="interval ${first?'first':''} ${last?'last':''}">
    ${ticks.map(t=>`<span class="tick ${t===1?'ref':''}" style="left:${x(t)}%">${mini?'':`${last?`<small>${fmt(t)}</small>`:''}${first&&t===1?'<b>Reference</b>':''}`}</span>`).join('')}
    <span class="whisker" style="left:${x(lo)}%;width:${x(hi)-x(lo)}%"></span><i style="left:${x(v)}%"></i></span>`
}
function counts(a){
  if(a.id==='R3.abundance')return `<span class="squares">${repeats(value(a,1),i=>`<i class="${i<value(a)?'marked':''}"></i>`)}</span>`
  if(a.id==='R1.origin')return `<span class="bubbles">${repeats(value(a,1),i=>`<i class="${i<value(a)?'marked':''}"></i>`)}</span>`
  return `<span class="exchange">${svg(60,40,smallFish(31,20))}<span>${repeats(value(a),()=>worm(true,false))}</span>${svg(60,40,smallFish(31,20,1,true,1.3))}</span>`
}
// A single viewBox keeps both hosts and the seven shared taxa legible at card sizes.
function sharedTaxa(a){
  const n=value(a),top=Math.ceil(n/2)
  const marks=repeats(n,i=>{
    const col=i%top, x=72+15*(col-((i<top?top:n-top)-1)/2)
    return `<path transform="translate(${x} ${i<top?16:32})" d="M-3.5 3C-8 -4 -3 -6 0 -1S6 5 4 -3" stroke="var(--rust)" stroke-width="2.3"/>`
  })
  return svg(144,48,smallFish(21,24,.8)+marks+smallFish(125,24,.8,true,1.35),'shared-taxa')
}
export function mini(a){
  let v
  if(paired.includes(a.id))v=bars(a,true)
  else if(a.E.estimates?.[0]?.statistic==='slope')v=interval(a,true)
  else if(a.indicator==='performance')v=pulseMini
  else if(a.questionId==='S3')v=worm(false,false)+(a.scope.origin==='any'?worm(true,false):'')
  else if(a.id==='S5.exchange')v=sharedTaxa(a)
  else if(['R1','R3'].includes(a.questionId))v=counts(a)
  else if(a.questionId==='L3')v=svg(72,40,smallFish(18,18,.65)+smallFish(55,18,.65,true,a.id.endsWith('raphiodon')?.78:1.55))
  else v=a.O.measure==='abundance'?worm(false,false):'<span class="kinds">● ▲ ■</span>'
  return `<span class="mini${a.id==='S5.exchange'?' shared-mini':''}" aria-hidden="true">${v}</span>`
}
export function plot(a,{first=true,last=true,solo=false}={}){
  const t=a.id, e=a.E.estimates?.[0]
  if(e?.statistic==='slope'){
    return `<span class="measure-row regression ${first?'first':''} ${last?'last':''}"><span>${label(a)}<code>${fmt(e.value)} [${e.ci95.map(fmt).join(', ')}]</code></span>${interval(a,false,first,last)}</span>`
  }
  if(paired.includes(t)&&t!=='L1.pooled')return `<span class="measure-row"><span>${label(a)}</span>${bars(a)}</span>`
  if(t==='R3.abundance')return counts(a)+note('One mark per organ–site combination, grouped by result. Outlined marks show the other comparisons.')
  if(t==='R1.origin')return counts(a)+note('The filled circle identifies the species of African origin.')
  if(t==='S5.exchange')return counts(a)+note('Shared records alone cannot identify transmission direction.')
  if(a.questionId==='L3'){
    const [taxon,host]=t.endsWith('eye_fluke')?['Eye fluke','H. malabaricus']:['Nematode',t.endsWith('hoplias')?'H. malabaricus':'R. vulpinus']
    return `<span class="predator tabrow"><b>${taxon}</b><i>${host}</i><code>${solo?'p = ':''}${a.E.estimates.at(-1).value}</code><strong>Unresolved</strong></span>`
  }
  if(a.questionId==='L2'){
    const arrow='<b class="fall" aria-label="Negative association reported">↘</b>'
    return `<span class="condition tabrow"><b>${brief[t].split(' and')[0]}</b>${arrow}${t==='L2.nematode'?arrow:'<b aria-label="Not reported as negative">○</b>'}<strong class="warn" aria-label="Difference unverified">?</strong></span>`
  }
  if(t==='R4.condition')return `<span class="two-tests">${['Introduced tilapia','Native cichlid'].map((l,i)=>`<span>${svg(76,38,smallFish(40,20,1.3,i,i?1.26:1))}${l}<code>p = ${value(a,i)}</code></span>`).join('')}</span>`
  if(t==='L4.condition')return `<span class="models">${['Host species','Nematode abundance','Host × abundance'].map((v,i)=>`<span>${v}<span class="${i===2?'warn':''}">${i===2?'No explicit interaction reported':'Not retained'}</span></span>`).join('')}</span>`
  const result={
    'S3.original':'Fewer in the introduced range · p < 0.01',
    'S3.all':'Difference unresolved',
    'L1.richness':'No significant predictors identified',
    'L1.pooled':'7 taxa in each basin · 5 shared',
    'L1.nematode':'Higher in the native basin · p < 0.001'
  }[t]
  return `<span class="measure-row summary"><span>${label(a)}</span><span>${esc(result||a.E.observation)}</span></span>`
}
export function columnLabels(a) {
  if(a.questionId==='L3')return '<div class="predator tabrow cols"><span>Parasite</span><span>Native host</span><span>Reported p</span><span>Overall burden</span></div>'
  if(a.questionId==='L2')return '<div class="condition tabrow cols"><span>Parasite</span><span>Native range</span><span>Introduced range</span><span>Difference</span></div>'
  return ''
}
export const conditionLegend='↘ Negative association reported    ○ Not reported as negative    ? Difference unverified'
export function uncertainty(a){
  const estimates=a.E.estimates
  if(!estimates?.every(e=>e.ci95)||estimates.length!==2)return ''
  return `<div class="intervals"><div class="eyebrow">Group estimates and 95% confidence intervals</div>
    ${estimates.map(e=>`<span>${e.group==='native'?'Native':'Introduced'} range <code>${e.value} [${e.ci95.join(', ')}]</code></span>`).join('')}
    <small>These intervals describe each group separately.</small></div>`
}
export function soloPlot(a) {
  const ci=a.E.estimates?.[0]?.statistic==='slope'
  return `<div class="solo"><h3>${brief[a.id]}</h3>
   ${paired.includes(a.id)&&a.id!=='L1.pooled'?keyFor(a):ci?'<small>Regression slope and 95% CI</small>':''}
   ${columnLabels(a)}${plot(a,{solo:true})}${uncertainty(a)}
   ${a.questionId==='L2'?note(conditionLegend):''}
   </div>`
}
