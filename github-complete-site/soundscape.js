// Local seasonal audio. Playback starts only after a user gesture.
const tracks=['spring','summer','autumn','winter'];
const trackNames=['春','夏','秋','冬'];
const soundtrack=new Audio();
soundtrack.loop=true;
soundtrack.volume=.45;
let soundEnabled=false, soundSeason=-1;
function updateSoundButton(){
 $('sound').textContent=soundEnabled?'♫ 音景 · 播放中':'♫ 音景';
 $('sound').setAttribute('aria-pressed',String(soundEnabled));
}
function syncSound(){
 const s=Math.floor(current/6);
 if(s===soundSeason)return;
 soundSeason=s;
 soundtrack.src='audio/'+tracks[s]+'.mp3';
 if(soundEnabled)soundtrack.play().catch(()=>{soundEnabled=false;updateSoundButton()});
}
const selectBeforeSound=select;
select=function(i){selectBeforeSound(i);syncSound()};
syncSound();
function toggleSound(){
 if(soundEnabled){soundtrack.pause();soundEnabled=false;updateSoundButton();return}
 syncSound();
 soundtrack.play().then(()=>{soundEnabled=true;updateSoundButton()}).catch(()=>{soundEnabled=false;updateSoundButton();alert('音频无法播放，请检查本地音频文件。')});
}
$('sound').onclick=()=>{
 const body=$('dialogBody');
 body.replaceChildren(el('h2','四季音景'),el('p','当前季节 · '+trackNames[Math.floor(current/6)]+'季'));
 let play=button(soundEnabled?'暂停音乐':'播放当前季节',()=>{toggleSound();play.textContent=soundEnabled?'播放当前季节':'暂停音乐'});
 let volume=el('input');volume.type='range';volume.min=0;volume.max=100;volume.value=Math.round(soundtrack.volume*100);
 volume.setAttribute('aria-label','音量');volume.oninput=()=>soundtrack.volume=+volume.value/100;
 let loop=el('input');loop.type='checkbox';loop.checked=soundtrack.loop;loop.onchange=()=>soundtrack.loop=loop.checked;
 let label=el('label','循环播放 ');label.append(loop);
 body.append(play,el('p','音量'),volume,el('p'),label,el('p','切换节气时自动切换对应季节的音乐。','muted'));
 $('dialog').showModal();
};
soundtrack.addEventListener('ended',()=>{soundEnabled=false;updateSoundButton()});
updateSoundButton();
