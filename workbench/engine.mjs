// The same index drives search, history and the "why" explanation.
function normalize(value) {
 return value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[’'".!?¡¿:()\-–—]/g,'').replace(/\s+/g,' ').trim()
}
const keys = new WeakMap()
// Prefer a direct recommendation. When none fit, examine one more edge from
// each neighbour. Multiple paths to one title compete on their weaker edge.
function runtimePicks(catalog,seed,direct,describe,limit,indexOnly=false,skip=new Set()) {
 const seen=new Map(), first=new Set(direct.map(r=>r.id))
 function consider(id,score,via=null){
  if(skip.has(id)||id===seed.id || via && first.has(id))return
  const row=describe(id)
  const match=/^([1-9]\d{0,2}) min$/.exec(row.duration)
  if(row.format!=='Movie' || !match || Number(match[1])>limit)return
  const ranking=via ? Math.min(via.score,score) : score
  const prev=seen.get(id)
  if(prev && (prev.score>ranking || (prev.score===ranking && (prev.via?.id??-1)<=(via?.id??-1))))return
  seen.set(id,{...row,minutes:Number(match[1]),score:ranking,
   shared:row.genres.filter(g=>seed.genres.includes(g)),via:via?{title:via.title,id:via.id,first:via.score,second:score}:null})
 }
 for(const r of direct)consider(r.id,r.score)
 for(const r of direct)for(const [id,score] of catalog[r.id][1])consider(id,score,r)
 if(indexOnly)return seen
 const ranked=[...seen.values()].sort((a,b)=>Number(!!a.via)-Number(!!b.via)||b.score-a.score||b.shared.length-a.shared.length||a.id-b.id)
 // Rank pairs before truncating the single-film view. Maximize the weaker
 // match first, then the stronger match. IDs break exact ties deterministically.
 const pairs=[]
 for(let i=0;i<ranked.length;i++)for(let j=i+1;j<ranked.length;j++){
   const a=ranked[i], b=ranked[j], minutes=a.minutes+b.minutes+10
   if(minutes>limit || normalize(a.title)===normalize(b.title))continue
   const common=a.genres.filter(g=>b.genres.includes(g))
   pairs.push({first:a,second:b,minutes,common,low:Math.min(a.score,b.score),high:Math.max(a.score,b.score)})
 }
 pairs.sort((a,b)=>b.low-a.low||b.high-a.high||b.common.length-a.common.length||
   a.first.id-b.first.id||a.second.id-b.second.id)
 return {limit,count:ranked.length,items:ranked.slice(0,6),double:pairs.slice(0,3)}
}
export default function run(q,catalog){
 const allowed=['q','id','minutes','with','withId','skip']
 if([...q.keys()].some(k=>!allowed.includes(k)||q.getAll(k).length!==1))throw Error('Unexpected or repeated filter.')
 const raw=q.get('skip')||''
 if(raw&&!/^(0|[1-9]\d{0,4})(,(0|[1-9]\d{0,4})){0,49}$/.test(raw))throw Error('Use up to 50 catalogue IDs.')
 const skipped=raw?raw.split(',').map(Number):[],skip=new Set(skipped)
 if(skip.size!==skipped.length||skipped.some(id=>id>=catalog.length))throw Error('Check the skipped titles.')
 const budget=q.get('minutes')||''
 if(budget && !/^(?:60|90|120|150|180|240)$/.test(budget))throw Error('Select a supported runtime.')
 const other=(q.get('with')||'').trim()
 if(other.length>256)throw Error('Use up to 256 characters per title.')
 const term=(q.get('q')||'').trim()
 if(term.length>256)throw Error('Use up to 256 characters.')
 if(!term)throw Error('Type a title')
 const key=normalize(term)||term.toLowerCase()
 if(!keys.has(catalog))keys.set(catalog,catalog.map(([t])=>normalize(t)||t.toLowerCase()))
 const names=keys.get(catalog), ids=[]
 for(let i=0;i<names.length;i++){
  const name=names[i]
  if(name.includes(key))ids.push([i,catalog[i][0].toLowerCase()===term.toLowerCase()?0:name===key?1:name.startsWith(key)?2:3])
 }
 const describe=id=>{
  const [title,,[format='',year='',duration='',genres='']=[]]=catalog[id]
  return {id,title,format,year,duration,genres:genres.split(',').map(x=>x.trim()).filter(Boolean)}
 }
 const results=ids.sort((a,b)=>a[1]-b[1]).slice(0,12).map(([i])=>describe(i))
 const chosen=q.get('id')
 if(chosen&&!ids.some(([i])=>String(i)===chosen))throw Error('Title and ID do not match. Search again.')
 const selected=chosen?describe(Number(chosen)):results[0]
 if(chosen&&!results.some(x=>x.id===selected.id))results[results.length-1]=selected
 const matches=selected?catalog[selected.id][1].map(([id,score])=>{
   const row=describe(id)
   return {...row,score,shared:row.genres.filter(g=>selected.genres.includes(g)),
    mutual:catalog[id][1].some(([other])=>other===selected.id)}
 }):[]
 const timed=selected && budget ? runtimePicks(catalog,selected,matches,describe,Number(budget),false,skip) : null
 let together=null
 if(other&&selected){
   const target=normalize(other)||other.toLowerCase()
   const candidates=[]
   names.forEach((name,i)=>{if(name===target)candidates.push(describe(i))})
   const partner=q.get('withId')
   if(partner&&!candidates.some(row=>String(row.id)===partner))throw Error('Select the second title again.')
   const second=partner?Number(partner):candidates.length===1?candidates[0].id:-1
   together={candidates,other:second<0?null:describe(second),same:second===selected.id,items:[],count:0}
   if(second>=0&&second!==selected.id){
     const direct=catalog[second][1].map(([id,score])=>({...describe(id),score}))
     const ceiling=Number(budget)||Infinity
     const left=runtimePicks(catalog,selected,matches.filter(x=>x.id!==second),describe,ceiling,true,skip)
     const right=runtimePicks(catalog,together.other,direct.filter(x=>x.id!==selected.id),describe,ceiling,true,skip)
     const choices=[]
     for(const [id,a] of left){
       const b=right.get(id)
       if(!b||id===second||id===selected.id)continue
       choices.push({...describe(id),left:a.score,right:b.score,
         viaLeft:a.via?.title||null,viaRight:b.via?.title||null,
         weaker:Math.min(a.score,b.score),stronger:Math.max(a.score,b.score)})
     }
     choices.sort((a,b)=>b.weaker-a.weaker||b.stronger-a.stronger||a.id-b.id)
     together.count=choices.length
     together.items=choices.slice(0,6)
   }
 }
 return {results,total:ids.length,selected:selected?.title||null,seed:selected||null,matches:matches.filter(x=>!skip.has(x.id)),timed,together}
}
