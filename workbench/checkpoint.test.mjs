import test from 'node:test'
import assert from 'node:assert/strict'
import checkpoint from './checkpoint.mjs'
test('references preserve two different editions without retaining query text',()=>{
 const state={seed:124,partner:125,minutes:'120',hidden:[1,2]}
 assert.deepEqual(checkpoint({...state,q:'not saved',history:['not saved']}),state)
})
test('only existing IDs and unique exclusions are permitted',()=>{
 for(const patch of [{seed:-1},{seed:5967},{partner:1},{hidden:[6,6]},{hidden:[0,6000]},{minutes:'35'}])
   assert.throws(()=>checkpoint({seed:1,...patch}))
})
