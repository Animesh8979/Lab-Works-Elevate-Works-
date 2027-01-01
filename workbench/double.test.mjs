import {test} from 'node:test'
import assert from 'node:assert/strict'
import run from './engine.mjs'
const film=(title,m)=>[title,[],['Movie','2001',m+' min','Drama']]
const db=[['Root',[[1,.9],[2,.8],[3,.6],[4,.7],[5,.5],[6,.4],[7,.3]]],
 film('A',130),film('B',90),film('C',77),film('D',80),film('E',140),film('F',160),film('G',40)]
const get=minutes=>run(new URLSearchParams({q:'Root',minutes}),db).timed.double
test('weaker match wins, interval is included, hidden seventh pick still pairs',()=>{
 const pairs=get(180)
 assert.deepEqual([pairs[0].first.title,pairs[0].second.title,pairs[0].minutes],['B','D',180])
 assert.ok(get(150).some(p=>p.second.id===7))
 assert.equal(get(120).length,0)
 assert.equal(get(240)[0].minutes,230)
})
test('never pairs alternate spellings of the same title',()=>{
 db[4][0]='B!'
 assert.deepEqual(get(180).map(p=>[p.first.title,p.second.title])[0],['B','C'])
})
