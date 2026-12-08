(() => {
'use strict';
const E=ChuniEngine,$=id=>document.getElementById(id),charts=E.normalize(window.CHUNI_SONGS,window.CHUNI_DETAILS),keys=new Map(charts.map(c=>[c.key,c]));
let history=[],lastRound=null,storageAvailable=true;
try{const saved=JSON.parse(localStorage.getItem('chuni-draw-history-v1')||'[]');if(Array.isArray(saved))history=saved.filter(k=>typeof k==='string'&&keys.has(k)).map(k=>keys.get(k));const r=JSON.parse(localStorage.getItem('chuni-draw-round-v1')||'null');if(r&&Array.isArray(r.keys)&&r.keys.every(k=>keys.has(k))){const c=E.courses.find(c=>c.id===r.courseId);if((c&&r.keys.length===3&&r.keys.every((k,i)=>keys.get(k).level===c.levels[i]))||(r.courseId==='custom'&&r.keys.length===1))lastRound=r;}}catch{storageAvailable=false;}
function save(){try{localStorage.setItem('chuni-draw-history-v1',JSON.stringify(history.map(c=>c.key)));if(lastRound)localStorage.setItem('chuni-draw-round-v1',JSON.stringify(lastRound));}catch{storageAvailable=false;}}
function node(tag,text,className){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;}
function decoded(text){const d=document.createElement('textarea');d.innerHTML=text;return d.value;}
for(const c of charts){c.title=decoded(c.title);c.artist=decoded(c.artist);}
for(const c of E.courses){const o=node('option',c.name+' · '+c.levels.join(' / '));o.value=c.id;$('course').append(o);}
const custom=node('option','自訂單曲抽選');custom.value='custom';$('course').append(custom);
for(const d of E.difficulties){const label=node('label',undefined,'diff-label');label.style.setProperty('--color',d.color);const input=node('input');input.type='checkbox';input.value=d.name;input.checked=d.key==='mas';label.append(input,node('span',d.name));$('difficulty').append(label);}
const levels=[...new Set(charts.map(c=>c.level))].sort((a,b)=>E.rank(a)-E.rank(b));
for(const id of ['min','max'])for(const l of levels){const o=node('option',l);o.value=l;$(id).append(o);}
for(const g of [...new Set(charts.map(c=>c.genre))].sort()){const o=node('option',g);o.value=g;$('genre').append(o);}
$('total').textContent=charts.length.toLocaleString('en');
function currentCourse(){return E.courses.find(c=>c.id===$('course').value);}
function settings(){return{difficulties:[...$('difficulty').querySelectorAll('input:checked')].map(x=>x.value),min:$('min').value,max:$('max').value,genre:$('genre').value,query:$('search').value,unique:$('unique').checked};}
function refresh(){
 const course=currentCourse(),s=settings();let all=[],message='';
 $('customFilters').hidden=!!course;$('courseNote').hidden=!course;$('courseRule').hidden=!course;
 if(course){
  $('courseRule').textContent=course.levels.map((l,i)=>'TRACK '+(i+1)+'：Lv. '+l).join(' ／ ');
  const pools=E.coursePools(charts,course,history,s.unique),available=E.courseDraw(pools,s.unique,()=>0)!==null;
  $('poolLabel').textContent='三首曲池';$('pool').textContent=pools.map(p=>p.length).join(' / ');$('pool').classList.add('pool-breakdown');$('draw').disabled=!available;$('draw').textContent='抽選三首 · '+course.name;
  document.querySelector('.draw-caption').textContent='依 TRACK 1～3 的指定等級各抽一首；'+(s.unique?'本輪及歷次抽選不重複歌曲。':'允許重複抽到同一首歌曲。');
  if(!available){const empty=pools.map((p,i)=>p.length?null:'TRACK '+(i+1)+'（Lv. '+course.levels[i]+'）').filter(Boolean);message=(empty.length?empty.join('、')+' 已無可抽譜面。':'無法組成三首不重複歌曲。')+'請清除紀錄或關閉不重複抽選。';}
  all=E.coursePools(charts,course,[],false).flatMap((p,i)=>p.map(c=>({...c,track:i+1})));
 }else{
  const pool=E.filter(charts,s,history);all=E.filter(charts,{...s,unique:false});$('poolLabel').textContent='目前可抽選';$('pool').textContent=pool.length.toLocaleString('en');$('pool').classList.remove('pool-breakdown');$('draw').disabled=!pool.length;$('draw').textContent='抽選下一首';document.querySelector('.draw-caption').textContent='每張符合條件的譜面，抽中機率相同。';
  message=E.rank(s.min)>E.rank(s.max)?'最低等級不能大於最高等級。':!s.difficulties.length?'請至少選擇一種譜面難度。':!all.length?'沒有符合條件的譜面，試著放寬範圍。':!pool.length?'這個範圍的歌曲都抽過了！清除紀錄或調整條件即可繼續。':'';
 }
 $('message').textContent=message||(!storageAvailable?'瀏覽器無法儲存紀錄；目前紀錄僅保留於本次頁面。':'');$('catalogCount').textContent='（'+all.length+' 張）';$('catalog').replaceChildren(...all.slice(0,100).map(c=>node('li',(c.track?'TRACK '+c.track+' · ':'')+c.title+' · '+c.difficulty+' '+c.level)));
}
function renderHistory(){const visible=history.slice(-20).reverse();$('historyCount').textContent=history.length;$('reset').disabled=!history.length;$('history').replaceChildren(...visible.map((c,i)=>{const li=node('li');li.style.setProperty('--accent',c.color);const track=node('div',undefined,'track');track.append(node('b',c.title),node('small',c.artist));li.append(node('span',String(history.length-i).padStart(2,'0'),'number'),track,node('span',c.difficulty,'badge'),node('span',c.level,'level'));return li;}));}
function jacket(c){const art=node('div',undefined,'jacket-art'),fallback=()=>art.replaceChildren(node('span','♪','jacket-placeholder'),node('small','封面暫時無法載入'));if(c.image){const img=node('img');img.alt=c.title+' 的歌曲封面';img.width=180;img.height=180;img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{img.addEventListener('error',fallback,{once:true});img.src='https://chunithm-net-eng.com/mobile/img/'+c.image;},{once:true});img.src='https://image.chunisupport.net/jackets/chunithm/'+c.image.replace(/\.jpg$/i,'.webp');art.append(img);}else fallback();const link=node('a',undefined,'jacket-link');link.href=E.videoLink(c);link.target='_blank';link.rel='noopener noreferrer';link.title=c.videoId?'觀看 '+c.difficulty+' 譜面影片'+(c.videoSpeed?' · 流速 '+c.videoSpeed:''):'尚無影片對照，搜尋此頻道的 '+c.difficulty+' 譜面';link.setAttribute('aria-label',c.title+' · '+link.title);link.append(art);return link;}
function videoAction(c){const link=node('a',c.videoId?'觀看譜面'+(c.videoSpeed?' · 流速 '+c.videoSpeed:''):'搜尋譜面影片（暫無對照）','video-action');link.href=E.videoLink(c);link.target='_blank';link.rel='noopener noreferrer';return link;}
function show(selected,course){const result=$('result');result.replaceChildren();result.classList.toggle('course-result',!!course);$('resultHeading').textContent=course?course.name+' · 三首挑戰':'本次挑戰';selected.forEach((c,i)=>{const card=course?node('article',undefined,'track-card'):result;card.style.setProperty('--accent',c.color);if(course)card.append(node('span','TRACK '+(i+1),'track-label'));card.append(jacket(c),node('span',c.difficulty+' · Lv. '+c.level,'badge'),node('div',c.constant===null?'日版參考定數：暫無資料':'日版參考定數 '+c.constant.toFixed(1),'chart-constant'),videoAction(c),node('h3',c.title),node('div',c.artist,'muted'),node('span',c.genre,'category'));if(course)result.append(card);});result.classList.remove('reveal');void result.offsetWidth;result.classList.add('reveal');}
function empty(){const c=currentCourse();$('result').classList.remove('course-result');$('resultHeading').textContent=c?c.name+' · 三首挑戰':'本次挑戰';const art=node('div','?','empty-art');art.setAttribute('aria-hidden','true');$('result').replaceChildren(art,node('p',c?'THREE TRACKS. ONE CHALLENGE.':'READY WHEN YOU ARE','eyebrow'),node('h3',c?'三首歌曲，一次挑戰。':'今天，來點不一樣的。'),node('p',c?'選好段位，抽出你的挑戰曲單。':'選好範圍，按下抽選開始挑戰。','muted'));}
function changeCourse(){refresh();empty();}
function defaults(){$('course').value='1';$('min').value='13';$('max').value='14+';$('genre').value='';$('search').value='';$('unique').checked=true;for(const input of $('difficulty').querySelectorAll('input'))input.checked=input.value==='MASTER';changeCourse();}
$('draw').addEventListener('click',()=>{const c=currentCourse(),s=settings(),selected=c?E.courseDraw(E.coursePools(charts,c,history,s.unique),s.unique):[E.pick(E.filter(charts,s,history))];if(!selected||selected.some(x=>!x)){refresh();return;}history.push(...selected);lastRound={courseId:c?c.id:'custom',keys:selected.map(c=>c.key)};save();show(selected,c);renderHistory();refresh();});
$('reset').addEventListener('click',()=>{history=[];lastRound=null;try{localStorage.removeItem('chuni-draw-round-v1');}catch{storageAvailable=false;}save();renderHistory();refresh();empty();});$('defaults').addEventListener('click',defaults);$('course').addEventListener('change',changeCourse);
for(const id of ['difficulty','min','max','genre','unique'])$(id).addEventListener('change',refresh);$('search').addEventListener('input',refresh);
defaults();renderHistory();if(lastRound){$('course').value=lastRound.courseId;refresh();show(lastRound.keys.map(k=>keys.get(k)),currentCourse());}
})();
