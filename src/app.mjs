import {init,index,terms,at,home,focus,primaryPage,sources,glossary} from './model.mjs'
import {btn,logo,esc} from './ui.mjs'
import {introduction,results} from './mechanism.mjs'
import {matchingAnalyses} from './filters.mjs'
import {picker,chooser,comparison} from './compare.mjs'
import {glossaryView,indexView,recordView,methods,sourceView} from './library.mjs'
import {hasPaper,renderPage,useCopy} from './papers.mjs'

const $=s=>document.querySelector(s)
const main=$('main'), modal=$('#modal'), tip=$('#tip')
const json=async path=>{
  const response=await fetch(path)
  if(!response.ok)throw Error(path)
  return response.json()
}
// Pre-rendered private pages are optional on the local server.
const manifest=location.hostname.endsWith('.github.io')
  ? Promise.resolve({})
  : json('local-pages/manifest.json').catch(()=>({}))
const initial={view:'map',branch:'ANI',expanded:null,left:'R2.richness',right:null,section:0,axis:'meaning',text:false}
let state=initial,source=null,zoom=1,tipFor=null,timer,pinned=false
const row=id=>document.getElementById('row-'+id)
const selected=()=>index.get(state.left)
function render(){
  const {view,branch,expanded,section,right,axis,text}=state
  $('[data-action="top"]').hidden=view!=='map'
  const active=view==='record'?'index':view
  $('#site-header').innerHTML=`<div class="wrap between">
    ${btn('map',logo+'Enemy Release Hypothesis','brand')}
    <nav aria-label="Primary">${[['map','Mechanism'],['index','Question index'],['compare','Compare'],['glossary','Glossary']].map(([key,title])=>
       btn(key,title,active===key?'current':'',active===key?'aria-current="page"':'')).join('')}</nav></div>`
  if(view==='map'){
    main.innerHTML=introduction(branch)
    $('#results').innerHTML=results(branch,expanded)
  }else if(view==='compare')main.innerHTML=right?comparison(selected(),index.get(right),axis,text):picker(selected())
  else if(view==='glossary')main.innerHTML=glossaryView(section)
  else if(view==='index'){main.innerHTML=indexView();showFiltered(main,state.filters)}
  else if(view==='record')main.innerHTML=recordView(index.get(state.record))
}
const save=()=>history.replaceState({...state,y:scrollY},'')
function navigate(patch,mode='top'){
  hideTip()
  if(modal.open)modal.close()
  const pos=scrollY
  save()
  state={...state,...patch}
  history.pushState(state,'')
  render()
  main.focus({preventScroll:true})
  window.scrollTo(0,mode==='keep'?pos:0)
  if(mode==='figure')revealRow(state.expanded,true)
}
function showFiltered(root,filters={}){
  const {branch='',study,measure,rating}=filters
  const controls=root.querySelector('.index-filters')
  for(const button of controls.querySelectorAll('.branch-filter button')){
    button.setAttribute('aria-pressed',button.dataset.action==='filter-branch:'+branch)
  }
  for(const select of controls.querySelectorAll('select'))select.value=filters[select.name]||''
  const items=root.querySelectorAll('[data-rating]')
  let count=0
  for(const item of items){
    const q=item.dataset
    const matches=q.question?matchingAnalyses(q.question,measure):null
    const measured=matches?matches.length:!measure||measure===q.measure
    item.hidden=Boolean(!measured||(branch&&branch!==q.branch)||(study&&study!==q.study)||(rating&&rating!==q.rating))
    if(item.hidden)continue
    count++
    if(!matches)continue
    // Index rows open the first matching analysis. Picker cards already represent one analysis.
    item.querySelector('button').dataset.action=q.action='record:'+matches[0].id
    const size=matchingAnalyses(q.question).length
    item.querySelector('[data-unit]').textContent=matches.length<size?matches.length+' of '+size:size
  }
  const active=branch||study||measure||rating
  controls.querySelector('[data-action="clear-filters"]').hidden=!active
  controls.querySelector('output').textContent=(active?count+' of ':'')+items.length+(root===modal?' analyses':' questions')
  root.querySelector('.empty-index').hidden=count!==0
}
function filterResults(el,change){
  const root=el.closest('dialog')||main
  const bar=root.querySelector('.index-filters')
  const filters={}
  if(change){
    filters.branch=bar.querySelector('[aria-pressed=true]').dataset.action.split(':')[1]
    for(const select of bar.querySelectorAll('select'))filters[select.name]=select.value
    Object.assign(filters,change)
  }
  showFiltered(root,filters)
  if(root===main){
    state={...state,filters}
    save()
  }
  if(!change)bar.querySelector('button').focus({preventScroll:true})
}
document.addEventListener('change',e=>{
  if(e.target.matches('.index-filters select'))filterResults(e.target,{})
})
function backToQuestions(){
  const {indexY,record}=state
  navigate({view:'index'})
  if(indexY==null)return
  window.scrollTo(0,indexY)
  const target=$('tr[data-question="'+index.get(record).questionId+'"] button')
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'nearest'})
  save()
}
function revealRow(id,force=false){
  const button=row(id)
  if(!button)return
  button.focus({preventScroll:true})
  const box=button.getBoundingClientRect()
  const end=$('.detail.inline')?.getBoundingClientRect().bottom
  if(force||box.top<0||box.bottom>innerHeight-65||end>innerHeight){
    const shift=Math.min(box.top-30,(end??box.bottom)-innerHeight+24)
    if(force||shift>0||box.top<0)window.scrollBy(0,force?box.top-65:shift)
  }
}
function expand(id){
  const oldTop=row(id).getBoundingClientRect().top
  const opening=state.expanded!==id
  state.expanded=opening?id:null
  $('#results').innerHTML=results(state.branch,state.expanded)
  window.scrollBy(0,row(id).getBoundingClientRect().top-oldTop)
  revealRow(id)
  save()
}
function showDialog(title,html,kind){
  modal.className=kind
  modal.innerHTML=`<div class="dialog-head between"><h2 id="modal-title">${title}</h2>${btn('close','Close ×')}</div>${html}`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function locateEvidence(){
  const viewport=$('.zoom-window')
  const marks=viewport?.querySelectorAll('.highlight')
  if(!marks?.length)return
  const boxes=[...marks].map(el=>el.getBoundingClientRect())
  const bounds=viewport.getBoundingClientRect()
  const offset=(start,end,size)=>{
    const lo=Math.min(...boxes.map(r=>r[start])), hi=Math.max(...boxes.map(r=>r[end]))
    const target=hi-lo>size-20?boxes[0][start]-12:(lo+hi-size)/2
    return target-bounds[start]
  }
  viewport.scrollBy(offset('left','right',viewport.clientWidth),offset('top','bottom',viewport.clientHeight))
}
function setZoom(value){
  zoom=Math.min(4,Math.max(1,value))
  $('.paper-sheet').style.width=100*zoom+'%'
  locateEvidence()
}
function fitEvidence(image){
  if(!image.isConnected)return
  const marks=[...image.parentNode.querySelectorAll('.highlight')]
  if(!marks.length||image.clientWidth>=640||zoom!==1)return locateEvidence()
  const boxes=marks.map(el=>el.getBoundingClientRect())
  const width=Math.max(...boxes.map(r=>r.right))-Math.min(...boxes.map(r=>r.left))
  const height=Math.max(...boxes.map(r=>r.bottom))-Math.min(...boxes.map(r=>r.top))
  const maxHeight=$('.zoom-window').clientHeight-30
  setZoom(Math.min(900/image.clientWidth,(image.clientWidth-24)/width,maxHeight/height))
}
let frameObserver
// Only Chromium desktop's built-in viewer has the fixed FitH margins used below.
const canEmbed=navigator.pdfViewerEnabled&&/Chrome\//.test(navigator.userAgent)&&!/Android|Edg\//.test(navigator.userAgent)
let embedded=canEmbed
async function showSource(n,selected=3,error=false){
  const a=source
  const files=await manifest
  if(source!==a)return
  zoom=1
  frameObserver?.disconnect()
  const mode=error?'error':hasPaper(a.study)?'pdf':a.study==='L'&&embedded?'remote':'guide'
  showDialog('Original source',sourceView(a,n,files,selected,mode),'sources')
  const input=modal.querySelector('input[type=file]')
  if(input)input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    const message=input.closest('.copy-tools').querySelector('small')
    message.textContent='Checking PDF…'
    try{
      await useCopy(a,file)
      if(input.isConnected&&modal.open)showSource(n,selected)
    }catch{
      input.value=''
      message.textContent='Could not match this PDF. Choose the published version of '+a.citation+'.'
    }
  }
  const guide=modal.querySelector('[data-action="guide"]')
  if(guide)guide.onclick=()=>{embedded=!embedded;showSource(n,selected)}
  else if(input&&a.study==='L'&&canEmbed&&!hasPaper('L')){
    input.closest('.copy-tools').insertAdjacentHTML('beforeend',btn('read-online','View PDF'))
    modal.querySelector('[data-action="read-online"]').onclick=()=>{embedded=true;showSource(n,selected)}
  }
  const side=$('.source-grid aside'), active=side.querySelector('.current')
  if(active&&active.getBoundingClientRect().bottom>side.getBoundingClientRect().bottom-8){
    side.scrollTop=active.getBoundingClientRect().top-side.getBoundingClientRect().top-side.clientHeight/2
  }
  const image=$('.paper-sheet img')
  const sheet=$('.remote-paper')
  if(sheet){
    // Keep the frame at a constant size. Clip viewer gutters before rotating Table 1.
    const frame=sheet.querySelector('iframe')
    const resize=()=>{
      const scale=sheet.clientWidth/(n===283?2083:1568)
      frame.style.transform='scale('+scale+') '+(n===283?'translate(2083px,0) rotate(90deg) ':'')+'translate(-16px,-4px)'
    }
    frameObserver=new ResizeObserver(resize)
    frameObserver.observe(sheet)
    resize()
    fitEvidence(sheet)
  }
  const canvas=$('.paper-sheet canvas')
  if(canvas){
    const viewport=canvas.closest('.zoom-window')
    viewport.setAttribute('aria-busy','true')
    try{
      const number=await renderPage(a,n,canvas)
      if(!canvas.isConnected||!modal.open)return
      canvas.hidden=false
      viewport.removeAttribute('aria-busy')
      modal.querySelector('.paper-view b').textContent+=' · PDF page '+number
      fitEvidence(canvas)
    }catch{
      if(canvas.isConnected&&modal.open)showSource(n,selected,true)
    }
  }
  if(image){
    if(image.complete&&image.naturalWidth)fitEvidence(image)
    else image.addEventListener('load',()=>fitEvidence(image),{once:true})
  }
}
function hideTip(){
  clearTimeout(timer)
  tipFor?.setAttribute('aria-expanded','false')
  tip.hidden=true
  tipFor=null;pinned=false
}
function showTip(target,pin=false){
  clearTimeout(timer)
  if(target===tipFor && pin && pinned)return hideTip()
  if(!pin && pinned)return
  hideTip()
  tipFor=target;pinned=pin
  const key=target.dataset.action.slice(5)
  tip.innerHTML=`<div class="between"><strong>${esc(key)}</strong>${btn('hide','×','','aria-label="Close definition"')}</div>
    <p>${esc(terms[key])}</p>${btn('more:'+Object.values(glossary).findIndex(items=>items.some(([t])=>t===key)),'More terms →')}`
  tip.hidden=false
  target.setAttribute('aria-expanded','true')
  const rect=target.getBoundingClientRect(),h=tip.offsetHeight
  tip.style.left=Math.max(10,Math.min(innerWidth-tip.offsetWidth-12,rect.left))+'px'
  tip.style.top=Math.max(6,rect.bottom+h+12>innerHeight?rect.top-h-6:rect.bottom+6)+'px'
}
document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return
  const el=e.target.closest('[data-action^="term:"]')
  if(el)showTip(el)
  if(tip.contains(e.target))clearTimeout(timer)
})
document.addEventListener('pointerout',e=>{
  if(!pinned&&(tipFor?.contains(e.target)||tip.contains(e.target)))timer=setTimeout(hideTip,220)
})
window.addEventListener('scroll',hideTip,{passive:true})
window.addEventListener('resize',hideTip)
window.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()})
modal.addEventListener('close',()=>{if(!modal.open){frameObserver?.disconnect();modal.replaceChildren()}})
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]')
  if(!el){hideTip();return}
  const [key,id,num]=el.dataset.action.split(':')
  if(key!=='term')hideTip()
  switch(key){
    case 'map':return navigate({view:'map'})
    case 'branch':{
      const y=$('.map-surface').getBoundingClientRect().top
      navigate({view:'map',branch:id,expanded:null},'keep')
      if(innerWidth<760)$('#results').scrollIntoView()
      else if(y< -100)$('.map-surface').scrollIntoView()
      return
    }
    case 'expand':return expand(id)
    case 'top':main.focus({preventScroll:true});return window.scrollTo(0,0)
    case 'locate':return navigate({view:'map',branch:home(index.get(id)),expanded:id},'figure')
    case 'note':{
      const note=$('#note')
      note.hidden=!note.hidden
      $('.enemy-note .term').setAttribute('aria-expanded',!note.hidden)
      return
    }
    case 'term':return showTip(el,true)
    case 'more':case 'glossary':return navigate({view:'glossary',section:Math.max(Number(id)||0,0)})
    case 'methods':return showDialog('Methods & sources',methods(),'about')
    case 'close':return modal.close()
    case 'filter-branch':return filterResults(el,{branch:id})
    case 'clear-filters':return filterResults(el,null)
    case 'record':{
      const origin=state.view==='index'?{indexY:scrollY}:state.view==='record'?{}:{indexY:null,filters:{}}
      return navigate({view:'record',record:id,...origin})
    }
    case 'back-index':return backToQuestions()
    case 'index':return navigate({view:'index',filters:{},indexY:null})
    case 'compare':{
      const current=state.view==='map'?state.expanded||at(state.branch)[0]?.id:state.view==='record'?state.record:null
      return navigate({view:'compare',left:id||current||state.left,right:null,text:false})
    }
    case 'choose':{
      const title=state.right?'Change '+id+' analysis':id==='left'?'Select a starting analysis':'Select a comparison'
      return showDialog(title,chooser(selected(),index.get(state.right),id),'choose')
    }
    case 'replace':{
      if(!['left','right'].includes(id)||!index.has(num)||num===state.left||num===state.right)return modal.close()
      return navigate({[id]:num},'keep')
    }
    case 'match':return navigate({right:id,text:false,axis:focus(selected(),index.get(id)).axis})
    case 'axis':return navigate({axis:id},'keep')
    case 'toggle-text':return navigate({text:!state.text},'keep')
    case 'source':
      source=index.get(id)
      return showSource(num?sources(source)[Number(num)].pages[0]:primaryPage(source),Number(num??3))
    case 'page':return showSource(Number(id),Number(num))
    case 'refocus':return locateEvidence()
    case 'zoom':return setZoom(id==='fit'?1:zoom+(id==='in'?.5:-.5))
  }
})
try{
  init(...await Promise.all(['data/er.json','data/glossary.json'].map(json)))
  history.scrollRestoration='manual'
  if(history.state?.view)state=history.state
  render()
  if(state.y)scrollTo(0,state.y)
  save()
  window.addEventListener('popstate',e=>{
    modal.close();hideTip()
    state=e.state||initial;render();scrollTo(0,state.y||0)
  })
}catch(err){
  console.error(err)
  main.innerHTML='<section class="wrap"><h1>Evidence could not be loaded</h1><p>Start the local server with npm start, then open the address shown in the terminal.</p></section>'
}
