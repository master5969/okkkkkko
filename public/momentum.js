// A local, spring-driven seasonal carousel. Vertical scrolling remains native.
(()=>{
 const wrap=el('section',undefined,'momentum-wrap');
 const heading=el('div',undefined,'momentum-heading');
 heading.append(el('h3','节气影像漫游'),el('small','拖动 · 点击展开','muted'));
 const stage=el('div',undefined,'momentum-stage');stage.tabIndex=0;stage.setAttribute('aria-label','节气影像轮播，可用左右方向键切换');
 wrap.append(heading,stage,el('p','横向拖动可连续浏览，点击画面查看节气旁证。','momentum-hint'));
 document.querySelector('.scroll-scene').after(wrap);
 const cards=names.map((n,i)=>{
  let card=button('',()=>open(i,card));card.className='momentum-card';
  let img=el('img');img.src=assetPath('term-'+String(i).padStart(2,'0'));img.alt='';img.loading=Math.abs(i-current)<3?'eager':'lazy';img.draggable=false;
  let caption=el('span',undefined,'card-caption');caption.append(el('strong',n),el('small',cultureData.terms[i][3]+' · '+season[Math.floor(i/6)]+'季'));
  card.append(img,el('span',season[Math.floor(i/6)]+'季','card-tag'),el('span',undefined,'card-shade'),el('span',undefined,'card-shine'),caption);
  stage.append(card);return card;
 });
 const modal=el('dialog',undefined,'term-modal');document.body.append(modal);
 let active=current,position=current,target=null,velocity=0,drag=null,suppress=false,visible=false,frame=0,last=0,modalIndex=0,syncing=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const wrapIndex=n=>(n%24+24)%24;
 const nearest=(i,p)=>i+Math.round((p-i)/24)*24;
 function go(i,instant=false){
  let dest=nearest(wrapIndex(i),position);
  target=dest;velocity=0;
  if(instant||reduced.matches){position=dest;target=null;draw()}
  request();
 }
 function draw(){
  let width=stage.clientWidth||600,cardWidth=cards[0].offsetWidth||230,stride=cardWidth+22;
  cards.forEach((card,i)=>{
   let d=nearest(i,position)-position,abs=Math.abs(d);
   let x=d*stride,rotation=Math.max(-1,Math.min(1,d))*-14,z=-Math.min(abs,2)*65,scale=Math.max(.65,1-abs*.12);
   card.style.visibility=abs*stride>width/2+cardWidth?'hidden':'visible';
   card.style.transform='translate(-50%,-50%) translate3d('+x+'px,0,'+z+'px) rotateY('+rotation+'deg) scale('+scale+')';
   card.style.zIndex=String(Math.round(100-abs*10));
   card.querySelector('.card-shine').style.transform='translateX('+Math.max(-100,Math.min(100,d*35))+'%)';
  });
 }
 function request(){if(!frame&&(visible||modal.open))frame=requestAnimationFrame(tick)}
 function tick(t){
  frame=0;let dt=last?Math.min(2.5,(t-last)/16.67):1;last=t;
  if(!drag){
   if(target!==null){position+=(target-position)*Math.min(1,.14*dt);if(Math.abs(target-position)<.002){position=target;target=null}}
   else{
    position+=velocity*dt;velocity*=Math.pow(.91,dt);
    if(Math.abs(velocity)<.012){target=Math.round(position);velocity=0}
   }
   let n=wrapIndex(Math.round(position));
   if(n!==active){active=n;if(!modal.open){syncing=true;try{select(n)}finally{syncing=false}}}
  }
  draw();
  if(drag||target!==null||Math.abs(velocity)>.001)request();else last=0;
 }
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,time:performance.now(),axis:null};
  target=null;velocity=0;
 });
 stage.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>8){
   drag.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';
   if(drag.axis==='x'){stage.setPointerCapture(e.pointerId);stage.classList.add('dragging')}
  }
  if(drag.axis!=='x')return;
  let now=performance.now(),delta=e.clientX-drag.lastX,stride=cards[0].offsetWidth+22;
  position-=delta/stride;velocity=Math.max(-.35,Math.min(.35,-delta/stride*16.67/Math.max(8,now-drag.time)));
  drag.lastX=e.clientX;drag.time=now;draw();request();
 });
 function release(e){
  if(!drag)return;
  if(drag.axis==='x'){suppress=true;setTimeout(()=>suppress=false,100);if(performance.now()-drag.time>100)velocity=0}
  else velocity=0;
  drag=null;stage.classList.remove('dragging');request();
 }
 stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
 stage.addEventListener('pointerleave',e=>{if(drag&&drag.axis!=='x')release(e)});
 stage.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
 stage.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.2)return;
  e.preventDefault();position+=e.deltaX/(cards[0].offsetWidth+22);velocity=0;target=Math.round(position);request();draw();
 },{passive:false});
 stage.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(Math.round(position)+(e.key==='ArrowRight'?1:-1))}
 });
 function fillModal(i,animate){
  modalIndex=wrapIndex(i);let n=modalIndex,t=cultureData.terms[n];
  let layout=el('div',undefined,'term-modal-layout'),art=el('div',undefined,'term-modal-art'),img=el('img');
  img.src=assetPath('term-'+String(n).padStart(2,'0'));img.alt=names[n]+'节气影像';art.append(img);
  let body=el('div',undefined,'term-modal-content');
  body.append(el('div',season[Math.floor(n/6)]+'季 · '+t[3],'eyebrow dark'),el('h2',names[n]),el('p',t[5]));
  cultureData.phenology.filter(r=>r[0]===names[n]).forEach(r=>body.append(el('p',r[1]+' · '+r[2]+'　'+r[4],'reading-note')));
  let nav=el('div',undefined,'term-modal-nav');
  nav.append(button('← 上一节气',()=>moveModal(-1)),button('下一节气 →',()=>moveModal(1)));body.append(nav);
  let close=button('×',()=>modal.close());close.className='term-modal-close';close.setAttribute('aria-label','关闭节气详情');
  layout.append(art,body);modal.replaceChildren(layout,close);
  if(animate&&!reduced.matches){
   img.animate([{opacity:0,transform:'scale(1.03)'},{opacity:1,transform:'scale(1)'}],{duration:320,easing:'ease-out'});
   body.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  }
 }
 function open(i,card){
  if(suppress)return;
  let rect=card.getBoundingClientRect();
  go(i,true);active=i;select(i);fillModal(i,false);modal.showModal();
  if(!reduced.matches){
   let end=modal.getBoundingClientRect(),dx=rect.left+rect.width/2-end.left-end.width/2,dy=rect.top+rect.height/2-end.top-end.height/2;
   modal.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+rect.width/end.width+','+rect.height/end.height+')',opacity:.6},{transform:'none',opacity:1}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
  }
 }
 function moveModal(dir){let i=wrapIndex(modalIndex+dir);fillModal(i,true);go(i,true);active=i;select(i)}
 modal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveModal(e.key==='ArrowRight'?1:-1)}});
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 modal.addEventListener('close',()=>{last=0;cards[modalIndex].focus({preventScroll:true})});
 const selectBeforeMomentum=select;
 select=function(i){selectBeforeMomentum(i);active=current;if(!syncing&&!drag&&!modal.open)go(current)};
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;draw();request()}else if(frame){cancelAnimationFrame(frame);frame=0;last=0}});
 observer.observe(stage);
 new ResizeObserver(()=>draw()).observe(stage);
 position=current;draw();
})();
