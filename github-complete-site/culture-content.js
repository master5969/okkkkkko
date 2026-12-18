// Editorial data extracted from the two supplied documents.
const sourceNames=['《文化典藏·内容资料汇编》','《古籍卷·四部典籍与农耕时间》'];
const referenceLinks=[
 ['国家图书馆检索条目','http://read.nlc.cn/allSearch/searchDetail?searchType=24&showType=1&indexName=data_416&fid=01jh011734'],
 ['人民号文章','https://www.peopleapp.com/rmharticle/30029981531'],
 ['《农政全书校注》书目','https://books.google.com.sg/books/about/%e5%86%9c%e6%94%bf%e5%85%a8%e4%b9%a6%e6%a0%a1%e6%b3%a8.html?id=mQKyoQEACAAJ'],
 ['中国社会科学报资料','http://sspress.cssn.cn/2010n/7y_33185/29_33385/d11b_33396/201508/t20150826_2666020.shtml']
];
function referenceFooter(container,source=sourceNames[0]){
 container.append(el('p','资料来源：'+source+' · 具体古籍字词以所据版本核对。','muted'));
}
function contentDialog(title,lines,source){
 let body=$('dialogBody');body.replaceChildren(el('h2',title));
 lines.filter(Boolean).forEach(t=>body.append(el('p',t)));
 referenceFooter(body,source);$('dialog').showModal();
}
function bookCard(book){
 let title=(book.heading.match(/《[^》]+》/)||[book.heading])[0];
 let b=button('',()=>contentDialog(title,[book.heading,book.summary,book.relation,book.highlights],sourceNames[1]));
 b.className='summary-card';b.append(el('h3',title),el('small',book.heading.split(' · ').slice(-1)[0]));return b;
}
archive=function(){
 let box=$('archive'),q=$('search').value.trim();box.replaceChildren();
 let groups=[['四部重点典籍',cultureData.books.filter(b=>JSON.stringify(b).includes(q)).map(bookCard)]];
 const addGroup=(title,rows,describe)=>{let filtered=rows.filter(r=>r.join(' ').includes(q));groups.push([title,filtered.map(r=>button(describe(r)[0],()=>contentDialog(describe(r)[0],describe(r).slice(1),sourceNames[0])))])};
 addGroup('节气农谚',cultureData.sayings,r=>[r[0],r[1],r[2]]);
 addGroup('民俗节庆',cultureData.customs,r=>[r[1],r[0]+' · '+r[2],r[3]]);
 addGroup('节气诗词',cultureData.poems,r=>[r[1],r[0]+' · '+r[2],r[3]]);
 groups.forEach(([title,items])=>{if(!items.length)return;box.append(el('h3',title));let grid=el('div',undefined,'summary-grid');grid.append(...items);box.append(grid)});
 if(!box.children.length)box.append(el('p','没有找到相关条目。'));
 box.append(el('h3','资料入口'),el('p','外部参考链接由用户提供，页面内容待核验。','muted'));
 referenceLinks.forEach(([name,url])=>{let a=el('a',name+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.marginRight='14px';box.append(a)});
 referenceFooter(box);
};
farm=function(){
 let box=$('farmMatrix');box.replaceChildren(el('h3','南北农事对照'),el('p','代表性传统农事线索，实际农时随地域与年景变化。','muted'));
 let mode=$('farmMode').value;
 cultureData.farming.forEach(([stage,term,north,south],i)=>{
  let row=el('div',undefined,'data-row');
  row.append(button(term,()=>select(i),i===current),el('span',mode==='作物'?north:'北方 · '+north),el('span',mode==='作物'?south:'南方 · '+south));
  box.append(row);
 });referenceFooter(box);
};
renderChart=function(){
 document.querySelectorAll('.filter').forEach(n=>n.textContent='当前节气 · '+names[current]+'　|　'+($('province').value||'全国'));
 $('chartTabs').replaceChildren(...charts.map((c,i)=>button(c,()=>{chartIndex=i;table=false;renderChart()},i===chartIndex)));
 let box=$('chart');box.replaceChildren(el('h3',charts[chartIndex]+' · '+names[current]));
 let rows;
 if(chartIndex===0)rows=cultureData.terms.map(r=>[r[2],r[3],r[4]]);
 if(chartIndex===1)rows=cultureData.phenology.filter(r=>r[0]===names[current]).map(r=>[r[1]+' · '+r[2],r[3],r[4]]);
 if(chartIndex===2)rows=cultureData.farming.map(r=>[r[1],r[2],r[3]]);
 if(chartIndex===3){let counts=['动物','植物','天象'].map(t=>[t,String(cultureData.phenology.filter(r=>r[3]===t).length),'七十二候编辑分类']);rows=counts}
 if(chartIndex===4)rows=cultureData.customs.filter(r=>r[0]===names[current]).map(r=>[r[0],r[1],r[3]]);
 if(chartIndex===5)rows=cultureData.timeline.map(r=>[r[0],r[1],r[3]]);
 if(!rows.length)box.append(el('p','本节气暂无对应专题条目。'));
 rows.forEach((r,i)=>{
  let row=el('div',undefined,'data-row');row.append(el('span',r[0]));
  if(chartIndex===3&&!table){let bar=el('div',undefined,'bar');let fill=el('i');fill.style.width=(+r[1]/72*100)+'%';bar.append(fill);row.append(bar,el('span',r[1]+' 候'))}
  else {row.append(el('span',r[1]+' · '+r[2]),button('查看',()=>{if(chartIndex===0||chartIndex===2)select(i);contentDialog(r[0],[r[1],r[2]],sourceNames[0])}))}
  box.append(row);
 });box.dataset.rows=JSON.stringify(rows);referenceFooter(box);
};
const originalHomeContent=renderHome;
renderHome=function(){
 originalHomeContent();
 let detail=cultureData.terms[current];let preview=$('termPreview');
 if(preview&&detail)preview.lastChild.append(el('p',detail[5]));
};
archive();farm();renderChart();renderHome();
function addChartVisual(){
 const box=$('chart');
 if(chartIndex===0){
  let wheel=el('div',undefined,'solar-wheel');
  cultureData.terms.forEach((r,i)=>{
   let angle=(i*15-90)*Math.PI/180;
   let b=button(r[2],()=>select(i),i===current);
   b.style.left=(50+43*Math.cos(angle))+'%';b.style.top=(50+43*Math.sin(angle))+'%';wheel.append(b);
  });
  let center=el('div',undefined,'wheel-center');
  let image=el('img');image.src=assetPath('term-'+String(current).padStart(2,'0'));image.alt='';image.className='wheel-image';
  center.append(image,el('span',names[current]+' · '+cultureData.terms[current][3],'wheel-label'));
  wheel.append(center);
  box.prepend(wheel);
 }
 if(chartIndex===1){
  let strip=el('div',undefined,'summary-grid');
  cultureData.phenology.filter(r=>r[0]===names[current]).forEach(r=>{
   let card=el('div',undefined,'summary-card');card.append(el('small',r[1]+' · '+r[3]),el('h3',r[2]),el('p',r[4]));strip.append(card);
  });box.prepend(strip);
 }
}
const renderChartWithVisuals=renderChart;
renderChart=function(){renderChartWithVisuals();addChartVisual()};
const selectWithDetails=select;
select=function(i){
 selectWithDetails(i);
 let preview=$('termPreview'),detail=cultureData.terms[current];
 if(preview&&detail)preview.lastChild.append(el('p',detail[5]));
};
renderChart();
