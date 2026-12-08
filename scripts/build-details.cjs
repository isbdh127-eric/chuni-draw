const fs=require('fs');
function decode(s){return String(s||'').replace(/<[^>]*>/g,'').replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>String.fromCodePoint(n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n))).replace(/&(amp|quot|apos|lt|gt|nbsp);/g,(_,n)=>({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '})[n]);}
function norm(s){return decode(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');}
const dir=process.env.CHUNI_OUTPUT_DIR||'',songs=JSON.parse(fs.readFileSync(dir+'music.json','utf8'));
const html=fs.readFileSync('.cache/qman.html','utf8');
const rx=/<div class="levconst"><span>([\d.]+)<\/span>|<img src="https:\/\/image\.chunisupport\.net\/jackets\/chunithm\/([a-f0-9]+)\.webp" class="(bas|adv|exp|mas|ult)"[^>]*><div class="titleblock"><span>(.*?)<\/span>/gs;
let constant=null,m;const constants=new Map();while((m=rx.exec(html))){if(m[1])constant=Number(m[1]);else if(constant!==null){const key=m[2]+':'+m[3];const list=constants.get(key)||[];list.push({constant,title:decode(m[4])});constants.set(key,list);}}
const source=[];for(const n of fs.readdirSync('.cache/humen-json')){const raw=fs.readFileSync('.cache/humen-json/'+n,'utf8').replace(/^\uFEFF/,'');if(!raw.trim().startsWith('[')){console.log('No song JSON:',n);continue;}const a=JSON.parse(raw);if(Array.isArray(a))source.push(...a);}
const index=new Map();for(const s of source){const key=norm(s.title);const list=index.get(key)||[];list.push(s);index.set(key,list);}
const diffs={bas:'bsc',adv:'adv',exp:'exp',mas:'mst',ult:'ult'},extras={};let nc=0,nv=0,n9=0,ambiguous=0;const unmatched=[];
for(const s of songs){if(s.we_kanji)continue;for(const [d,v]of Object.entries(diffs)){if(!s['lev_'+d])continue;const item={};
 const cs=(constants.get(String(s.image).replace(/\.jpg$/i,'')+':'+d)||[]).filter(c=>norm(c.title)===norm(s.title));const values=[...new Set(cs.map(c=>c.constant))];if(values.length===1){item.constant=values[0];nc++;}
 let candidates=index.get(norm(s.title))||[];const exact=x=>decode(x).normalize('NFKC').trim();const exactTitle=candidates.filter(c=>exact(c.title)===exact(s.title));if(exactTitle.length)candidates=exactTitle;const exactArtist=candidates.filter(c=>norm(c.artist)===norm(s.artist));if(exactArtist.length)candidates=exactArtist;const available=candidates.flatMap(c=>{const yt=c.youtube||{};const high=yt[v+'2'],low=yt[v+'1'];return /^[\w-]{11}$/.test(high||'')?[{id:high,speed:'9.0'}]:/^[\w-]{11}$/.test(low||'')?[{id:low,speed:'8.0'}]:[];});
 const high=available.filter(a=>a.speed==='9.0');const choices=high.length?high:available;const ids=[...new Set(choices.map(a=>a.id))];
 if(ids.length===1){item.videoId=ids[0];item.speed=choices[0].speed;nv++;if(item.speed==='9.0')n9++;}else if(ids.length>1)ambiguous++;
 if(Object.keys(item).length)extras[s.id+':'+d]=item;else if(d==='mas')unmatched.push(s.title);
 }}
if(nc===0||nv===0)throw Error('No matching constants or videos; refusing empty update');
fs.writeFileSync(dir+'chart-details.js','window.CHUNI_DETAILS = '+JSON.stringify(extras)+';\n');
const stats={constantCharts:nc,videoCharts:nv,speed9Charts:n9,ambiguous,sourceSongs:source.length,unmatchedMaster:unmatched.slice(0,15)};fs.writeFileSync('.cache/details-stats.json',JSON.stringify(stats,null,2));console.log(stats);


