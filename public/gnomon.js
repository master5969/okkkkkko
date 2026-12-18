// Solar geometry in local apparent solar time. Angles are in radians internally.
function solarShadow(date,hour,latitude,height){
 const [y,m,d]=date.split('-').map(Number);
 const day=Math.floor((Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/86400000);
 const gamma=2*Math.PI/365*(day-1+(hour-12)/24);
 const dec=.006918-.399912*Math.cos(gamma)+.070257*Math.sin(gamma)-.006758*Math.cos(2*gamma)+.000907*Math.sin(2*gamma)-.002697*Math.cos(3*gamma)+.00148*Math.sin(3*gamma);
 const phi=latitude*Math.PI/180,H=(hour-12)*Math.PI/12;
 const east=-Math.cos(dec)*Math.sin(H);
 const north=Math.cos(phi)*Math.sin(dec)-Math.sin(phi)*Math.cos(dec)*Math.cos(H);
 const up=Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(H);
 const altitude=Math.asin(Math.max(-1,Math.min(1,up)))*180/Math.PI;
 if(up<=0.001)return {altitude,daylight:false,dec:dec*180/Math.PI};
 const x=-height*east/up,z=-height*north/up;
 return {altitude,daylight:true,dec:dec*180/Math.PI,x,z,length:Math.hypot(x,z),bearing:(Math.atan2(x,z)*180/Math.PI+360)%360};
}
(()=>{
 const previousPlay=renderPlay;
 let state={date:'2026-03-20',hour:12,latitude:35,height:1,challenge:false,answered:false,score:0,target:0};
 const compass=b=>['北','东北','东','东南','南','西南','西','西北'][Math.round(b/45)%8];
 function scene(model){
  let scale=Math.min(100,220/(state.height*.95),model.daylight?205/Math.max(Math.abs(model.x),Math.abs(model.z),1):100);
  let ox=380,oy=260,top=oy-state.height*scale*.95;
  let tx=model.daylight?ox+model.x*scale:ox,ty=model.daylight?oy-model.z*scale*.44:oy;
  let reveal=!state.challenge||state.answered;
  let sunX=380+(state.hour-12)*33,sunY=150-Math.max(0,model.altitude)*1.1;
  let grid='';
  for(let i=-6;i<=6;i++){
   let x=380+i*47;
   grid+='<path d="M'+x+' 175L'+(380+i*77)+' 345"/>';
  }
  for(let i=0;i<7;i++){let y=175+i*28;grid+='<path d="M0 '+y+'H760"/>'}
  return '<svg viewBox="0 0 760 365" role="img" aria-label="圭表与太阳影长示意">'+
   '<defs><linearGradient id="gnSky" x2="0" y2="1"><stop stop-color="#a8c7c6"/><stop offset="1" stop-color="#e6e0c7"/></linearGradient><linearGradient id="gnLand" x2="0" y2="1"><stop stop-color="#c4c9ac"/><stop offset="1" stop-color="#e8dfc4"/></linearGradient></defs>'+
   '<rect width="760" height="175" fill="url(#gnSky)"/><rect y="175" width="760" height="190" fill="url(#gnLand)"/>'+
   '<path d="M0 160L85 126 160 151 245 111 345 162 450 123 550 151 650 114 760 158V175H0Z" fill="#78998a" opacity=".55"/>'+
   '<g stroke="#718a73" stroke-width="1" opacity=".28" fill="none">'+grid+'</g>'+
   (model.daylight?'<circle cx="'+Math.max(28,Math.min(732,sunX))+'" cy="'+sunY+'" r="15" fill="#f2d191" stroke="#c99c50" stroke-width="2"/>':'')+
   '<ellipse cx="'+ox+'" cy="'+oy+'" rx="35" ry="8" fill="#777e61" opacity=".35"/>'+
   (model.daylight&&reveal?'<path d="M'+(ox-5)+' '+oy+'L'+tx+' '+ty+'L'+(ox+5)+' '+oy+'Z" fill="#344b42" opacity=".7"/><circle cx="'+tx+'" cy="'+ty+'" r="4" fill="#a74434"/>':'')+
   '<path d="M'+(ox-5)+' '+oy+'L'+(ox-3)+' '+top+'L'+(ox+4)+' '+top+'L'+(ox+6)+' '+oy+'Z" fill="#826a42" stroke="#594c35" stroke-width="1.5"/>'+
   '<path d="M'+(ox-23)+' '+(oy+5)+'h48l9 8h-66z" fill="#9b8e6a" stroke="#71684b"/>'+
   '<g fill="#344d42" font-size="13" font-family="sans-serif"><text x="18" y="25">圭表测影 · 几何示意</text><text x="18" y="346">西 ←　东西方向　→ 东</text><text x="665" y="195">北 ↑</text>'+
   '<text x="'+(ox+12)+'" y="'+(top+12)+'">表 '+state.height.toFixed(1)+' m</text>'+
   (model.daylight&&reveal?'<text x="'+Math.max(12,Math.min(620,tx+8))+'" y="'+Math.max(190,Math.min(335,ty-8))+'">影端</text>':'')+
   '</g></svg>';
 }
 function mount(){
  let body=$('playBody');body.replaceChildren(el('h3','圭表测影 · 互动实验'),el('p','调整太阳时、日期与纬度，观察直立表杆在水平地面上的影子。','muted'));
  let lab=el('div',undefined,'gnomon-lab'),view=el('div',undefined,'gnomon-view'),controls=el('div',undefined,'gnomon-controls'),read=el('div',undefined,'gnomon-readout'),game=el('div',undefined,'gnomon-game');
  lab.append(view,controls,read,game);body.append(lab);
  function update(){
   let model=solarShadow(state.date,state.hour,state.latitude,state.height);
   view.innerHTML=scene(model);read.replaceChildren();
   let metrics=[['太阳高度',model.altitude.toFixed(1)+'°'],['太阳赤纬',model.dec.toFixed(1)+'°'],
    ['影长',state.challenge&&!state.answered?'待猜测':model.daylight?model.length.toFixed(2)+' m':'无日照'],
    ['影向',state.challenge&&!state.answered?'待猜测':model.daylight?compass(model.bearing)+' · '+model.bearing.toFixed(0)+'°':'—']];
   metrics.forEach(([k,v])=>{let item=el('div');item.append(el('small',k),el('strong',v));read.append(item)});
  }
  function control(label,key,type,min,max,step,format){
   let l=el('label'),caption=el('span',label+' · '+format(state[key])),input=el('input');input.type=type;
   if(min!==undefined){input.min=min;input.max=max;input.step=step}
   input.value=state[key];input.disabled=state.challenge&&!state.answered;
   input.oninput=()=>{if(!input.value)return;state[key]=type==='date'?input.value:+input.value;caption.textContent=label+' · '+format(state[key]);update()};
   l.append(caption,input);controls.append(l);
  }
  control('日期','date','date',undefined,undefined,undefined,String);
  control('地方太阳时','hour','range',6,18,.25,h=>Math.floor(h)+':'+String(Math.round((h%1)*60)).padStart(2,'0'));
  control('纬度','latitude','range',-60,65,1,n=>n+'°');
  control('表高','height','range',.5,3,.1,n=>n.toFixed(1)+' m');
  function gameUI(){
   game.replaceChildren(el('h3','测影挑战'),el('p','根据日期、太阳时与纬度，估算影长。误差在 15% 内即可得分。','muted'));
   if(!state.challenge){game.append(button('开始挑战',()=>{state.challenge=true;state.answered=false;state.score=0;newRound()}));return}
   game.append(el('p','当前得分 · '+state.score));
   if(!state.answered){
    let input=el('input');input.type='number';input.min=0;input.step=.01;input.placeholder='影长 / m';
    let feedback=el('p');feedback.setAttribute('aria-live','polite');
    game.append(input,button('提交估算',()=>{
     if(input.value===''||!Number.isFinite(+input.value)||+input.value<0){feedback.textContent='请输入非负影长。';return}
     let result=solarShadow(state.date,state.hour,state.latitude,state.height);
     let error=Math.abs(+input.value-result.length)/Math.max(result.length,.05);
     state.answered=true;if(error<=.15)state.score++;
     mount();$('playBody').append(el('p',error<=.15?'估算准确，获得 1 分。':'本轮误差 '+(error*100).toFixed(1)+'%，可以继续挑战。','reading-note'));
    }),feedback);
   }else game.append(button('下一题',()=>{state.answered=false;newRound()}));
   game.append(button('返回自由实验',()=>{state.challenge=false;state.answered=false;mount()}));
  }
  function newRound(){
   let month=1+Math.floor(Math.random()*12),day=1+Math.floor(Math.random()*27);
   state.date='2026-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
   state.hour=10+Math.floor(Math.random()*5)*.5;state.latitude=25+Math.floor(Math.random()*21);state.height=1;
   mount();
  }
  update();gameUI();
  let explanation=el('details',undefined,'reading-section');
  explanation.append(el('summary','查看数学模型'),el('p','设表高 h、太阳高度角 α，水平地面影长 L = h / tan α。模型使用太阳赤纬的周年近似式及地方太阳时的时角，计算太阳的东、北、上分量，再投影得到影端。太阳位于地平线下时不显示影长。','reading-note'),el('p','此处采用地方太阳时，忽略地形、折射及钟表时与太阳时的差异。','muted'));
  body.append(explanation);
 }
 renderPlay=function(){previousPlay();if(playIndex===0)mount()};
})();
