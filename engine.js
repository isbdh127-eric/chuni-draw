/* 顯示等級的 + 只用於排序，不代表譜面定數。 */
(function(root){
  const difficulties = [{key:'bas',name:'BASIC',color:'#75dc91'},{key:'adv',name:'ADVANCED',color:'#ffc76c'},{key:'exp',name:'EXPERT',color:'#ff858f'},{key:'mas',name:'MASTER',color:'#c19bff'},{key:'ult',name:'ULTIMA',color:'#ff739e'}];
  function rank(level){return Number.parseInt(level,10)+(String(level).includes('+')?0.5:0);}
  function normalize(songs,details={}){const seen=new Set();const charts=[];for(const s of songs){if(s.we_kanji)continue;for(const d of difficulties){const level=String(s['lev_'+d.key]||'');if(!/^\d+\+?$/.test(level))continue;const key=s.id+':'+d.key;if(seen.has(key))continue;seen.add(key);const detail=details[key]||{};charts.push({key,constant:Number.isFinite(detail.constant)?detail.constant:null,videoId:/^[\w-]{11}$/.test(detail.videoId||'')?detail.videoId:null,videoSpeed:['9.0','8.0'].includes(detail.speed)?detail.speed:null,songId:String(s.id),title:s.title,artist:s.artist,genre:s.catname,image:/^[a-f0-9]+\.jpg$/i.test(s.image||'')?s.image:null,difficulty:d.name,level,color:d.color,rank:rank(level)});}}return charts;}
  function filter(charts,settings,history=[]){const used=new Set(history.map(x=>x.songId));const query=settings.query.trim().toLocaleLowerCase();return charts.filter(c=>settings.difficulties.includes(c.difficulty)&&c.rank>=rank(settings.min)&&c.rank<=rank(settings.max)&&(!settings.genre||settings.genre===c.genre)&&(!query||(c.title+' '+c.artist).toLocaleLowerCase().includes(query))&&(!settings.unique||!used.has(c.songId)));}
  function pick(pool,random=Math.random){return pool.length?pool[Math.floor(random()*pool.length)]:null;}
  // Mate Random 的各 Track 顯示等級；曲庫仍使用國際版資料。
  const courses=[{id:'1',name:'Class 1（Ⅰ）',levels:['10','10+','11']},{id:'2',name:'Class 2（Ⅱ）',levels:['11+','12','12+']},{id:'3',name:'Class 3（Ⅲ）',levels:['12+','13','13+']},{id:'4',name:'Class 4（Ⅳ）',levels:['13+','14','14+']},{id:'5',name:'Class 5（Ⅴ）',levels:['14','14+','15']},{id:'infinity',name:'Class ∞',levels:['14+','15','15+']}];
  function coursePools(charts,course,history=[],unique=true){const used=new Set(unique?history.map(c=>c.songId):[]);return course.levels.map(level=>charts.filter(c=>c.level===level&&!used.has(c.songId)));}
  function courseDraw(pools,unique=true,random=Math.random){
    if(pools.length!==3||pools.some(p=>!p.length))return null;
    const candidates=pools.map(pool=>{const copy=[...pool];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;});
    const selected=[];const used=new Set();
    function choose(track){if(track===3)return true;for(const c of candidates[track]){if(unique&&used.has(c.songId))continue;selected.push(c);if(unique)used.add(c.songId);if(choose(track+1))return true;selected.pop();if(unique)used.delete(c.songId);}return false;}
    return choose(0)?selected:null;
  }
  function videoLink(c){return /^[\w-]{11}$/.test(c.videoId||'')?'https://www.youtube.com/watch?v='+c.videoId:'https://www.youtube.com/@chunithm_humen/search?query='+encodeURIComponent(c.title+' '+c.difficulty+' 9.0');}
  const api={videoLink,courses,coursePools,courseDraw,difficulties,rank,normalize,filter,pick};root.ChuniEngine=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
