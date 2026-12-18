// Reading annotations, local retrieval and optional browser on-device model.
function ornament(kind=0){
 const art=el('div');art.className='botanical-art';
 const motifs=[
  '<path d="M24 98Q75 68 120 22M61 76l-9-30m26 15 27-7m-8-14 1-24"/><g fill="#9da887"><ellipse cx="50" cy="45" rx="8" ry="17" transform="rotate(-35 50 45)"/><ellipse cx="105" cy="54" rx="17" ry="7" transform="rotate(-22 105 54)"/><ellipse cx="99" cy="23" rx="7" ry="16"/></g>',
  '<path d="M30 100L112 20M58 74l-9-32m29 12 28-9"/><g fill="#ba9c61"><ellipse cx="48" cy="42" rx="7" ry="17" transform="rotate(-32 48 42)"/><ellipse cx="106" cy="45" rx="17" ry="7" transform="rotate(-20 106 45)"/><ellipse cx="112" cy="20" rx="7" ry="15" transform="rotate(35 112 20)"/></g>',
  '<path d="M22 85L66 38 126 85M42 71v29h68V71M55 99V76h19v23M82 58l20-24 28 25M13 99h124"/><path d="M24 85l42-38 55 38" opacity=".5"/>',
  '<path d="M15 85Q45 65 75 83T140 80M15 96Q45 76 75 94T140 91M20 70Q45 50 67 64L96 35 132 64M90 52l6-17 11 17"/><circle cx="42" cy="29" r="13"/>'
 ];
 art.innerHTML='<svg viewBox="0 0 155 110" width="100%" height="100%" aria-hidden="true"><g stroke="#60775d" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">'+motifs[kind%4]+'</g></svg>';
 return art;
}
let popup=null,closeTimer=null;
function hideNote(){clearTimeout(closeTimer);if(popup){popup.remove();popup=null}}
function showNote(anchor,title,text,source){
 hideNote();popup=el('aside',undefined,'knowledge-popup');popup.setAttribute('role','note');
 let close=button('关闭 ×',hideNote);close.style.float='right';
 popup.append(close,el('h3',title),el('p',text,'reading-note'),el('p',source,'muted'));
 document.body.append(popup);
 let rect=anchor.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;
 popup.style.left=Math.max(8,Math.min(rect.left,innerWidth-w-8))+'px';
 popup.style.top=Math.max(8,Math.min(rect.bottom+8,innerHeight-h-8))+'px';
 popup.onmouseenter=()=>clearTimeout(closeTimer);popup.onmouseleave=()=>closeTimer=setTimeout(hideNote,350);
}
function noteChip(title,text,source){
 let b=button(title,()=>showNote(b,title,text,source));b.className='term-chip';
 b.onmouseenter=()=>{clearTimeout(closeTimer);showNote(b,title,text,source)};
 b.onmouseleave=()=>closeTimer=setTimeout(hideNote,350);
 b.onfocus=()=>showNote(b,title,text,source);return b;
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideNote()});
document.addEventListener('click',e=>{if(popup&&!popup.contains(e.target)&&!e.target.closest('.term-chip'))hideNote()});
bookCard=function(book){
 let meta=cultureData.bookDetails.find(m=>book.heading.includes(m.title))||cultureData.bookDetails[cultureData.books.indexOf(book)];
 let b=button('',()=>openBook(meta,book));b.className='summary-card';
 b.append(ornament(meta.order-1),el('h3',meta.title),el('small',meta.era),el('p',meta.cardCopy));return b;
};
function openBook(meta,book){
 let body=$('dialogBody');body.replaceChildren(el('h2',meta.title),ornament(meta.order-1),el('p',meta.era+' · '+meta.author,'muted'),el('p',meta.type+' · '+meta.structure,'reading-note'),el('p',book.summary));
 body.append(el('h3','与农耕时间的关系'),el('p',book.relation));
 (meta.quotes||[]).forEach(q=>body.append(el('p',typeof q==='string'?q:JSON.stringify(q),'reading-quote')));
 body.append(el('p',meta.note||'引文请以所据版本核对。','muted'));
 body.append(button('向古籍助手提问',()=>{$('dialog').close();page('culture');$('readingAssistant').scrollIntoView({behavior:'smooth'});$('assistantQuery').focus()}));
 $('dialog').showModal();
}
const renderArchiveBeforeReading=archive;
archive=function(){
 renderArchiveBeforeReading();
 let box=$('archive'),q=$('search').value.trim();
 let groups=[
  ['七十二候',cultureData.phenology.map(r=>[r[2],r[4],r[0]+' · '+r[1]])],
  ['节气旁证',termAnnotations.flatMap(t=>t.notes.map(n=>[t.term+' · '+n.kind,n.quote,n.source]))],
  ['延伸书目',(cultureData.extendedBibliography||[]).map(r=>[r.title||r.name||'',r.note||r.keywords||'',r.era||''])],
  ['地方实践',(cultureData.localPractices||[]).map(r=>[r.title||r.name||'',r.text||r.description||'',r.region||'地方实践'])],
  ['节令故事',(cultureData.stories||[]).map(r=>[r.title||r.name||'',r.text||r.description||'','古说 / 传说'])]
 ];
 groups.forEach(([title,rows])=>{
  let matched=rows.filter(r=>r[0]&&r.join(' ').includes(q));if(!matched.length)return;
  let group=el('details',undefined,'reading-section');group.append(el('summary',title+' · '+matched.length));
  matched.forEach(r=>group.append(noteChip(r[0],r[1],r[2])));box.append(group);
 });
};
function addTermNotes(){
 let panel=$('termAnnotations');
 if(!panel){panel=el('div',undefined,'reading-section');panel.id='termAnnotations';$('termPreview').after(panel)}
 let t=termAnnotations[current];panel.replaceChildren(el('h3',names[current]+' · 古籍旁证'));
 panel.append(el('p','《礼记·月令》按月记述，此处作为同月背景旁证。','muted'));
 t.notes.forEach(n=>panel.append(noteChip(n.kind+' · '+n.source,n.quote,n.kind==='释名'?'释名引文':'同月旁证 · '+n.source)));
 let grid=el('div',undefined,'reading-grid');
 cultureData.phenology.filter(r=>r[0]===names[current]).forEach((r,i)=>{
  let card=el('div',undefined,'summary-card');card.append(ornament(i),el('h3',r[2]),el('p',r[4],'reading-note'));grid.append(card);
 });panel.append(grid);
}
const selectBeforeReading=select;
select=function(i){selectBeforeReading(i);hideNote();addTermNotes()};
addTermNotes();
function localPassages(){
 return [
  ...termAnnotations.flatMap(t=>t.notes.map(n=>({title:t.term+' · '+n.kind,source:n.source,text:n.quote}))),
  ...cultureData.books.map(b=>({title:(b.heading.match(/《[^》]+》/)||[b.heading])[0],source:'《古籍卷》',text:b.summary+' '+b.relation})),
  ...cultureData.sayings.map(r=>({title:r[0],source:'《文化典藏·内容资料汇编》',text:r[1]+' '+r[2]}))
 ];
}
function retrieve(q){
 let terms=[...new Set((q.match(/[\u3400-\u9fff]{2,}/g)||[]).flatMap(w=>[w,...Array.from({length:Math.max(0,w.length-1)},(_,i)=>w.slice(i,i+2))]))];
 return localPassages().map(p=>({...p,score:terms.reduce((s,t)=>s+(p.title+p.source+p.text).includes(t)*t.length,0)})).filter(p=>p.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
}
let modelSession=null;
function assistantInit(){
 let pageBox=$('culture').querySelector('.panel'),box=el('div',undefined,'assistant-box');box.id='readingAssistant';
 box.append(el('h3','古籍阅读助手'),el('p','默认使用本地资料检索。若浏览器支持本地语言模型，可主动启用生成回答。','muted'));
 let enable=button('检查并启用本地模型',async()=>{
  if(location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)){
   try{
    let response=await fetch('/api/reading/status');if(!response.ok)throw Error();
    let data=await response.json();if(!data.models.length){status.textContent='本地服务没有已安装的模型。';return}
    let choice=el('select');data.models.forEach(m=>{let option=el('option',m);option.value=m;choice.append(option)});
    status.replaceChildren(el('span','选择本地模型 '),choice);
    let activate=button('启用所选模型',()=>{
     let model=choice.value;
     modelSession={prompt:async prompt=>{
      let r=await fetch('/api/reading/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,prompt})});
      if(!r.ok)throw Error();return (await r.json()).response;
     }};
     status.textContent='已启用本地模型 · '+model;enable.disabled=true;
    });activate.type='button';status.append(activate);return;
   }catch{status.textContent='未连接到本地 Ollama 服务，资料检索仍可使用。';return}
  }
  if(!('LanguageModel' in window)){status.textContent='当前浏览器未提供本地模型接口，继续使用资料检索。';return}
  try{
   let availability=await LanguageModel.availability();
   if(availability!=='available'){status.textContent='模型状态：'+availability+'。请先在支持的浏览器中完成本地模型配置。';return}
   modelSession=await LanguageModel.create();status.textContent='本地模型已启用。';enable.disabled=true;
  }catch{status.textContent='本地模型未能启用，资料检索仍可使用。'}
 });
 let status=el('p','','muted'),form=el('form'),input=el('input');input.id='assistantQuery';input.placeholder='例如：立春的释名是什么？';input.required=true;
 let submit=el('button','查询');submit.type='submit';form.append(input,submit);let answer=el('div',undefined,'assistant-answer');answer.setAttribute('aria-live','polite');
 form.onsubmit=async e=>{
  e.preventDefault();let q=input.value.trim();if(!q)return;
  let found=retrieve(q);answer.replaceChildren();
  if(!found.length){answer.append(el('p','资料库中没有找到直接相关内容，请尝试节气名、书名或物候关键词。'));return}
  if(modelSession){
   submit.disabled=true;
   try{
    let reply=await modelSession.prompt('请仅根据以下资料用中文回答问题。资料不足时明确说明。资料：\n'+found.map(p=>p.source+' '+p.text).join('\n')+'\n问题：'+q);
    answer.append(el('p',reply));
   }catch{answer.append(el('p','模型生成失败，以下为检索原文。'))}finally{submit.disabled=false}
  }
  found.forEach(p=>answer.append(el('p',p.title+' · '+p.source,'muted'),el('p',p.text,'reading-quote')));
 };
 box.append(enable,status,form,answer);pageBox.prepend(box);
}
assistantInit();archive();
$('search').oninput=archive;
function extraSections(){
 let farmBox=$('farm').querySelector('.panel'),section=el('div',undefined,'reading-section');
 section.append(el('h3','农时组织五原则'));
 cultureData.principles.forEach(p=>section.append(noteChip(p.title,p.text,'文化典藏资料汇编')));
 section.append(el('h3','作物与农时窗口'));
 cultureData.crops.forEach(c=>section.append(noteChip(c.name,c.window+' · '+c.note,'传统农时线索')));
 farmBox.append(section);
}
extraSections();
// Expand the editorial chart views with the supplied classification tables.
const chartBeforeReading=renderChart;
renderChart=function(){
 chartBeforeReading();
 let box=$('chart');
 if(chartIndex===3){
  let section=el('div',undefined,'reading-section');
  section.append(el('h3','四季物候类别分布'),el('p','类别为编辑整理口径，每季 18 候。','muted'));
  cultureData.seasonCategories.forEach(r=>{
   let row=el('div',undefined,'data-row');row.append(el('strong',r.season+'季'));
   let bar=el('div');bar.style.cssText='display:flex;height:18px;border-radius:5px;overflow:hidden';
   [['animal','#416c60'],['plant','#a4ae76'],['sky','#b89360']].forEach(([k,color])=>{
    let part=el('span');part.style.cssText='width:'+(r[k]/r.total*100)+'%;background:'+color;part.title=k+' '+r[k];bar.append(part);
   });row.append(bar,el('small',r.animal+' / '+r.plant+' / '+r.sky));section.append(row);
  });
  cultureData.categories.forEach(c=>section.append(noteChip(c.label+' '+c.share,c.definition+'。示例：'+c.examples.join('、'),'七十二候编辑分类')));
  box.append(section);
 }
 if(chartIndex===4){
  let r=cultureData.cultureRelations[Math.floor(current/6)];
  if(r){let section=el('div',undefined,'reading-section');section.append(el('h3',r.season+'季文化关系'));
   [['物候',r.phenology],['农事',r.farm],['习俗',r.customs],['饮食文学',r.foodPoetry]].forEach(([n,t])=>section.append(noteChip(n,t,'四时文化关系矩阵')));
   box.append(section);
  }
 }
};
renderChart();
const playBeforeReading=renderPlay;
renderPlay=function(){
 playBeforeReading();
 let body=$('playBody');
 if(playIndex===3){
  body.replaceChildren(el('h3','农谚与典籍问答'),ornament(1));
  cultureData.quiz.forEach((q,i)=>{
   let item=el('details',undefined,'reading-section');
   item.append(el('summary',(i+1)+' · '+q.q),el('p',q.a,'reading-note'),el('small',q.source));body.append(item);
  });
 }
 if(playIndex===2){
  body.replaceChildren(el('h3','九九消寒图'),el('p',cultureData.songs.nineNine,'reading-quote'));
  let grid=el('div',undefined,'nine-grid');let marked=new Set();
  for(let i=0;i<81;i++)grid.append(button(String(i+1),e=>{if(marked.has(i)){marked.delete(i);e.target.classList.remove('active')}else{marked.add(i);e.target.classList.add('active')}}));
  body.append(grid);
 }
 if(playIndex===1){
  let art=el('img');art.src='illustration-farm.svg';art.alt='农田与插秧示意';art.className='module-photo';
  body.replaceChildren(el('h3','一亩田 · 农事观察'),art);
  names.forEach((n,i)=>body.append(button(n,()=>{select(i);let f=cultureData.farming[i];contentDialog(n+' · '+f[0],['北方旱作：'+f[2],'南方水田：'+f[3]],sourceNames[0])})));
 }
 if(playIndex===0){
  let art=el('img');art.src='illustration-spring.svg';art.alt='山水与田野示意';art.className='module-photo';body.prepend(art);
 }
};
$('about').onclick=()=>{
 let a=cultureData.about,body=$('dialogBody');body.replaceChildren(el('h2',a.title),el('p',a.subtitle,'muted'),el('p',a.statement,'reading-note'),el('p',a.scope),el('h3','资料与素材'));
 a.sources.forEach(s=>body.append(el('p',s)));body.append(el('p',a.credits),el('p',a.note,'muted'));$('dialog').showModal();
};
document.querySelectorAll('.examples button').forEach(b=>b.title='点击尝试节气线索');
let songSection=el('div',undefined,'reading-section');
songSection.append(el('h3','节令歌谣'),noteChip('二十四节气歌',cultureData.songs.solarTerms,'传统节气歌'),noteChip('数九歌',cultureData.songs.nineNine,'民间歌谣'));
$('culture').querySelector('.panel').append(songSection);
