import {terms} from './model.mjs'

export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const btn=(act,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${esc(act)}" ${attrs}>${body}</button>`
export const ext=(url,body)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${body} ↗</a>`
export const term=(key,label=key)=>terms[key]?btn('term:'+key,esc(label),'term','aria-expanded="false"'):esc(label)
export const arrow='<span aria-hidden="true">→</span>'
export const caret='<span class="caret" aria-hidden="true"></span>'
export const svg=(w,h,body,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
export const logo=svg(40,28,'<path stroke="currentColor" stroke-width="3.6" d="M3 9C13 -5 21 21 37 6 M3 20C13 6 21 32 37 17"/>')
export const smallFish=(x,y,s=1,native=false,aspect=1)=>`<g transform="translate(${x} ${y}) scale(${s} ${aspect*s})"><path fill="var(--${native?'rust':'sea'})" d="M-14 -3C-1 -16 13 -9 21 0Q5 16 -14 3L-25 9L-25 -9Z"/><circle cx="12" cy="-2" r="1.7" fill="white"/></g>`
export function pair(type){
  const local=type!==false && type!=='conspecifics'
  return svg(120,42,smallFish(31,18,.96)+(type==='native_community'?
    smallFish(77,10,.5,true)+smallFish(84,26,.55,true,1.3)+smallFish(104,14,.46,true):
    smallFish(92,18,.96,local,type==='native_predator'?.68:local?1.38:1))+
    (local?'<path d="M8 34q12 -4 26 0t26 0t26 0t26 0" stroke="var(--sea)" stroke-width="2"/>':
    '<path d="M60 4v34" stroke="#90a5a8" stroke-dasharray="3 3"/><path d="M6 34q12 -4 24 0t23 0" stroke="#3b629d" stroke-width="2"/><path d="M67 34q12 -4 24 0t23 0" stroke="var(--sea)" stroke-width="2"/>'),'pair')
}
export const fish='<img class="fish" alt="" src="assets/fish.svg">'
export const worm=(plus=false,sign=true)=>svg(60,50,`<path stroke="currentColor" stroke-width="4" d="M16 32C2 15 20 7 26 19S46 33 42 17"/>${sign?`<path d="M39 37h15${plus?' M46.5 29v16':''}" stroke="currentColor" stroke-width="3"/>`:''}`,'worm')
export const dots=svg(80,80,[[40,40,5],[29,21,4],[52,22,6],[62,40,5],[51,58,4],[28,59,6],[18,40,3]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`).join(''))
export const pulse=`<span class="pulse">${fish}${svg(60,16,'<path stroke="currentColor" stroke-width="2.4" d="M8 8h13l5 -6 6 12 6 -6h13"/>')}</span>`
export function badge(a){
  if(!a.expert)return ''
  const text=a.expert.verdict
  return `<span class="badge ${text.toLowerCase()}">${text}</span>`
}
export const pulseMini=svg(68,44,smallFish(35,15,1)+ '<path d="M9 34h17l4 -6 6 12 5 -6h17" stroke="var(--sea)" stroke-width="2.6"/>')
// Match only the words that a definition explains. Longer phrases take priority.
const phrases={
  '95% CI':'95% confidence interval (CI)',
  'regression slope':'Slope / reference slope','adjusted slope':'Community adjustment',
  'slope':'Slope / reference slope','slopes':'Slope / reference slope',
  'host specialists':'Specialists / generalists','specialists':'Specialists / generalists',
  'generalists':'Specialists / generalists','host specificity':'Specialists / generalists',
  'original parasites':'Original parasites / all origins','all origins':'Original parasites / all origins',
  'taxon':'Taxon / taxa','taxa':'Taxon / taxa','endoparasites':'Endoparasites',
  'tapeworms':'Tapeworms, eye flukes and nematodes','nematodes':'Tapeworms, eye flukes and nematodes',
  'relative condition':'Relative condition','relative body condition':'Relative condition','residual body condition':'Residual condition',
  'main effect':'Main effect / interaction','interaction':'Main effect / interaction',
  'pooled host sample':'Per fish / pooled sample','per fish':'Per fish / pooled sample','pooled sample':'Per fish / pooled sample',
  'Mann–Whitney U':'Mann–Whitney U','Mann–Whitney':'Mann–Whitney U','per population':'Per population',
  'richness':'Richness','mean abundance':'Mean abundance','abundance':'Abundance','prevalence':'Prevalence','mean intensity':'Mean intensity',
  'body condition':'Body condition','outlier':'Outlier','sampling effort':'Sampling effort'
}
const words=new Map(Object.entries(phrases).map(([k,v])=>[k.toLowerCase(),v]))
const pattern=new RegExp('\\b('+[...words.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi')
export function annotated(text){
  return text.split(pattern).map((part,i)=>i%2?term(words.get(part.toLowerCase()),part):esc(part)).join('')
}
