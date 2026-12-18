// Curated scene backgrounds follow the same order as the 24 solar terms.
const termBackdropAssets=[
 'garden-blossom','pink-branches','flower-light','blossom-sky','garden-bridge','rain-village',
 'season-summer','lotus','season-summer','willow-water','ducks-water','great-heat',
 'autumn-lake','golden-branches','autumn-water','season-autumn','red-maple-roof','golden-canopy',
 'season-winter','snow-temple','season-winter','mountain-stream','winter-blossom','snow-temple'
];
const sceneBackdrop=el('div',undefined,'site-scene');
sceneBackdrop.setAttribute('aria-hidden','true');
const sceneLayers=[el('div',undefined,'site-scene-layer'),el('div',undefined,'site-scene-layer')];
sceneBackdrop.append(...sceneLayers);document.body.prepend(sceneBackdrop);
let sceneLayer=0,sceneTerm=-1;
function setSceneBackdrop(i){
 if(sceneTerm===i)return;sceneTerm=i;sceneLayer=1-sceneLayer;
 sceneLayers[sceneLayer].style.backgroundImage='url("'+assetPath(termBackdropAssets[i])+'")';
 sceneLayers[sceneLayer].classList.add('visible');sceneLayers[1-sceneLayer].classList.remove('visible');
}
const selectBeforeScenes=select;
select=function(i){selectBeforeScenes(i);setSceneBackdrop(current)};
setSceneBackdrop(current);
