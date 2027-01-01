// Save only catalogue references, never a free-text search history.
export default function checkpoint(data){
 const {seed,partner=null,minutes='',hidden=[]}=data??{}
 const id=n=>Number.isInteger(n)&&n>=0&&n<5967
 if(!id(seed)||partner!==null&&(!id(partner)||partner===seed)||
    !['','60','90','120','150','180','240'].includes(minutes)||!Array.isArray(hidden)||
    hidden.length>50||!hidden.every(id)||new Set(hidden).size!==hidden.length)
    throw Error('Select valid, distinct titles and up to 50 exclusions.')
 return {seed,partner,minutes,hidden:[...hidden]}
}
