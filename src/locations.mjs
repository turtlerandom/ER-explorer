// Rectangles in percent of the displayed article page [left, top, width, height].
// Page 283 is in the landscape orientation produced by tools/pages.py.
// A locator belongs to a citation and analysis, even on a shared page.
const left=(top,h)=>[7.7,top,41.7,h]
const right=(top,h)=>[51,top,41.5,h]
const wide=(top,h)=>[7.5,top,85,h]
export function regions(a,page,label){
  const q=a.questionId, id=a.id
  const hypothesis=label==='Hypothesis', method=label==='Operationalization'
  const context=label==='Context'||label==='Sample'
  const authors=label==='Authors’ interpretation'
  switch(page){
    case 2236:return [right(36,28)]
    case 2237:return [wide(34,40)]
    case 2238:
      if(context||q==='S5')return [left(7,83),right(7,27)]
      return [right(hypothesis?58:36,hypothesis?32:54)]
    case 2239:
      if(method||hypothesis){
        if(q==='S5')return [right(16,21)]
        if(q==='S3')return [left(36.5,19)]
        if(q==='S4')return [left(16,21)]
        return [left(7.5,9)]
      }
      if(q==='S1')return [left(61,30)]
      if(q==='S2')return [right(context?45:36.5,context?23:32)]
      if(q==='S3')return [id==='S3.all'?right(68,8):right(7.6,9)]
      return [right(75.5,15)]
    case 2240:
      if(authors&&q!=='S5')return [right(32.7,26)]
      if(q==='S1')return [[8,7.5,41,29]]
      if(q==='S2')return [[8,37,41,29.3]]
      if(q==='S4'||label==='Sample')return [right(7.5,19)]
      return [right(58.5,26)]
    case 2241:return [q==='S3'?wide(7.5,36):wide(48.5,36)]
    case 2242:
      if(label==='Figure')return [left(7.5,43)]
      return [q==='S2'?right(54.5,12.6):right(59.8,16.9)]
    case 1526:
      if(hypothesis)return [left(40.9,18)]
      if(context)return [left(62,23)]
      if(method){
        if(id==='R2.pooled')return [right(78,6)]
        if(q==='R1')return [left(76,19),right(8,16)]
        return [q==='R4'?right(40,22):right(23,26)]
      }
      return [right(78,6),right(id==='R2.pooled'?92.34:93.42,1.02)]
    case 1527:
      if(q==='R1')return hypothesis||context||authors?[right(24,18)]:[wide(43,51)]
      if(q==='R2')return [left(17.5,11)]
      if(q==='R3')return [left(27.5,8)]
      return [left(34.5,7),right(8,11)]
    case 1528:return [q==='R3'?[50,8,44,82]:[4,8,44,82]]
    case 1529:
      if(q==='R2')return [left(49.2,10.5)]
      if(q==='R3')return [left(59.6,14.4)]
      if(authors||hypothesis)return [left(74,21),right(8,13)]
      return [left(8,36)]
    case 279:return [left(35,37),right(35,7)]
    case 280:
      if(hypothesis)return [left(57.5,32.8)]
      if(method)return [q==='L2'?right(48,13):right(69,21)]
      return [right(10,q==='L3'||q==='L4'?60:29)]
    case 281:
      if(id==='L1.nematode')return [right(74,17)]
      return [left(69,22),right(66,8)]
    case 282:
      if(q==='L4')return [hypothesis||context||method?left(26,15):right(57.5,11.5)]
      if(q==='L3'){
        if(method)return [left(13,15)]
        return [authors?right(46,6.6):right(51,7)]
      }
      if(id==='L1.pooled')return [left(48,33)]
      if(method)return [left(7.5,6)]
      if(id==='L1.richness')return [right(23,5.5)]
      if(id==='L1.nematode')return [right(31,8)]
      return [id==='L2.nematode'?right(12,6.6):right(18,6)]
    case 283:{
      const column={'L1.prevalence':52.7,'L1.intensity':62,'L1.abundance':73.7}[id]
      return column?[41.43,56.66].flatMap(y=>[[24.35,y,13.55,1.72],[column,y,id==='L1.prevalence'?8.55:10.45,1.72]]):[wide(20,54)]
    }
    case 284:
      if(authors)return [right(81,10)]
      return [id==='L1.richness'?[13,6,36,22]:[51,50,36,23]]
    case 285:
      if(authors)return [left(22,18)]
      if(id==='L3.eye_fluke')return [[66,73,27,17]]
      return [method?wide(7,13):[29,id==='L3.hoplias'?14.94:16.54,63,1.36]]
    case 286:
      if(id==='L2.nematode'||id==='L1.nematode')return [right(47.8,15.3)]
      if(id==='L2.eye_fluke')return [left(65,15.2)]
      if(q==='L2'||q==='L1')return [left(65,25),right(7.5,23)]
      return [right(74.5,16)]
    case 287:return [left(7.2,14.4)]
    default:return []
  }
}
