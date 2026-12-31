import {brief,reading} from './model.mjs'
import {btn,term,caret,esc,badge,annotated} from './ui.mjs'
import {uncertainty,plot,keyFor,columnLabels,conditionLegend} from './charts.mjs'

// A study-level reading belongs to a specific comparison, never to the paper globally.
const studies={
  R2:['Panama  /  Two cichlid species','Introduced tilapia carried fewer parasite species per fish. The pooled counts show the same direction.','Table 1, p. 1526  /  Results, p. 1527','Both outcomes use the same fish.'],
  L3:['Paraná basin  /  Two native predators','The authors found fewer eye flukes in introduced fish than in H. malabaricus. The nematode comparisons were inconclusive. Overall infestation remains unresolved.','Results, p. 282  /  Table 2 and Fig. 3b, p. 285'],
  S4:['England and Wales  /  Native communities','The interval spans a wide range of slopes, including the reference value of 1.','Data analyses, p. 2239  /  Results, p. 2240'],
  S1:['England and Wales  /  Seven host species','Only the interval for original parasites falls entirely below 1. The two slopes were not compared directly.','Results, p. 2239  /  Fig. 1a–b, p. 2240'],
  L1:['Brazil  /  Two reservoirs','Each basin had seven analysed taxa. For tapeworms, the percentage of infected fish and counts per infected fish point in opposite directions.','Results, p. 282  /  Table 1, p. 283  /  Fig. 2, p. 284','Tapeworm summaries are descriptive. A between-basin test is needed for each measure.'],
  L2:['Brazil  /  Two reservoirs','Body condition serves as a proxy for performance. A negative association in one basin alone cannot establish that the associations differ.','Results, p. 282  /  Discussion, p. 286'],
  R4:['Panama  /  Two cichlid species','Separate models cannot establish whether the association with condition differs between host species.','Results, p. 1527  /  Table 3, p. 1529'],
  L4:['Paraná basin  /  One native predator','The model retained neither host species nor nematode abundance. The difference in slopes remains unresolved.','Data analyses and Results, p. 282'],
  R1:['Panama  /  Introduced tilapia','One of eleven recorded species was of African origin. There was no matched native-range survey.','Table 2, p. 1527  /  Discussion'],
  S5:['England and Wales  /  Shared parasites','Seven shared parasites were described as local generalists. Acquisition can coexist with loss of original parasites.','Discussion, p. 2240']
}
export const sections=['Hypothesis','Operationalization','Context','Evidence']
export function hoce(a,besideChart=false){
  return [a.question,`${a.navigation.measure.label} · ${a.navigation.unit.label}. ${a.O.detail}`,`${a.region}. ${a.C.detail}`,reading(a,besideChart).observation]
}
export const provenance=(a,i)=>[a.H,a.O,a.C,a.E][i].source
export function detailActions(a,inline=false){
  return `<div class="actions">
    ${btn('source:'+a.id,'Sources','sources-link')}
    ${btn('compare:'+a.id,'Compare','primary')}
    ${inline?btn('expand:'+a.id,caret,'collapse','aria-label="Collapse details" title="Collapse details"'):btn('locate:'+a.id,'View figure ↑')}
  </div>`
}
export function detail(a,inline=true) {
  const intervals=uncertainty(a)
  return `<section class="detail ${inline?'inline':''}" id="detail-${a.study}" aria-label="Study details">
    ${inline?`<div class="detail-head"><div><h3>${brief[a.id]}</h3><small>${a.citation}</small></div>${detailActions(a,true)}</div>`:''}
    <div class="hoce">${hoce(a,inline || Boolean(intervals)).map((text,i)=>`<div><span class="letter">${'HOCE'[i]}</span>
       <div class="between">${term(sections[i]+' · '+'HOCE'[i],sections[i])}</div>
       <p>${annotated(text)}</p>
       ${inline?'':btn('source:'+a.id+':'+i,esc(provenance(a,i))+' ↗','source-link')}
       </div>`).join('')}</div>
    ${intervals}<div class="interpretations"><div><span class="eyebrow">Authors’ interpretation</span><p>${annotated(a.authors.text)}</p>
    ${inline?'':btn('source:'+a.id+':4',esc(a.authors.source)+' ↗','source-link')}</div>
    <div><span class="eyebrow">Our assessment</span><p>${annotated(reading(a).reason)}</p></div></div>
    <details class="limits"><summary>Study design, samples and limitations</summary>
     <p>${esc(a.design)} · ${esc(a.methodLabel)}. ${esc(a.coverage)}</p>
     <ul>${a.C.samples.map(s=>`<li>${esc(s.description)} <small>${esc(s.source)}</small></li>`).join('')}</ul>
     ${a.O.selection?`<p>${esc(a.O.selection)}</p>`:''}
     <ul>${reading(a).limitations.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>
    </details>
  </section>`
}
const headings = {
  R1:'Recorded parasite species by origin', R2:'Parasite richness',
  R3:'Parasite abundance  /  Higher in native fish in 23 of 25 comparisons',
  R4:'Parasite main effect  /  Separate host models',
  S1:'Richness per population  /  Regression slope and 95% CI',
  S3:'Host specialists  /  Richness per population  /  Mann–Whitney U',
  S4:'Richness per population  /  Adjusted slope and 95% CI',
  S5:'Local generalists recorded on both host groups',
  L1:'Endoparasites across basins', worms:'Tapeworms',
  L2:'Reported negative associations with body condition',
  L3:'Abundance on introduced fish compared with native predators',
  L4:'Model of relative body condition'
}
function grouping(a){
  if(['L1.prevalence','L1.intensity','L1.abundance'].includes(a.id))return 'worms'
  return a.questionId==='S2'?'S1':a.questionId
}
function group(key,list,selected){
  const foot={L2:conditionLegend,L4:'Only R. vulpinus had body condition data among local comparators.',S4:'The native community measure accounts for host species count. Five introduced species had local comparators.',worms:'Scales vary by row. Compare the two bars within a row only.',R2:'Same scale, different counting units.'}[key]
  return `<div class="result-group">
    <div class="group-title"><span>${annotated(headings[key])}</span>
    ${['R2','worms'].includes(key)?keyFor(list[0]):''}</div>
    ${columnLabels(list[0])}
    ${list.map((a,i)=>btn('expand:'+a.id,
      `<span class="row-inner">${plot(a,{first:i===0,last:i===list.length-1})}</span><span class="row-action">${a===selected?'<span>Selected</span>':''}${caret}</span>`,
      'result-row',`id="row-${a.id}" aria-expanded="${a===selected}" aria-label="${esc(brief[a.id]+'. '+reading(a).observation+' Study details')}"`)).join('')}
    ${foot?`<div class="hint">${foot}</div>`:''}
  </div>`
}
export function study(id,list,expanded){
  const a=list[0], selected=list.find(v=>v.id===expanded)
  const [where,summary,src,extra]=studies[a.questionId]
  const bins=Object.groupBy(list,grouping)
  return `<article class="study" id="paper-${id}">
    <div class="study-info">
     <div class="between"><h3>${a.citation}</h3>${badge(a)}</div>
     <p class="where">${where}</p>
     <p class="reading">${summary}</p>
     ${btn('source:'+a.id,src+' ↗','source-link')}
     ${extra?`<small>${extra}</small>`:''}</div>
    <div class="study-plots">${Object.entries(bins).map(([k,arr])=>group(k,arr,selected)).join('')}</div>
    ${selected?detail(selected):''}
  </article>`
}
