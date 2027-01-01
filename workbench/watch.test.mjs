import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import run from './engine.mjs'
const db=JSON.parse(readFileSync(new URL('../neighbors.json',import.meta.url)))
const search=opts=>run(new URLSearchParams(opts),db)
test('ambiguous editions are never silently selected for the second viewer',()=>{
 const opts={q:'Dangal',with:'A Love So Beautiful'}
 const result=search(opts).together
 assert.deepEqual(result.candidates.map(x=>x.year),['2017','2020'])
 assert.equal(result.other,null)
 assert.equal(search({...opts,withId:'125'}).together.other.year,'2020')
 assert.throws(()=>search({...opts,withId:'77'}))
 assert.throws(()=>search({...opts,id:'77'}))
})
test('skip before truncation across shared, direct, timed and double-feature rankings',()=>{
 const opts={q:'Dangal',with:'Mary Kom',minutes:120}
 const a=search(opts).together
 const b=search({...opts,skip:a.items[0].id}).together
 assert.equal(b.count,a.count-1)
 assert.equal(b.items.length,6)
 assert.equal(b.items[0].id,a.items[1].id)
 const solo={q:'Roma',minutes:180}
 const id=search(solo).timed.double[0].first.id
 const result=search({...solo,skip:id})
 assert.ok(![...result.matches,...result.timed.items,...result.timed.double.flatMap(x=>[x.first,x.second])].some(x=>x.id===id))
 for(const skip of ['1,1','-1','5967','1e2',Array(51).fill(1).join(',')])assert.throws(()=>search({...opts,skip}))
})
