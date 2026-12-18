const $=id=>document.getElementById(id);
const names='立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ');
const season=['春','夏','秋','冬'];
const starts=[[2,4],[2,19],[3,6],[3,21],[4,5],[4,20],[5,6],[5,21],[6,6],[6,21],[7,7],[7,23],[8,8],[8,23],[9,8],[9,23],[10,8],[10,23],[11,7],[11,22],[12,7],[12,22],[1,6],[1,20]];
const clues=[
 '东风解冻 梅花 春风','蛰虫始振 春雨','桃始华 桃花 春雷','玄鸟至 燕子 春分','桐始华 柳绿 春雨','萍始生 谷雨',
 '蝼蝈鸣 蛙鸣','麦秋至 麦苗','螳螂生 麦收','鹿角解 夏至','温风至 炎热','土润 暑热',
 '凉风至 秋风','天地始肃 凉爽','白露 露水','秋分 落叶','寒露 露水','霜降 薄霜 黄叶',
 '水始冰 寒风','小雪 飘雪','大雪 积雪','冬至 日短','雁北乡 寒冷','冰厚 大寒'];
let current=0, exploring=false, playing=null, chartIndex=0, table=false, playIndex=0;
const visited=new Set(), charts=['太阳黄经','七十二候','农时矩阵','物候分类','文化关系','古籍时间轴'];
const points=['植物','动物','气象','农事'];
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
function button(txt,fn,active){let b=el('button',txt,active?'active':'');b.type='button';b.onclick=fn;return b}
function showDialog(title,body){$('dialogBody').replaceChildren(el('h2',title),el('p',body));$('dialog').showModal()}
$('close').onclick=()=>$('dialog').close();
function page(id){document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!==id);document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===id));window.scrollTo({top:0,behavior:'smooth'});if(id==='atlas')renderChart();if(id==='farm')farm();if(id==='culture')archive();if(id==='observe')records();if(id==='play')renderPlay()}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>page(b.dataset.page));
document.querySelector('.brand').onclick=e=>{e.preventDefault();page('home')};
function todayIndex(){let d=new Date(), m=d.getMonth()+1, day=d.getDate(), index=21;starts.forEach(([a,b],i)=>{if(a===1&&m!==1)return;if(a<m||a===m&&b<=day)index=i});return index}
function select(i){current=(i+24)%24;visited.add(current);renderHome();renderChart();farm()}
function renderHome(){
 $('heroTerm').textContent=names[current]+' · '+season[Math.floor(current/6)]+'季';
 $('timeline').value=current;
 $('seasons').replaceChildren(...season.map((s,i)=>button(s+'季',()=>select(i*6),Math.floor(current/6)===i)));
 $('terms').replaceChildren(...names.map((n,i)=>button(n,()=>select(i),i===current)));
 $('progress').textContent='已探索 '+visited.size+' / 24 个节气';
 $('hotspots').replaceChildren(...points.map(p=>button('◆ '+p,()=>{let card=$('knowledgeCard');card.hidden=false;card.replaceChildren(el('h3',names[current]+' · '+p),el('p',p==='农事'?'查看传统农事与地域差异。':'相关线索：'+clues[current].split(' ').join('、'),''),button('查看节气图谱 →',()=>page('atlas')))})));
 $('summaries').replaceChildren(...charts.map((n,i)=>{let b=button('',()=>{chartIndex=i;page('atlas')});b.className='summary-card';b.append(el('h3',n),el('small',names[current]+' · 查看图谱 →'));return b}));
}
$('explore').onclick=()=>{$('scrollPanel').scrollIntoView({behavior:'smooth'})};
$('timeline').oninput=e=>select(+e.target.value);
$('exploration').onclick=()=>{exploring=!exploring;$('exploration').textContent=exploring?'关闭探索':'探索模式';$('hotspots').style.display=exploring?'flex':'none'};
$('hotspots').style.display='none';
function stop(){clearInterval(playing);playing=null;$('auto').textContent='▶ 播放'}
function start(){stop();playing=setInterval(()=>select(current+1),+$('speed').value);$('auto').textContent='Ⅱ 暂停'}
$('auto').onclick=()=>playing?stop():start();$('speed').onchange=()=>{if(playing)start()};
document.querySelectorAll('.examples button').forEach(b=>b.onclick=()=>{$('vibeText').value=b.textContent;$('vibeForm').requestSubmit()});
$('vibeForm').onsubmit=e=>{
 e.preventDefault();let q=$('vibeText').value.trim();if(!q)return;
 let tokens=q.match(/桃花|燕子|春雨|落叶|薄霜|霜降|春雷|麦收|飘雪|露水|秋风|春风|寒风|冰|雪|雨|霜|花|叶|蛙|燕|麦|热|冷|春|夏|秋|冬/g)||[q];
 let results=names.map((n,i)=>{let hits=tokens.filter(t=>(n+' '+clues[i]).includes(t));let date=$('vibeDate').value;let near=date&&Math.abs(i-todayIndex())<2?1:0;return {i,hits,score:Math.min(100,Math.round(hits.length/Math.max(tokens.length,1)*85+near*10))}}).sort((a,b)=>b.score-a.score).slice(0,3);
 let box=$('matches');box.replaceChildren(el('p','线索匹配结果 · 分数为相似度，地域与日期仅供参考。','muted'));
 results.forEach(r=>{let c=el('div',undefined,'match-card');c.append(el('h3',names[r.i]+' · '+r.score+' 分'),el('p','依据：'+(r.hits.join('、')||'暂无直接匹配')),el('div',undefined,'bar'));c.lastChild.append(el('i'));c.lastChild.firstChild.style.width=r.score+'%';c.append(button('定位长卷',()=>{select(r.i);$('scrollPanel').scrollIntoView({behavior:'smooth'})}));box.append(c)});
};
function renderChart(){
 document.querySelectorAll('.filter').forEach(n=>n.textContent='当前筛选 · '+names[current]+'　|　'+($('province').value||'全国'));
 $('chartTabs').replaceChildren(...charts.map((c,i)=>button(c,()=>{chartIndex=i;table=false;renderChart()},i===chartIndex)));
 let box=$('chart');box.replaceChildren(el('h3',charts[chartIndex]+' · '+names[current]));
 let rows=chartIndex===0?names.map((n,i)=>[n,(315+i*15)%360+'°']):chartIndex===1?['初候','二候','三候'].map((n,i)=>[n,clues[current].split(' ')[i]||'待补充出处']):chartIndex===2?['播种','田间管理','收获','储藏'].map(n=>[n,'传统农事 · 待校订']):chartIndex===3?points.map(n=>[n,'线索分类']):chartIndex===4?[[names[current],'物候'],['物候','农事'],['农事','典籍']]:[['先秦','诗经'],['北魏','齐民要术'],['元','王祯农书'],['明','农政全书']];
 rows.forEach(([n,v],i)=>{let row=el('div',undefined,'data-row');row.append(el('span',n));let bar=el('div',table?v:undefined,table?'':'bar');if(!table){let b=el('i');b.style.width=(chartIndex===0?((315+i*15)%360)/360*100:35+(i*19)%60)+'%';bar.append(b)}row.append(bar,button('查看',()=>{if(chartIndex===0)select(i);showDialog(n,v)}));box.append(row)});
 box.dataset.rows=JSON.stringify(rows);
}
$('tableToggle').onclick=()=>{table=!table;renderChart()};
function download(name,data,type){let a=el('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('exportData').onclick=()=>download('节气图表.json',$('chart').dataset.rows||'[]','application/json');
function farm(){let box=$('farmMatrix');box.replaceChildren(el('h3','农时矩阵 · '+$('farmMode').value),el('p','示意数据，正式内容需补充地域与古籍出处。','muted'));let grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(6,minmax(50px,1fr));gap:5px';names.forEach((n,i)=>{let b=button(n,()=>{select(i);showDialog(n,'传统农事资料待补充')},i===current);grid.append(b)});box.append(grid)}
$('farmMode').onchange=farm;
const books=['《齐民要术》','《王祯农书》','《农政全书》','《礼记·月令》','节气农谚','民俗节庆'];
function archive(){let q=$('search').value.trim();$('archive').replaceChildren(...books.filter(n=>n.includes(q)).map(n=>button(n,()=>showDialog(n,'典籍内容、版本与原文将在资料校订后填入。'))))}
$('search').oninput=archive;
let saved=[];try{saved=JSON.parse(localStorage.getItem('seasonRecords')||'[]')}catch{}
function records(){let box=$('records');box.replaceChildren(el('h3','我的观察年历'));saved.forEach((r,i)=>{let row=el('div',undefined,'record');row.append(el('p',r.date+' · '+r.tag+' · '+r.text),button('删除',()=>{saved.splice(i,1);storeRecords();records()}));box.append(row)})}
function storeRecords(){try{localStorage.setItem('seasonRecords',JSON.stringify(saved))}catch{alert('浏览器存储空间不足，记录未能持久保存。')}}
$('obForm').onsubmit=e=>{e.preventDefault();saved.push({date:$('obsDate').value,place:$('obsPlace').value,tag:$('obsTag').value,text:$('obsText').value,term:names[current]});storeRecords();records();$('obForm').reset()};
$('exportRecords').onclick=()=>download('节气观察.json',JSON.stringify(saved,null,2),'application/json');
const activities=['圭表测影','一亩田','九九消寒图','农谚问答'];
function renderPlay(){let tabs=$('playTabs');tabs.replaceChildren(...activities.map((n,i)=>button(n,()=>{playIndex=i;renderPlay()},i===playIndex)));let b=$('playBody');b.replaceChildren(el('h3',activities[playIndex]),el('div','插画位 · '+activities[playIndex]+'场景','asset-slot'));
 if(playIndex===0){let label=el('p','调节纬度观察示意影长');let range=el('input');range.type='range';range.min=0;range.max=65;range.value=30;let out=el('p');let update=()=>out.textContent='纬度 '+range.value+'° · 正午影长示意 '+Math.tan(+range.value*Math.PI/180).toFixed(2)+' 倍表高（春分近似）';range.oninput=update;update();b.append(label,range,out)}
 if(playIndex===1)b.append(...names.filter((_,i)=>i%3===0).map(n=>button(n,()=>showDialog(n,'农事任务场景与古籍依据待补充。'))));
 if(playIndex===2){for(let i=0;i<9;i++)b.append(button('九'+(i+1),e=>e.target.classList.toggle('active')))}
 if(playIndex===3)b.append(button('春种秋收对应哪个季节？',()=>showDialog('农谚释义','春季播种，秋季收获。具体农时随地域和作物变化。')));
}
$('sound').onclick=()=>showDialog('四季音景','音频素材尚未配置。预留春夏秋冬音景、自然音及音量控制。');
$('about').onclick=()=>showDialog('作品说明','四时农历图鉴 · 中国农耕时间指南。以节气为线索，联动长卷、物候、农时和文化知识。本版为交互骨架，数据及插画待校订。');
$('reset').onclick=()=>{stop();visited.clear();select(todayIndex());$('matches').replaceChildren();page('home')};
select(todayIndex());page('home');
