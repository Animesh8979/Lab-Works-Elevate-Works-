import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import run from './engine.mjs'
const catalog=JSON.parse(readFileSync(new URL('../neighbors.json',import.meta.url)))
const get=(q,minutes,db=catalog)=>run(new URLSearchParams({q,minutes}),db)
test('direct picks lead, cycles drop and the strongest valid path wins',()=>{
 const film=['Movie','2020','90 min','Drama']
 const db=[
  ['Start',[[1,.9],[2,.6],[3,.1]],['TV Show','2019','1 Season','Drama']],
  ['Bridge A',[[4,.5],[0,.7],[3,.99]],['Movie','2019','180 min','Comedy']],
  ['Bridge B',[[4,.9]],['TV Show','2021','2 Seasons','Drama']],
  ['Direct',[],film],['Target',[],film]
 ]
 const data=get('Start','90',db).timed
 assert.deepEqual(data.items.map(r=>r.id),[3,4])
 assert.equal(data.items[0].via,null)
 assert.equal(data.items[1].via.title,'Bridge B')
 assert.equal(data.items[1].score,.6)
 assert.equal(get('Start','60',db).timed.count,0)
 assert.throws(()=>get('Start','60abc',db))
})
test('every catalog seed respects runtime, excludes itself and retains verifiable edges',()=>{
 let indirect=0, served=0, directOnly=0
 for (let i=0;i<catalog.length;i++) {
  const q=new URLSearchParams({q:catalog[i][0],id:i,minutes:'90'})
  const {seed,timed,matches}=run(q,catalog)
  assert.equal(seed.id,i)
  if(timed.items.length)served++
  if(matches.some(m=>m.format==='Movie' && /^\d+ min$/.test(m.duration) && parseInt(m.duration)<=90))directOnly++
  assert.equal(new Set(timed.items.map(r=>r.id)).size,timed.items.length)
  for(const r of timed.items){
   assert.notEqual(r.id,i)
   assert.equal(r.format,'Movie')
   assert.ok(r.minutes>0&&r.minutes<=90)
   if(r.via){
    indirect++
    assert.ok(matches.some(m=>m.id===r.via.id&&m.score===r.via.first))
    assert.ok(catalog[r.via.id][1].some(([j,score])=>j===r.id&&score===r.via.second))
    assert.equal(r.score,Math.min(r.via.first,r.via.second))
   }else assert.ok(matches.some(m=>m.id===r.id))
  }
 }
 assert.ok(indirect>0)
 assert.ok(served>directOnly)
 console.log({catalog:catalog.length,served,directOnly,indirect})
})
