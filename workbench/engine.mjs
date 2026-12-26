export default function run(q,catalog){
 const query=(q.get('q')||'').trim().toLowerCase().slice(0,256)
 if(!query)throw Error('Type a title')
 const names=[]
 for(let i=0;i<catalog.length;i++){
  const name=catalog[i][0].toLowerCase()
  if(name.includes(query))names.push([i,name===query?0:name.startsWith(query)?1:2])
 }
 const results=names.sort((a,b)=>a[1]-b[1]).slice(0,12).map(([i])=>({id:i,title:catalog[i][0]}))
 const selected=results.find(x=>String(x.id)===q.get('id'))||results[0]
 return {results,selected:selected?.title||null,matches:selected?catalog[selected.id][1].map(([i,score])=>({title:catalog[i][0],score})):[]}
}
