import {firstPage} from './model.mjs'

// Keep the PDFs in this tab only. A repository cover may precede the article.
const papers=new Map()
const lengths={R:6,L:10,S:12}
export const bundled='assets/Sheath.pdf'
export const hasPaper=study=>papers.has(study)

async function loadPaper(a,file){
  const pdf=await import('../vendor/pdf.min.mjs')
  pdf.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdf.worker.min.mjs',import.meta.url).href
  let source=file||await fetch(bundled)
  if(source.status===204&&location.hostname==='127.0.0.1')source=await fetch('assets/Sheath.data')
  if(!file&&!source.ok)throw Error('Missing PDF')
  const data=new Uint8Array(await source.arrayBuffer())
  const doc=await pdf.getDocument({data,isEvalSupported:false,useSystemFonts:true}).promise
  try{
    const cover=doc.numPages-lengths[a.study]
    if(cover<0||cover>1)throw Error('Unexpected page count')
    if(file){
      const first=await doc.getPage(1+cover)
      const text=(await first.getTextContent()).items.map(t=>t.str).join('').replace(/\s/g,'').toLowerCase()
      if(!text.includes(a.doi.toLowerCase()))throw Error('Different article')
    }
    return {doc,cover}
  }catch(error){
    await doc.destroy()
    throw error
  }
}

export async function useCopy(a,file){
  const paper=await loadPaper(a,file)
  papers.set(a.study,Promise.resolve(paper))
}

export async function renderPage(a,n,canvas){
  if(a.study==='S'&&!papers.has('S')){
    papers.set('S',loadPaper(a).catch(error=>{papers.delete('S');throw error}))
  }
  const {doc,cover}=await papers.get(a.study)
  const number=n-firstPage[a.study]+1+cover
  const page=await doc.getPage(number)
  if(!canvas.isConnected)return
  const rotation=(page.rotate+(n===283?90:0))%360
  const viewport=page.getViewport({scale:2.7,rotation})
  canvas.width=Math.ceil(viewport.width)
  canvas.height=Math.ceil(viewport.height)
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
  return number
}
