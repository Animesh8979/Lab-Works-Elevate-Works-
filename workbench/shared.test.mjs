import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import run from './engine.mjs'
const catalog=JSON.parse(readFileSync(new URL('../neighbors.json',import.meta.url)))
const get=(q,second,minutes=120)=>run(new URLSearchParams({q,with:second,minutes}),catalog).together
test('both viewers are represented, titles are distinct and the ordering is symmetric',()=>{
 const a=get('Dangal','Mary Kom'),b=get('Mary Kom','Dangal')
 assert.equal(a.count,8)
 assert.deepEqual(a.items.map(x=>x.id),b.items.map(x=>x.id))
 assert.equal(a.items[0].title,'Bayonet')
 for(const [i,x] of a.items.entries()){
  assert.notEqual(x.viaLeft,'Mary Kom')
  assert.notEqual(x.viaRight,'Dangal')
  assert.equal(x.weaker,Math.min(x.left,x.right))
  assert.equal(x.right,b.items[i].left)
  assert.ok(i===0||x.weaker<=a.items[i-1].weaker)
  assert.ok(x.format==='Movie'&&parseInt(x.duration)<=120&&!['Dangal','Mary Kom'].includes(x.title))
 }
})
test('unknown or repeated seeds have no recommendations',()=>{
 assert.equal(get('Dangal','no such other film').other,null)
 assert.ok(get('Dangal','Dangal').same)
 assert.equal(get('Dangal','Dangal').items.length,0)
})
