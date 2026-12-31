import {regions} from './locations.mjs'
import {rows,groups,brief,data,sources,firstPage,primaryPage,glossary,titles,network,hRef} from './model.mjs'
import {btn,esc,ext,badge,arrow} from './ui.mjs'
import {detail,detailActions} from './results.mjs'


import {indexBranches,branchOf,filters} from './filters.mjs'

export function indexView(){
  const qs=groups(rows,'questionId').map(([,arr])=>arr)
  qs.sort(([a],[b])=>indexBranches.indexOf(branchOf(a))-indexBranches.indexOf(branchOf(b))||'RLS'.indexOf(a.study)-'RLS'.indexOf(b.study))
  return `<section class="wrap library"><h1>Question index</h1>
   <p>Expert ratings apply to a study and sub-hypothesis. Several questions can share a rating. A blank means no rating is linked to that question.</p>
   ${filters(qs.length)}
   <div class="table-wrap"><table aria-label="Research questions"><thead><tr>${['Branch','Study','Research question','Analyses','Expert rating',''].map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead>
   <tbody>${qs.map(arr=>{
     const a=arr[0]
     return `<tr data-action="record:${a.id}" data-question="${a.questionId}" data-branch="${branchOf(a)}" data-study="${a.study}" data-rating="${a.expert?.verdict||'unlinked'}">
       <td>${branchOf(a)}</td><td>${a.citation}</td><td>${btn('record:'+a.id,esc(a.H.text))}</td>
       <td data-unit="${arr.length===1?'analysis':'analyses'}">${arr.length}</td><td>${badge(a)}</td><td>${arrow}</td></tr>`
   }).join('')}</tbody></table>
   <p class="empty-index" hidden>No questions match these filters. Try another combination or clear the filters.</p></div></section>`
}
export function recordView(a){
  const q=data.questions[a.questionId]
  return `<section class="wrap library">
    <div class="detail-head record-head">
      <div><h1>${brief[a.id]}</h1><p>${a.citation} &nbsp; / &nbsp; ${a.code||'Related observation'}</p></div>
      ${detailActions(a)}
    </div>
    <div class="record"><aside>
     ${btn('back-index','<span aria-hidden="true">←</span> All questions','back-index')}
     <div class="eyebrow">Research question</div><h3>${esc(a.H.text)}</h3>
     <div class="eyebrow">Choose an analysis</div>
     ${q.analyses.map(r=>btn('record:'+r.id,`${brief[r.id]} ${arrow}`,'record-choice '+(r.id===a.id?'primary':''))).join('')}
     ${a.expert?'<div class="eyebrow">Expert rating</div>'+badge(a):''}</aside>
     ${detail(a,false)}</div></section>`
}
export function glossaryView(section){
  const names=Object.keys(glossary)
  return `<section class="wrap library"><h1>Glossary</h1><div class="tabs">${names.map((n,i)=>btn('glossary:'+i,n,i===section?'active':'')).join('')}</div>
   <div class="definitions">${glossary[names[section]].map(([label,definition])=>`<article><h3>${label}</h3><p>${definition}</p></article>`).join('')}</div>
   <p>${ext('https://pmc.ncbi.nlm.nih.gov/articles/PMC8038874/','Classification source')}</p></section>`
}
export function methods(){
  return `<div class="methods"><h3>From hypothesis to evidence</h3>
  <p>We chose three freshwater studies to explore whether introduced fish lose their original parasites, carry fewer parasites overall or suffer less harm. Body condition serves as a proxy for host performance. None of the studies tests the full pathway to invasion success.</p>
  <p>We extracted 13 questions and 24 analyses or descriptive summaries. Some share samples. Each HOCE record links the claim (Hypothesis), how it was tested (Operationalization), the ecological setting (Context) and the findings (Evidence).</p>
  <p>Roche et al. tested the same prediction with two measures per fish, counting parasite species and individual parasites. Sheath et al. measured richness per population throughout the comparison. Including newly acquired parasites shifted the question from loss of original parasites to a reduction in total richness.</p>
  <p>We distinguish expert ratings, the authors’ interpretation and our assessment. A direct comparison can support or contradict a prediction. Inconclusive results leave it open.</p>
  <h3>Framework</h3><p>${ext(hRef,'Heger & Jeschke (2014)')}</p><p>The four branches combine two host comparisons with two outcomes. Eight questions link to six expert ratings from the ${ext(network,'Hi Knowledge')} Enemy Release workbook. Each rating covers one study and sub-hypothesis. None distinguishes specialists from generalists. We also include the specialist analyses by Sheath et al.</p>
  <h3>Primary studies</h3><p>Open Sources in an analysis for page, figure and table references.</p>${Object.entries(data.studies).map(([k,s])=>`<p><b>${s.citation}</b> · ${ext('https://doi.org/'+s.doi,titles[k])}</p>`).join('')}
  <p><small>Claude, ChatGPT and Codex assisted with extraction, review, design and implementation.</small></p></div>`
}
function references(a,pages,selected){
  return `<div class="source-references">
    <h3>${esc(brief[a.id])}</h3>
    <p><b>${esc(a.citation)}</b> · ${esc(titles[a.study])}</p>
    ${ext('https://doi.org/'+a.doi,'Open article via DOI')}
    <p class="hint">Page numbers refer to the published article.</p>
    <dl>${pages.map((s,i)=>`<div${i===selected?' aria-current="true"':''}>
      <dt>${esc(s.label)}</dt><dd>${esc(s.source)}</dd></div>`).join('')}</dl>
  </div>`
}
export function sourceView(a,n,manifest,selected=3){
  const pdfPage=n-firstPage[a.study]+1
  const src=a.study+'-'+n
  const pages=sources(a)
  if(!manifest[src])return references(a,pages,selected)
  if(!pages.some(s=>s.pages.includes(primaryPage(a))))pages.push({label:'Result',source:'Reported result',pages:[primaryPage(a)]})
  const areas=regions(a,n,pages[selected].label)
  const highlights=areas.map(([x,y,w,h])=>`<span aria-hidden="true" class="highlight" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>`).join('')
  return `<div class="source-grid">
    <aside><h3>${a.citation}</h3><strong>${brief[a.id]}</strong>
    ${pages.map((s,i)=>`<section><b>${s.label}</b><small>${esc(s.source)}</small>
      ${s.pages.map(p=>btn('page:'+p+':'+i,p,p===n&&i===selected?'current':'',`aria-pressed="${p===n&&i===selected}" aria-label="${s.label}, page ${p}"`)).join('')}</section>`).join('')}
     ${ext('https://doi.org/'+a.doi,'Open article via DOI')}
     ${a.study==='S'?'<p><small>This copy lacks printed page numbers. Page numbers follow the published article, beginning at 2235.</small></p>':''}</aside>
    <div class="paper-view"><div class="between"><b>Article p. ${n} &nbsp; / &nbsp; PDF page ${pdfPage}</b>
      <div class="zoom">${areas.length?btn('refocus','Locate'):''}${btn('zoom:out','−','','aria-label="Zoom out"')}${btn('zoom:fit','Fit width') }${btn('zoom:in','+','','aria-label="Zoom in"')}</div></div>
    <div class="zoom-window" tabindex="0" aria-label="${pages[selected].label}, highlighted article page ${n}"><div class="paper-sheet"><img alt="${a.citation}, article page ${n}" src="local-pages/${src}.jpg">${highlights}</div></div>
    </div></div>`
}
