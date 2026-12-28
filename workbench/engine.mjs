// The same index drives search, history and the "why" explanation.
function normalize(value) {
 return value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[’'".!?¡¿:()\-–—]/g,'').replace(/\s+/g,' ').trim()
}
const keys = new WeakMap()
export default function run(q,catalog){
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
 const selected=results.find(x=>String(x.id)===q.get('id'))||results[0]
 const matches=selected?catalog[selected.id][1].map(([id,score])=>{
   const row=describe(id)
   return {...row,score,shared:row.genres.filter(g=>selected.genres.includes(g)),
    mutual:catalog[id][1].some(([other])=>other===selected.id)}
 }):[]
 return {results,total:ids.length,selected:selected?.title||null,seed:selected||null,matches}
}
