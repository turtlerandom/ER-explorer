// Explain the comparison at the level at which the two records differ.
import {predictions} from './model.mjs'

const origins={
  native_range:'Only parasites recorded in the host’s native range count.',
  any:'Both retained and locally acquired parasites count.',
  local:'Shared parasites are checked for evidence of local acquisition.'
}
const comparator={
  native_competitor:'Tilapia are compared with black-belt cichlids at the same sites.',
  native_community:'The baseline combines native species living alongside the introduced fish.',
  native_predator:'Introduced peacock bass are compared with a local predatory species.',
  conspecifics:'Fish of the same species are compared across native and introduced ranges.',
  none:'This observation provides context for the proposed mechanism.'
}
export function measureNote(r){
  const key=r.O.measure
  if(r.questionId==='S4')return 'Divide recorded parasite species counts by the number of sampled populations. The native community value also accounts for the number of native host species.'
  if(r.O.unit==='population')return 'For each host species and range, divide the number of recorded parasite species by the number of contributing studies or sampled populations.'
  if(key==='species_richness'){
    const kinds=r.study==='L'?'internal parasite taxa':'parasite species'
    return r.O.unit==='sample'?'Count distinct '+kinds+' once across the whole host sample.':'Count distinct '+kinds+' on each examined fish.'
  }
  if(key==='abundance'){
    if(r.questionId==='R3')return 'Count individual parasites on each fish by organ group, including zero counts.'
    return 'Count individual parasites per examined fish, including fish with zero parasites of this kind.'
  }
  return {
    prevalence:'Divide the number of infected fish by all fish examined.',
    intensity:'Divide the total parasite count by the number of infected fish only.',
    residual_condition:'Use the difference between observed and fitted log weight at a given length.',
    relative_condition:'Divide observed weight by the weight predicted from fish length.',
    parasite_origin:'Identify how many parasite species found on tilapia in Panama came from Africa.',
    parasite_exchange:'Identify parasites shared by native and introduced fish in the same community.'
  }[key]
}
export function meaningNote(r,field){
  if(!r.code)return r.question
  if(field==='origin')return origins[r.scope.origin]
  if(field==='specificity')return r.scope.specificity==='specialists'?'Only parasites restricted to a narrow range of hosts count.':'Specialists and generalists are considered together.'
  if(field==='taxon')return r.question
  if(field==='reference'||field==='comparator')return comparator[r.comparator]
  return predictions[r.code][1]
}
export function contrast(a,b,c){
  const {meaning:m,measurement:o,context}=c.differences
  if(!a.code&&!b.code)return 'One study traces parasite origins and the other examines shared records. Neither directly tests a reduction in infestation.'
  if(!a.code||!b.code){
    const [prediction,observation]=a.code?[a,b]:[b,a]
    const question=prediction.indicator==='performance'
      ? 'One analysis asks whether infection is less strongly associated with poor body condition in introduced fish.'
      : 'One analysis asks whether introduced fish carry fewer parasites.'
    const context=observation.target==='original'?'parasite origins':'local acquisition and possible spillover'
    return question+' The other provides context about '+context+'.'
  }
  if(!m.length){
    if(o.includes('measure'))return 'Both analyses address the same '+a.code+' prediction. They measure different aspects of infestation.'
    if(o.includes('unit'))return 'The '+a.code+' prediction stays the same. Richness is summarised at different scales.'
    if(context.includes('nativeComparator'))return 'Both comparisons use a native predator as the baseline. The native species and samples differ.'
    return 'Both analyses address the same prediction. Check the study context before comparing the findings.'
  }
  if(m.includes('indicator'))return 'One analysis examines infestation. The other asks whether parasites are less harmful, using body condition as a proxy for performance.'
  if(m.includes('reference'))return 'One analysis compares the same species across ranges. The other compares introduced fish with local natives.'
  const shared='Both analyses address '+a.code+'. '
  if(m.includes('comparator'))return shared+'The local baseline changes from '+a.navigation.comparator.label.toLowerCase()+' to '+b.navigation.comparator.label.toLowerCase()+'.'
  if(m.includes('origin')){
    if(!o.length)return shared+'Richness per population stays fixed as the measure. Including newly acquired parasites changes what qualifies as release.'
    return shared+'They differ in which parasite origins count and how infestation is measured.'
  }
  if(m.includes('specificity'))return shared+'Restricting the prediction to host specialists changes which parasites count.'
  if(m.includes('taxon'))return shared+'The prediction concerns different parasite groups.'
  return 'These analyses differ in what qualifies as enemy release.'
}
