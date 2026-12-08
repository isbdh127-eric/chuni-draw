const fs=require('fs'),assert=require('node:assert/strict');const E=require('../engine.js');const p='';const text=fs.readFileSync(p+'chart-details.js','utf8');const details=JSON.parse(text.replace(/^window\.CHUNI_DETAILS = /,'').trim().replace(/;$/,''));const raw=JSON.parse(fs.readFileSync(p+'music.json','utf8'));const charts=E.normalize(raw,details);
assert(charts.length>0);assert(charts.some(c=>Number.isFinite(c.constant)));
const find=(title,difficulty)=>charts.find(c=>c.title===title&&c.difficulty===difficulty);
assert.equal(find('Contrapasso -inferno-','MASTER').videoId,'u4oGmteWapU');assert.equal(find('Contrapasso -inferno-','MASTER').videoSpeed,'9.0');assert.equal(find('Contrapasso -inferno-','EXPERT').videoId,'4mNV7cGShpk');assert.equal(find('Contrapasso -inferno-','EXPERT').videoSpeed,'8.0');
assert.equal(find('FLOWER','MASTER').videoId,'PLSPNlqZIFA');assert.equal(find('Flower','MASTER').videoId,'wtjvBAukKTY');assert.notEqual(find('FLOWER','MASTER').videoId,find('Flower','MASTER').videoId);
assert(charts.filter(c=>c.videoId).every(c=>/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(E.videoLink(c))));
const missing=charts.find(c=>!c.videoId);const url=new URL(E.videoLink(missing));assert.equal(url.hostname,'www.youtube.com');assert.equal(url.pathname,'/@chunithm_humen/search');assert.equal(url.searchParams.get('query'),missing.title+' '+missing.difficulty+' 9.0');
const malformed=E.normalize([raw[0]],{[raw[0].id+':mas']:{constant:'?',videoId:'javascript:alert(1)',speed:'12'}}).find(c=>c.difficulty==='MASTER');assert.equal(malformed.constant,null);assert.equal(malformed.videoId,null);

console.log(JSON.stringify({constants:charts.filter(c=>c.constant!==null).length,directVideos:charts.filter(c=>c.videoId).length,speed9:charts.filter(c=>c.videoSpeed==='9.0').length,fallbackSearch:charts.filter(c=>!c.videoId).length,checks:'PASS: speed preference, difficulty match, title collision, missing and invalid data'},null,2));
