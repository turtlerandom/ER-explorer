import {rows,index,data,predictions} from './model.mjs'
import {btn,esc} from './ui.mjs'

export const indexBranches=['ANI','HAI','P AN','P HA','Related']
export const branchOf=a=>a.code||'Related'
// The index groups measures for discovery. HOCE retains the exact measure and unit.
const measures={
  species_richness:'Richness',abundance:'Abundance',prevalence:'Prevalence',
  intensity:'Mean intensity',condition:'Body condition',
  parasite_origin:'Parasite origin',parasite_exchange:'Shared records'
}
export function measureOf(a){
  const value=a.navigation.measure.value
  return ['relative_condition','residual_condition'].includes(value)?'condition':value
}
export function matchingAnalyses(questionId,measure){
  const analyses=data.questions[questionId].analyses
  return measure?analyses.filter(({id})=>measureOf(index.get(id))===measure):analyses
}
export function filters(total,unit='questions'){
  const studies=new Map([...rows].sort((a,b)=>'RLS'.indexOf(a.study)-'RLS'.indexOf(b.study)).map(a=>[a.study,a.citation]))
  const ratings=['Supported','Questioned','Undecided']
  return `<div class="index-filters" role="group" aria-label="Filter ${unit}">
    <div class="branch-filter" role="group" aria-label="Branch">
      ${['',...indexBranches].map(code=>{
        const title=code==='Related'?'Related observations on parasite origins and acquisition':code?predictions[code][0]:'All branches'
        return btn('filter-branch:'+code,code||'All','',`aria-pressed="${!code}" title="${esc(title)}"`)
      }).join('')}
    </div>
    <select name="study" aria-label="Study"><option value="">All studies</option>
      ${[...studies].map(([key,title])=>`<option value="${key}">${esc(title)}</option>`).join('')}
    </select>
    <select name="measure" aria-label="Measure"><option value="">All measures</option>
      ${Object.entries(measures).map(([key,title])=>`<option value="${key}">${title}</option>`).join('')}
    </select>
    <select name="rating" aria-label="Expert rating"><option value="">All ratings</option>
      ${ratings.map(r=>`<option>${r}</option>`).join('')}
      <option value="unlinked">No linked rating</option>
    </select>
    <div class="filter-summary">${btn('clear-filters','Clear filters','','hidden')}<output id="${unit==='questions'?'question-count':'analysis-count'}" aria-live="polite">${total} ${unit}</output></div>
  </div>`
}
