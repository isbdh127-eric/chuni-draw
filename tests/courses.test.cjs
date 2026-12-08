const assert=require('node:assert/strict');const fs=require('fs');const E=require('../engine.js');
const charts=E.normalize(JSON.parse(fs.readFileSync('music.json','utf8')));
const rules=[['10','10+','11'],['11+','12','12+'],['12+','13','13+'],['13+','14','14+'],['14','14+','15'],['14+','15','15+']];
assert.deepEqual(E.courses.map(c=>c.levels),rules);
for(const course of E.courses){
 const pools=E.coursePools(charts,course);
 assert(pools.every(p=>p.length));
 for(let i=0;i<100;i++){const result=E.courseDraw(pools);assert.equal(result.length,3);assert.deepEqual(result.map(c=>c.level),course.levels);assert.equal(new Set(result.map(c=>c.songId)).size,3);}
 const first=E.courseDraw(pools),second=E.courseDraw(E.coursePools(charts,course,first,true));assert(second.every(c=>!first.some(x=>x.songId===c.songId)));
 assert.equal(E.courseDraw(E.coursePools(charts,course,charts,true)),null);
 assert(E.courseDraw(E.coursePools(charts,course,charts,false),false));
 console.log(course.name+': '+course.levels.join(' / ')+'; pools '+pools.map(p=>p.length).join('/'));
}
const a={songId:'a'},b={songId:'b'},c={songId:'c'};
assert.equal(E.courseDraw([[a],[a],[c]],true),null);
assert.deepEqual(E.courseDraw([[a],[a],[c]],false,()=>0),[a,a,c]);
assert.deepEqual(E.courseDraw([[a,b],[a],[c]],true,()=>0.999),[b,a,c]);
assert.equal(E.courseDraw([[a],[],[c]]),null);
const custom={difficulties:['MASTER'],min:'13',max:'14+',genre:'',query:'',unique:true};assert(E.filter(charts,custom).length>0);
assert(charts.every(c=>c.image));
console.log('PASS: 600 course draws, exact slot levels, uniqueness, exhausted pools, backtracking, custom draw and cover data.');
