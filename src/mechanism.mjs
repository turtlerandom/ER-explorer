import {branches,hRef,predictions,at,groups} from './model.mjs'
import {btn,term,ext,svg,fish,pair,worm,dots,pulse} from './ui.mjs'
import {study} from './results.mjs'

const paths = (id,d,c)=>`<path id="${id}" stroke="${c}" stroke-width="2" marker-end="url(#${id}-tip)" stroke-dasharray="5 6" d="${d}"/><defs><marker id="${id}-tip" markerWidth="10" markerHeight="10" orient="auto" refX="8" refY="5"><path d="M3 2L8 5L3 8" stroke="${c}" stroke-width="1.1"/></marker></defs>`
function connections(active) {
  const splits=branches.map((code,i)=>{
    const x=i<2?586:980, dx=i%2?94:-94
    return `<path d="M${x} 164v40c0 29 ${dx} 6 ${dx} 51" stroke="${active===code?'var(--sea)':'#a0bcb6'}" stroke-width="${active===code?3:1.6}"/>`
  })
  const chosen=branches.indexOf(active)
  if(chosen>=0)splits.push(splits.splice(chosen,1)[0])
  return svg(1360,424,
    paths('depart','M148 119C193 119 191 55 259 55','var(--sea)')+
    paths('loss','M333 55C457 55 438 105 535 105','var(--sea)')+
    paths('meet','M148 119C193 119 191 183 259 183','var(--rust)')+
    paths('gain','M333 183C457 183 438 133 535 133','var(--rust)')+
    paths('impact','M639 119H928','var(--gray)')+paths('spread','M1032 119H1219','var(--gray)')+
    splits.join('')+[586,980].map((x,i)=>`<circle cx="${x}" cy="204" r="4" fill="${chosen>=0&&Math.floor(chosen/2)===i?'var(--sea)':'#a0bcb6'}"/>`).join(''),'paths')
}
function map(branch) {
  const choose=(target,body,cls)=>btn('branch:'+target,body,'map-item '+cls+(branch===target?' active':''),`aria-pressed="${branch===target}"`)
  const outcome=(isPerformance)=>{
    const codes=branches.slice(isPerformance?2:0,isPerformance?4:2)
    const name=isPerformance?'Performance':'Infestation'
    return `<div class="outcome ${isPerformance?'performance':'parasites'} ${codes.includes(branch)?'chosen':''}">
      ${btn('branch:'+codes[branches.indexOf(branch)%2===1?1:0],
       `<b>${name}</b><span>${isPerformance?'Host condition and infection':'Parasites carried by fish'}</span><span class="orb">${isPerformance?pulse:dots}</span>`,'indicator')}
      <div class="leaves">${codes.map((code,j)=>choose(code,`<i aria-hidden="true">${branch===code?'✓':''}</i>${pair(!!j)}
        <b>${j?'Local natives':'Same species'}</b><span>${j?'in the same range':'across ranges'}</span><strong>${code}</strong>`,'leaf')).join('')}</div>
    </div>`
  }
  return `<div class="map-surface"><section class="map wrap" aria-label="Explore the mechanism and select a comparison">
    ${connections(branch)}
    <div class="intro map-item">${fish}<b>Introduction</b><span>New range</span></div>
    ${choose('original',`<span class="orb">${worm()}</span><b>Loss of original parasites</b>`,'process loss')}
    ${choose('acquisition',`<span class="orb">${worm(true)}</span><b>Acquisition of local parasites</b>`,'process gain')}
    <span class="may minus">may reduce</span><span class="may plus">may increase</span>
    ${outcome(false)}${outcome(true)}
    ${choose('success','<span class="orb">?</span><b>Invasion success</b><span>Untested here</span>','success')}
    <aside class="enemy-note"><div class="eyebrow">Enemy type</div>
      <p>None of the six expert records separates specialists from generalists.</p>
      ${btn('note','What does this mean?','term','aria-expanded="false" aria-controls="note"')}
      <div class="note-box" id="note" hidden>
      <div class="between"><b>Enemy type</b>${btn('note','Close')}</div>
      <p>Specialists use a narrow range of hosts. Generalists use a wider range. Sheath et al. also examined specialists separately.</p>
      ${btn('locate:S3.original','See specialist results →')}</div></aside>
    </section></div>`
}
export function introduction(branch) {
  return `<section class="wrap hero"><div><h1>Explore the enemy release hypothesis</h1>
   <p>The enemy release hypothesis proposes that a species may establish and spread more easily in a new range if it escapes the natural enemies that limit its population in its native range.</p>
   <div class="cite">${ext(hRef,'Adapted from Heger & Jeschke (2014)')}</div></div>
   <div class="legend"><span>Proposed mechanism</span><span>Sub-hypothesis</span></div>
   </section>${map(branch)}<section class="wrap" id="results"></section>`
}
export function results(branch,expanded) {
  const [title,desc]=predictions[branch], papers=groups(at(branch),'study')
  const count=papers.length
  return `<div class="prediction">
    <div class="between"><h2>${branches.includes(branch)?term(branch.startsWith('P')?'P HA / P AN':'HAI / ANI',branch):''}${title}</h2>
    <strong>${count?count+' '+(count===1?'study':'studies'):'Untested link'}</strong></div>
    <div class="between"><p>${desc}</p>${at(branch).some(a=>a.expert)?term('Supported / Questioned / Undecided','How to read the labels'):''}</div></div>
    ${count?papers.map(([id,list])=>study(id,list,expanded)).join(''):
      `<section class="gap"><div><h2>The final causal link remains untested.</h2><p>The three studies describe parasitism or use body condition as a proxy for host performance. None tests whether enemy release caused establishment or spread.</p>
      ${btn('branch:ANI','Explore infestation →','primary')}</div><div class="gap-flow">${dots}⟶${pulse}⟶<b>?</b></div></section>`}`
}
