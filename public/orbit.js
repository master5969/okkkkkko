// Seasonal orbit: nine visible glass discs from the 24-term calendar.
(()=>{
 const hero=document.querySelector('.hero'),stage=el('div',undefined,'orbit-stage');
 stage.tabIndex=0;stage.setAttribute('aria-label','四时环形漫游，使用左右方向键切换节气');
 const backgrounds=[el('div',undefined,'orbit-bg'),el('div',undefined,'orbit-bg')];
 backgrounds.forEach(b=>{b.setAttribute('aria-hidden','true');stage.append(b)});
 const vignette=el('div',undefined,'orbit-vignette');vignette.setAttribute('aria-hidden','true');stage.append(vignette);
 const space=el('div',undefined,'orbit-space');stage.append(space);
 const caption=el('div',undefined,'orbit-caption');stage.append(caption);
 const tools=el('div',undefined,'orbit-tools'),auto=button('自动漫游',()=>toggleAuto()),exit=button('长卷视图',()=>setOrbit(false));
 let toolLeft=el('div');toolLeft.append(el('span','四时 · 节气环游'),el('br'),auto);
 tools.append(toolLeft,exit);stage.append(tools);
 let arrows=el('div',undefined,'orbit-arrows');
 let prev=button('‹',()=>step(-1)),next=button('›',()=>step(1));
 prev.setAttribute('aria-label','上一节气');next.setAttribute('aria-label','下一节气');arrows.append(prev,next);stage.append(arrows);
 stage.append(el('div','拖动圆环 · 点击景象 · 方向键切换', 'orbit-foot'));
 hero.append(stage);
 let launch=button('环形漫游',()=>setOrbit(true));launch.className='orbit-launch';document.querySelector('.hero-content').append(launch);
 const discs=names.map((n,i)=>{
  let disc=button('',()=>{if(!suppressClick)rotate(i)});
  disc.className='orbit-disc';disc.setAttribute('aria-label',n);
  let img=el('img');img.src=assetPath('term-'+String(i).padStart(2,'0'));img.alt='';img.draggable=false;
  disc.append(img,el('span',undefined,'rim'));space.append(disc);return disc;
 });
 const cleanScenes=termBackdropAssets;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let pos=current,focal=current,bgIndex=0,raf=0,tween=null,drag=null,suppressClick=false,autoTimer=0,enabled=true,inView=true,entrance=0,internal=false,lastInput=performance.now();
 const mod=n=>(n%24+24)%24;
 const nearest=(i,p)=>i+Math.round((p-i)/24)*24;
 const smooth=t=>t*t*(3-2*t);
 function scene(i){
  if(i===focal&&caption.children.length)return;
  focal=i;bgIndex=1-bgIndex;
  backgrounds[bgIndex].style.backgroundImage='url("'+assetPath(cleanScenes[i])+'")';
  backgrounds[bgIndex].classList.add('visible');backgrounds[1-bgIndex].classList.remove('visible');
  let title=el('h2',names[i],'replay'),sub=el('p',season[Math.floor(i/6)]+'季 · 太阳视黄经 '+cultureData.terms[i][3],'replay');
  let explore=button('展开长卷 ↗',()=>{setOrbit(false);$('scrollPanel').scrollIntoView({behavior:reduced.matches?'auto':'smooth'})});
  caption.replaceChildren(title,sub,explore);
 }
 function draw(t=performance.now()){
  if(!enabled)return;
  let w=stage.clientWidth,h=stage.clientHeight,s=Math.min(w,h),phone=w<=640;
  let radius=s*(phone?.35:.34),size=Math.max(54,Math.min(150,s*(phone?.20:.17)));
  stage.style.setProperty('--disc-size',size+'px');
  let bloom=entrance&& !reduced.matches ? Math.min(1,(t-entrance)/1600):1;
  let ease=1-Math.pow(1-Math.max(0,bloom),3),spin=(1-ease)*1.5;
  discs.forEach((d,i)=>{
   let off=nearest(i,pos)-pos,dist=Math.abs(off);
   if(dist>4.5){d.style.visibility='hidden';d.tabIndex=-1;return}
   let ang=-Math.PI/2+off*Math.PI*2/9+spin;
   let top=smooth(Math.max(0,1-dist)),r=radius*(.6+.4*ease);
   let x=Math.cos(ang)*r,y=Math.sin(ang)*r-7*top;
   let fade=Math.min(1,Math.max(0,(4.5-dist)*2));
   d.style.visibility='visible';d.tabIndex=dist<4.4?0:-1;
   d.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+((.86+.32*top)*(.3+.7*ease))+')';
   d.style.opacity=String(ease*fade);d.style.zIndex=String(Math.round(100+120*top-y*.02));
   d.querySelector('img').style.filter='grayscale('+((1-top)*.55)+') brightness('+(.9+.1*top)+')';
  });
  scene(mod(Math.round(pos)));
 }
 function frame(t){
  raf=0;if(!enabled)return;
  if(tween){
   let u=Math.min(1,(t-tween.start)/tween.duration);
   let v=u===0?0:u===1?1:u<.5?Math.pow(2,20*u-10)/2:(2-Math.pow(2,-20*u+10))/2;
   pos=tween.from+(tween.to-tween.from)*v;
   if(u===1){pos=tween.to;tween=null;internal=true;try{select(mod(Math.round(pos)))}finally{internal=false}}
  }
  draw(t);
  if(tween||(entrance&&t-entrance<1600))raf=requestAnimationFrame(frame);
  else entrance=0;
 }
 function request(){if(!raf&&enabled)raf=requestAnimationFrame(frame)}
 function rotate(i){
  lastInput=performance.now();
  let dest=nearest(mod(i),pos);
  if(reduced.matches){pos=dest;tween=null;draw();internal=true;try{select(mod(i))}finally{internal=false}return}
  tween={from:pos,to:dest,start:performance.now(),duration:700};request();
 }
 function step(d){rotate(Math.round(pos)+d)}
 function toggleAuto(){
  if(autoTimer){clearInterval(autoTimer);autoTimer=0;auto.textContent='自动漫游';return}
  if(reduced.matches){auto.textContent='已减少动态效果';return}
  auto.textContent='暂停漫游';lastInput=performance.now();
  autoTimer=setInterval(()=>{if(enabled&&inView&&!document.hidden&&!drag&&!tween&&performance.now()-lastInput>=4400)step(1)},3600);
 }
 function setOrbit(on){
  enabled=on;hero.classList.toggle('orbit-on',on);stage.hidden=!on;
  if(on){entrance=reduced.matches?0:performance.now();pos=nearest(current,pos);draw();request()}
  else{if(raf)cancelAnimationFrame(raf);raf=0;tween=null;if(autoTimer)toggleAuto()}
 }
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('.orbit-tools,.orbit-arrows,.orbit-caption'))return;
  lastInput=performance.now();tween=null;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,last:e.clientX,time:performance.now(),velocity:0,axis:null};
 });
 stage.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>8){
   drag.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';
   if(drag.axis==='x')stage.setPointerCapture(e.pointerId);
  }
  if(drag.axis!=='x')return;
  let now=performance.now(),ratio=stage.clientWidth<640?Math.max(130,Math.min(260,stage.clientWidth*.38)):260;
  pos=drag.start-dx/ratio;drag.velocity=-(e.clientX-drag.last)/Math.max(8,now-drag.time);drag.last=e.clientX;drag.time=now;draw();
 });
 function end(e){
  if(!drag)return;
  let d=drag;drag=null;
  if(d.axis==='x'){
   suppressClick=true;setTimeout(()=>suppressClick=false,120);
   let projection=stage.clientWidth<640?Math.max(-.5,Math.min(.5,d.velocity*2.4)):Math.max(-1.2,Math.min(1.2,d.velocity*6));
   rotate(Math.round(pos+projection));
  }
 }
 stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
 stage.addEventListener('pointerleave',e=>{if(drag&&drag.axis!=='x')end(e)});
 stage.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation()}},true);
 stage.addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
   e.preventDefault();step(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1);
  }
 });
 let wheelTime=0,wheelAcc=0,wheelLocked=false;
 stage.addEventListener('wheel',e=>{
  if(!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.2)return;
  e.preventDefault();let now=performance.now();
  if(now-wheelTime>160){wheelAcc=0;wheelLocked=false}wheelTime=now;
  if(wheelLocked)return;
  wheelAcc+=e.deltaX||e.deltaY;
  if(Math.abs(wheelAcc)>=70){step(Math.sign(wheelAcc));wheelAcc=0;wheelLocked=true}
 },{passive:false});
 const beforeOrbit=select;
 select=function(i){beforeOrbit(i);if(!internal){lastInput=performance.now();if(enabled)rotate(current);else pos=current}};
 new ResizeObserver(()=>draw()).observe(stage);
 new IntersectionObserver(es=>{inView=es[0].isIntersecting}).observe(stage);
 stage.hidden=false;hero.classList.add('orbit-on');entrance=reduced.matches?0:performance.now();draw();request();
})();
