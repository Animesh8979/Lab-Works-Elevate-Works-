import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import run from './engine.mjs'
const index=JSON.parse(readFileSync(new URL('../neighbors.json',import.meta.url)))
const search=(q,id='')=>run(new URLSearchParams({q,id}),index)
assert.equal(index.length,5967)
assert.equal(search('SÁCRÉD GAMES').seed.title,'Sacred Games')
assert.equal(search('dark').seed.year,'2020')
assert.equal(search('ROMA').seed.duration,'135 min')
assert.equal(search('Zz8xk73').seed,null)
assert.throws(()=>search(''))
assert.throws(()=>search('a'.repeat(257)))
assert.ok(search('the').total>12)
for(const q of ['Dark','Roma','Sacred Games','The Crown','Stranger Things','Delhi Crime']){
 const {seed,matches}=search(q)
 assert.equal(matches.length,6)
 for(const m of matches){
  assert.equal(m.mutual,index[m.id][1].some(([i])=>i===seed.id))
  assert.deepEqual(m.shared,m.genres.filter(g=>seed.genres.includes(g)))
  assert.equal(search(m.title,m.id).seed.id,m.id)
 }
}
for(const [i,[title,links,meta]] of index.entries()){
 assert.equal(links.length,6)
 assert.ok(meta.length===4 && meta[3])
 assert.ok(new Set(links.map(([id])=>id)).size===6)
 let high=1
 for(const [id,score] of links){
  assert.ok(i!==id && index[id][0].toLowerCase()!==title.toLowerCase())
  assert.ok(score>0 && score<=high)
  high=score
 }
}
console.log('Passed metadata and edge checks for',index.length,'seeds, plus search, reciprocal links, filters and round trips.')
