import {regions} from '../src/locations.mjs'
import {badge,annotated,esc} from '../src/ui.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {init,index,rows,brief,branches,at,sources,primaryPage,diff,focus,suggestions} from '../src/model.mjs'
import {results} from '../src/mechanism.mjs'
import {comparison,picker} from '../src/compare.mjs'
import {studyText,analysisText} from '../data/readings.mjs'
import {reading,home,data} from '../src/model.mjs'
import {matchingAnalyses} from '../src/filters.mjs'
import {recordView,indexView,sourceView} from '../src/library.mjs'
import {contrast} from '../src/contrast.mjs'

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)))
init(read('er.json'),read('glossary.json'))
const clean=markup=>assert.doesNotMatch(markup,/undefined|NaN|\[object Object\]/)
test('Measure filters cover each analysis once and preserve multi-measure questions',()=>{
  const counts={
    species_richness:[6,9],abundance:[3,6],prevalence:[1,1],intensity:[1,1],
    condition:[3,5],parasite_origin:[1,1],parasite_exchange:[1,1]
  }
  const ids=[]
  for(const [measure,expected] of Object.entries(counts)){
    const groups=Object.keys(data.questions).map(q=>matchingAnalyses(q,measure)).filter(a=>a.length)
    assert.deepEqual([groups.length,groups.flat().length],expected,measure)
    ids.push(...groups.flat().map(a=>a.id))
  }
  assert.deepEqual(ids.sort(),rows.map(a=>a.id).sort())
  assert.deepEqual(matchingAnalyses('L1','abundance').map(a=>a.id),['L1.nematode','L1.abundance'])
})

test('All 24 analyses reachable, including related observations',()=>{
  const found=new Set()
  for (const key of [...branches,'original','acquisition','success']) {
    clean(results(key,null))
    for (const a of at(key)){
      const html=results(key,a.id)
      assert.ok(html.includes('data-action="compare:'+a.id+'"'))
      clean(html)
      found.add(a.id)
    }
  }
  assert.equal(found.size,24)
})
test('Every record has valid source locations and suggested comparisons',()=>{
  for (const a of rows){
    assert.ok(brief[a.id])
    assert.equal(new Set(suggestions(a)).size,3)
    assert.ok(suggestions(a).every(b=>b&&a!==b))
    clean(recordView(a))
    clean(picker(a))
    const path=new URL('../local-pages/manifest.json',import.meta.url)
    const pages=sources(a).map(s=>s.pages)
    assert.ok(pages.every(p=>p.length))
    if(existsSync(path)){
      const files=JSON.parse(readFileSync(path))
      for(const n of [primaryPage(a), ...pages.flat()]){
        assert.ok(files[a.study+'-'+n])
        assert.ok(existsSync(new URL('../local-pages/'+a.study+'-'+n+'.jpg',import.meta.url)))
      }
    }
  }
})
test('Both comparison views render all ordered pairs',()=>{
  for(const a of rows)for(const b of rows){
    if(a===b)continue
    const f=focus(a,b)
    assert.ok(f,a.id+' / '+b.id)
    for(const axis of ['meaning','measurement','analysis','context','text']){
      const html=comparison(a,b,axis,axis==='text')
      clean(html)
      checkReading(html,a)
      checkReading(html,b)
    }
  }
})
test('Reference group, scope and unit are separate comparison fields',()=>{
  const compare=(x,y)=>diff(index.get(x),index.get(y))
  const means=compare('R2.richness','S4.richness')
  assert.deepEqual(means.differences.meaning,['comparator'])
  assert.deepEqual(means.differences.measurement,['unit'])
  assert.ok(compare('S1.richness','S2.richness').differences.meaning.includes('origin'))
  assert.deepEqual(compare('R2.richness','R3.abundance').differences.meaning,[])
})

test('Compare distinguishes the branch, parasite scope, unit and statistical model',()=>{
  const show=(a,b,axis)=>comparison(index.get(a),index.get(b),axis,false)
  assert.match(show('R2.richness','S4.richness','meaning'),/Both analyses address ANI/)
  assert.match(show('R2.richness','S4.richness','measurement'),/sampled populations/)
  assert.match(show('S1.richness','S2.richness','analysis'),/Six host species/)
  assert.match(show('R2.richness','R3.abundance','measurement'),/5 individual parasites/)
  assert.match(show('S2.richness','L1.richness','measurement'),/Taxonomic resolution/)
  assert.match(show('L2.nematode','L4.condition','analysis'),/Condition model across host species/)
  assert.match(show('L3.hoplias','L3.raphiodon','context'),/native species and samples differ/)
  assert.match(show('L1.intensity','L1.abundance','measurement'),/infected fish only/i)
  assert.match(show('R1.origin','S5.exchange','meaning'),/Neither directly tests/)
})

test('A prediction paired with an observation does not imply a direct test',()=>{
  for(const a of rows.filter(r=>r.code))for(const b of rows.filter(r=>!r.code)){
    const summary=contrast(a,b,diff(a,b))
    assert.equal(summary,contrast(b,a,diff(b,a)))
    assert.match(summary,a.indicator==='performance'?/asks whether infection.*body condition/:/asks whether introduced fish carry fewer parasites/)
    assert.match(summary,b.target==='original'?/parasite origins/:/local acquisition/)
    assert.doesNotMatch(summary,/directly/)
  }
})

