// Small pointer feedback on conventional controls. Preserve custom scene gestures.
document.addEventListener('pointerdown',event=>{
 const b=event.target.closest('button');
 if(!b||b.disabled||event.button!==0||b.matches('.orbit-disc,.momentum-card,.asset-tile,.solar-wheel button')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const rect=b.getBoundingClientRect();if(!rect.width||!rect.height)return;
 if(getComputedStyle(b).position==='static')b.style.position='relative';
 const size=Math.max(rect.width,rect.height)*1.3;
 const ripple=document.createElement('span');ripple.className='interaction-ripple';ripple.setAttribute('aria-hidden','true');
 Object.assign(ripple.style,{width:size+'px',height:size+'px',left:(event.clientX-rect.left)+'px',top:(event.clientY-rect.top)+'px'});
 b.append(ripple);ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
});
