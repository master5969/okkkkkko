// Local, cropped assets. The original archive remains unchanged.
const seasonPhotos=['pink-blossom','ducks-water','red-maple-roof','snow-temple'];
const galleries={
 spring:[['pink-blossom','春日花枝'],['white-blossom-roof','花枝与屋檐'],['mist-blossom','山雾花树'],['willow-water','垂柳与水面']],
 summer:[['lotus','夏日荷塘'],['summer-solstice','浓绿树冠'],['great-heat','盛夏林荫'],['ducks-water','水面禽鸟']],
 autumn:[['golden-canopy','金秋树冠'],['red-maple-roof','红叶古檐'],['osmanthus-window','桂花与窗棂'],['autumn-path','秋林小径']],
 winter:[['snow-temple','雪中山寺'],['winter-blossom','冬日花枝'],['white-blossom-tree','白色花树'],['rain-village','烟雨村落']]
};
const assetPath=n=>'assets/'+n+'.jpg';
function galleryTiles(items){
 const grid=el('div',undefined,'asset-collection');
 items.forEach(([file,title])=>{
  let b=button('',()=>{let img=el('img');img.src=assetPath(file);img.alt=title;img.style.cssText='width:100%;max-height:65vh;object-fit:contain;border-radius:12px';$('dialogBody').replaceChildren(el('h2',title),img);$('dialog').showModal()});
  b.className='asset-tile';let img=el('img');img.src=assetPath(file);img.alt=title;img.loading='lazy';b.append(img,el('span',title));grid.append(b);
 });return grid;
}
function applyVisuals(){
 const s=Math.floor(current/6), termFile='term-'+String(current).padStart(2,'0');
 document.querySelector('.hero .landscape').style.backgroundImage='url("'+assetPath(seasonPhotos[s])+'")';
 const scene=document.querySelector('.scroll-scene');
 scene.style.backgroundImage='linear-gradient(0deg,#273e3260,transparent 65%),url("'+assetPath(termFile)+'")';
 scene.querySelector('.scene-label').textContent=names[current]+' · 节气影像';
 let preview=$('termPreview');
 if(!preview){preview=el('div',undefined,'term-preview');preview.id='termPreview';$('terms').before(preview)}
 let img=el('img');img.src=assetPath(termFile);img.alt=names[current]+'节气影像';
 let info=el('div');info.append(el('h3',names[current]),el('p',season[s]+'季 · 点击下方节气切换画面','muted'));preview.replaceChildren(img,info);
}
const selectWithOriginalAssets=select;
select=function(i){selectWithOriginalAssets(i);applyVisuals()};
applyVisuals();
const seasonGallery=el('div');seasonGallery.id='seasonGallery';
$('scrollPanel').append(seasonGallery);
function updateGallery(){
 let s=Math.floor(current/6), key=['spring','summer','autumn','winter'][s];
 if(seasonGallery.dataset.season===key)return;
 seasonGallery.dataset.season=key;
 seasonGallery.replaceChildren(el('h3',season[s]+'季影像图集'),galleryTiles(galleries[key]));
}
const visualSelect=select;
select=function(i){visualSelect(i);updateGallery()};
updateGallery();
function modulePhoto(section,file,title){
 let slot=document.querySelector('#'+section+' .asset-slot');
 if(!slot)return;
 let img=el('img');img.src=assetPath(file);img.alt=title;img.className='module-photo';img.loading='lazy';
 slot.replaceWith(img,el('p',title,'gallery-caption'));
}
modulePhoto('farm','mountain-stream','山川水系影像 · 地域环境');
modulePhoto('culture','rain-village','烟雨古村 · 岁时文化场景');
modulePhoto('observe','lotus','物候观察示例 · 荷花');