test('Public Sources links to the paper and locates the selected field without private scans',()=>{
  for(const a of rows){
    const refs=sources(a)
    for(const [i,ref] of refs.entries()){
      const html=sourceView(a,ref.pages[0],{},i)
      clean(html)
      assert.ok(html.includes('href="https://doi.org/'+a.doi+'"'))
      assert.ok(html.includes('aria-pressed="true" aria-label="'+esc(ref.label)+', page '+ref.pages[0]+'"'))
      assert.ok(html.includes(esc(ref.source)))
      assert.match(html,/class="highlight"/)
      assert.doesNotMatch(html,/local-pages/)
      if(a.study==='S'){
        assert.match(html,/assets\/Sheath.pdf#page=\d+/)
        assert.match(html,/<canvas/)
      }
      else assert.match(html,/type="file"/)
      assert.match(sourceView(a,ref.pages[0],{},i,'pdf'),/<canvas/)
    }
  }
})

test('Only regression slopes use the reference slope graphic',()=>{
  const hai=results('HAI','L1.intensity')
  assert.equal((hai.match(/class="whisker"/g)||[]).length,2)
  assert.ok(hai.includes('81 [1, 160.67]') && hai.includes('11 [6.21, 19.37]'))
  assert.ok(!hai.match(/width:\d{4,}/))
})
test('Every cited page has an in-bounds locator for the corresponding section',()=>{
  for(const a of rows){
    assert.ok(sources(a)[3].pages.includes(primaryPage(a)))
    for(const {pages,label} of sources(a))for(const page of pages){
      const areas=regions(a,page,label)
      assert.ok(areas.length,a.id+' '+label+' '+page)
      for(const [x,y,w,h] of areas)assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100)
    }
  }
  const main=id=>regions(index.get(id),primaryPage(index.get(id)),'Evidence')
  for(const [a,b] of [['S1.richness','S2.richness'],['R2.richness','R2.pooled'],
     ['L1.intensity','L1.prevalence'],['L3.hoplias','L3.raphiodon']]){
    assert.notDeepEqual(main(a),main(b))
  }
})
test('Only expert ratings get badges and headings link terms individually',()=>{
  for(const a of rows){
    assert.equal(badge(a).replace(/<[^>]+>/g,''),a.expert?.verdict??'')
  }
  const html=annotated('Richness per population / Regression slope and 95% CI')
  assert.deepEqual([...html.matchAll(/>([^<>]+)<\/button>/g)].map(m=>m[1]),
     ['Richness','per population','Regression slope','95% CI'])
})

function checkReading(html,a){
  const text=html.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')
  assert.ok(text.includes('Our assessment'))
  assert.ok(text.includes(analysisText[a.id].reason),a.id)
  assert.doesNotMatch(html,/class="assessment (neutral|supports|contradicts|not_applicable)"|>Neutral<|>Supports<|>Contradicts<|>Context only</)
}

test('All 13 reviewed questions and 24 readings preserve the extraction and expert scope',()=>{
  assert.deepEqual(data,read('er.json'))
  assert.deepEqual(Object.keys(studyText).sort(),Object.keys(data.questions).sort())
  assert.deepEqual(Object.keys(analysisText).sort(),rows.map(a=>a.id).sort())
  const table=indexView()
  assert.equal((table.match(/class="badge /g)||[]).length,8)
  assert.equal(new Set(rows.map(a=>a.expertRow).filter(Boolean)).size,6)
  assert.equal(rows.filter(a=>a.direction==='neutral').length,18)
  for(const a of rows){
    const record=recordView(a)
    assert.ok(table.includes(a.H.text)&&record.includes(a.H.text))
    for(const html of [record,results(home(a),a.id)])checkReading(html,a)
    assert.ok(reading(a).observation===analysisText[a.id].observation)
    assert.ok(a.authors.text && a.authors.source)
    assert.equal(a.E.assessment.basis,data.questions[a.questionId].analyses.find(r=>r.id===a.id).E.assessment.basis)
  }
})
test('Local comparisons, interpretations and highlights match the selected analysis',()=>{
  for(const a of rows){
    if(['L3','L4'].includes(a.questionId))assert.equal(a.region,'Paraná basin, Brazil')
    if(['S4','S5'].includes(a.questionId))assert.equal(a.region,'England and Wales')
  }
  assert.equal(index.get('S5.exchange').H.formulation,'reconstructed')
  const nem=index.get('L2.nematode'), eye=index.get('L3.eye_fluke')
  assert.match(nem.authors.text,/Contracaecum/)
  assert.equal(sources(eye)[4].pages[0],287)
  assert.equal(eye.E.assessment.basis,'reporting_issue')
  for(const [a,page] of [[nem,286],[index.get('S2.richness'),2242],[index.get('S4.richness'),2242]]){
    assert.ok(regions(a,page,sources(a)[4].label)[0][0]>50)
  }
})
