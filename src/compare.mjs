import {measureOf,branchOf,filters} from './filters.mjs'
import {contrast,meaningNote,measureNote} from './contrast.mjs'
import {brief,reading,rows,diff,fieldNames,focus,suggestions} from './model.mjs'
import {btn,arrow,esc,pair,worm,svg,smallFish,badge} from './ui.mjs'
import {mini,soloPlot} from './charts.mjs'
import {hoce,sections,provenance} from './results.mjs'

const unit=a=>a.navigation.unit.label
const names={meaning:'Hypothesis meaning',measurement:'Measurement',analysis:'Analysis',context:'Context'}
const text=v=>esc(Array.isArray(v)?v.join(' '):v??'Not specified')
const fish=a=>a.indicator===null?svg(100,40,smallFish(50,22,1.4),'pair'):pair(a.comparator)
const visual=a=>`<span class="motif">${a.id==='S5.exchange'?'':fish(a)}${mini(a)}</span>`
const mark=(a)=>`<span class="chart-label">${a.citation} &nbsp; / &nbsp; ${brief[a.id]}</span>`
const same=(a,b)=>a.study===b.study
export function picker(a){
  return `<section class="wrap page-head"><h1>Compare this with…</h1><p>Keep one analysis in view. Choose a second one by what changes.</p></section>
  <div class="tint"><section class="wrap picker">
   <div class="pinned">
    <span class="eyebrow">Selected analysis</span>
    ${btn('choose:left',`<span class="serif">${a.citation}</span><small>${a.region}</small>${visual(a)}
       <strong>${brief[a.id]}</strong><small>${unit(a)}</small><span class="question">${esc(a.question)}</span>`,
       'anchor','aria-haspopup="dialog" aria-label="Change starting analysis, '+esc(a.citation+' '+brief[a.id])+'"')}
   </div>
   <div class="path-strip" aria-hidden="true"><svg viewBox="0 0 100 600" preserveAspectRatio="none">
   <path d="M0 300C55 300 40 95 100 95M0 300H100M0 300C55 300 40 505 100 505" stroke="currentColor" fill="none" stroke-width="2"/></svg></div>
   <div class="alternatives"><div class="between"><span class="eyebrow">Three comparisons to explore</span>${btn('choose:right','Choose any analysis '+arrow,'nav-box','aria-haspopup="dialog"')}</div>
   ${suggestions(a).map(b=>{
     const c=focus(a,b)
     const heading=c.to??b.navigation.target.label
     const label=heading.toLowerCase()===brief[b.id].toLowerCase()?b.citation:mark(b)
     return btn('match:'+b.id,`<span class="proposed">${visual(b)}${heading===unit(b)?'':`<small>${unit(b)}</small>`}</span><span class="alternative">
       <span class="between eyebrow">${fieldNames[c.field]} ${arrow}</span><span class="serif">${text(heading)}</span>
       ${label}<small>${same(a,b)?'Same paper':'Across papers'} &nbsp; · &nbsp; ${b.region}</small></span>`,'proposal')
   }).join('')}</div>
  </section></div>
  <section class="wrap explain"><strong>Each branch highlights one difference. Other details can also change.</strong>
    <p>Fish show who is compared. Miniature charts identify measurements and use independent scales.</p></section>`
}
export function chooser(left,right,side){
  const changing=side==='right'?right:left
  const fixed=side==='right'?left:right
  const options=rows.filter(a=>a!==fixed).sort((a,b)=>'RSL'.indexOf(a.study)-'RSL'.indexOf(b.study))
  const action=right?'replace:'+side+':':side==='right'?'match:':'compare:'
  return `<p>${fixed?(side==='right'?'Fixed on the left':'Fixed on the right'):'Selected analysis'} &nbsp; · &nbsp; ${mark(fixed||left)}</p>
    ${filters(options.length,'analyses')}
    <div class="grid-choice">${options.map(a=>
      btn(changing===a?'close':action+a.id,`${mini(a)}<span><small>${a.citation}</small><b>${brief[a.id]}</b><small>${a.code||'Related observation'} · ${unit(a)}</small></span>`,
        'choose-one '+(changing===a?'selected':''),
        `data-branch="${branchOf(a)}" data-study="${a.study}" data-measure="${measureOf(a)}" data-rating="${a.expert?.verdict||'unlinked'}" aria-pressed="${changing===a}"`)).join('')}</div>
    <p class="empty-index" hidden>No available analyses match these filters. Try another combination or clear the filters.</p>
    <p class="hint">Expert ratings apply to a study and sub-hypothesis. Miniatures use individual scales.</p>`
}
const axes=['meaning','measurement','analysis','context']
function valueFor(r,field,value){
  if(value!=null)return value
  if(field==='nativeComparator')return r.comparator==='native_community'?'Multiple native species':'No local native comparator'
  if(field==='indicator')return 'Related observation'
  if(field==='selection')return r.questionId==='S1'?'All seven host species':'No additional exclusion specified for this estimate'
  return 'Not specified'
}
function axisView(a,b,c,axis){
  const changes=c.changes.filter(x=>x.axis===axis)
  const fields=c.differences[axis]
  const countExample=axis==='measurement' && !fields.includes('unit') && fields.includes('measure') && [a,b].every(v=>['species_richness','abundance'].includes(v.O.measure))
  const order={
    meaning:['indicator','reference','comparator','origin','specificity','taxon','target'],
    measurement:['measure','unit','resolution'],analysis:['method','selection'],context:['nativeComparator','region','design']
  }
  const mainField=axis==='meaning'&&(!a.code||!b.code)?(fields.includes('reference')?'reference':'target'):order[axis].find(k=>fields.includes(k))
  const featured=changes.find(x=>x.field===mainField)
  const common={meaning:'Shared prediction',measurement:'Shared measure and unit',analysis:'Shared method',context:'Shared study context'}
  const visible=changes.filter(x=>{
    if(x===featured)return false
    if(x.field==='target'&&['origin','indicator'].includes(mainField)&&a.code&&b.code)return false
    if(x.field==='expected'&&mainField==='indicator')return false
    if(x.field==='comparator'&&mainField==='reference'&&(!a.code||!b.code))return false
    return true
  })
  function cell(r,i){
    let title,caption,icon
    if(axis==='meaning'){
      icon=mainField==='origin'?`<span class="origin-mark">${worm(false,false)}${r.scope.origin==='any'?worm(true,false):''}</span>`:fish(r)
      title=r.code?r.code+' · '+r.navigation.target.label:r.navigation.target.label
      caption=mainField?meaningNote(r,mainField):'Introduced fish are expected to carry fewer parasites than '+(r.code==='HAI'?'fish of the same species in the native range.':'local native fish.')
      if(!mainField&&r.scope.taxon)caption+=' Here the prediction concerns '+r.scope.taxon+'.'
    }else if(axis==='measurement'){
      icon=changes.length?mini(r):''
      title=r.navigation.measure.label+' · '+unit(r)
      caption=measureNote(r)
    }else if(axis==='analysis'){
      title=r.methodLabel
      caption=r.O.detail
    }else{
      title=r.region
      caption=r.C.detail
    }
    if(featured)title=valueFor(r,mainField,i?featured.to:featured.from)
    if(mainField==='selection'){
      title=r.questionId==='S2'?'Six host species':'Seven host species'
      caption=r.questionId==='S2'?'The displayed fit omits Leucaspius delineatus because its introduced-range richness was unusually high.':'The fit for native-range parasites uses the full set of host species.'
    }
    if(countExample){
      const abundance=r.O.measure==='abundance'
      icon='<span class="kinds" aria-hidden="true">● ▲ ▲ ■ ●</span>'
      title=abundance?'5 individual parasites':'3 kinds of parasite'
      caption='Illustrative count. '+caption
    }
    const graphic=icon?`<span class="axis-graphic">${icon}</span>`:''
    return {value:graphic+text(title),note:caption===title?'':esc(caption)}
  }
  const left=cell(a,0),right=cell(b,1)
  const heading=!changes.length?common[axis]:fieldNames[mainField]||names[axis]
  const notes={meaning:'Interpretation',measurement:'Definition',analysis:'Procedure',context:'Sampling context'}
  const row=(name,l,r)=>`<div><b>${name}</b>${l===r?`<span class="common">${l}</span>`:`<span>${l}</span><span>${r}</span>`}</div>`
  return `<div class="tint"><div class="wrap aligned">
    <div class="tabs">${axes.map(k=>btn('axis:'+k,names[k],axis===k?'active':'',`aria-pressed="${axis===k}"`)).join('')}</div>
    <div class="axis-cells">
      ${row(heading,left.value,right.value)}
      ${left.note||right.note?row(notes[axis],left.note,right.note):''}
      ${visible.map(x=>row(fieldNames[x.field],text(valueFor(a,x.field,x.from)),text(valueFor(b,x.field,x.to)))).join('')}
    </div>
   </div></div>`
}
function alignedHOCE(a,b){
  return `<div class="wrap text-compare">${sections.map((s,i)=>`<section><h3><span class="letter">${'HOCE'[i]}</span>${s}</h3>${[a,b].map(r=>`<div><small>${r.citation}</small><p>${esc(hoce(r)[i])}</p>${btn('source:'+r.id+':'+i,esc(provenance(r,i))+' ↗','source-link')}</div>`).join('')}</section>`).join('')}
  <section><h3>Our assessment</h3>${[a,b].map(r=>`<div><p>${esc(reading(r).reason)}</p>${btn('record:'+r.id,'Full HOCE record ↗')}</div>`).join('')}</section></div>`
}
export function comparison(a,b,axis,textMode) {
  const c=diff(a,b)
  return `<section class="wrap compare-head">
   <div class="between"><h1>${textMode?'HOCE comparison':'Compare evidence'}</h1>${btn('compare:'+a.id,'← Change comparison','nav-box')}</div>
   <div class="selected-pair">${[a,b].map((r,i)=>btn('choose:'+(i?'right':'left'),`${mark(r)} <span class="nav-box">Change <span class="caret" aria-hidden="true"></span></span>`,'',`aria-haspopup="dialog" aria-label="Change ${i?'right':'left'} analysis, ${r.citation}, ${brief[r.id]}"`)).join('')}</div>
   <div class="between"><strong>${contrast(a,b,c)}</strong>${btn('toggle-text',textMode?'Show charts':'Compare HOCE','primary')}</div>
   ${c.sharedSampleSources.length||c.sharedExpertRow?`<p class="shared">Shared evidence · ${c.sharedSampleSources.length?'These analyses share sample sources. ':''}${c.sharedExpertRow?'Both analyses share an expert rating for the same study and sub-hypothesis.':''}</p>`:''}
   </section>
   ${textMode?alignedHOCE(a,b):axisView(a,b,c,axis)+`<div class="wrap compare-plots">${[a,b].map(r=>`<article>
   <div class="between"><strong>${r.citation}</strong>${badge(r)}</div>
   ${soloPlot(r)}<p>${esc(reading(r,true).observation)}</p><p><span class="assessment">Our assessment</span> · ${esc(reading(r).reason)}</p>
   <div class="between">${btn('record:'+r.id,'Open HOCE') }${btn('source:'+r.id,'View source ↗')}</div></article>`).join('')}</div>`}`
}
