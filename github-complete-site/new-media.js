// Supplemental illustrations for the interactive exhibits.
const playBeforeMedia=renderPlay;
renderPlay=function(){
 playBeforeMedia();
 const body=$('playBody');
 if(playIndex===1){
  const old=body.querySelector('.module-photo');
  const photo=el('img');photo.src=assetPath('farm-paddy');photo.alt='传统水田农事场景';photo.className='module-photo';
  if(old)old.replaceWith(photo);
  const group=el('div',undefined,'reading-section');
  group.append(el('h3','一亩田 · 农事影像'),el('p','点击图片查看完整画面。影像用于场景示意，具体农时以节气资料为准。','muted'),galleryTiles([['farm-transplant','水田插秧'],['farm-workers','田间劳作'],['farm-seedlings','秧苗'],['farm-rice-water','水田与秧苗'],['farm-paddy','水田景观']]));
  body.append(group);
 }
 if(playIndex===0){
  const old=body.querySelector('.module-photo');
  if(old){old.src=assetPath('gnomon-site');old.alt='圭表测影实景示例'}
  const group=el('details',undefined,'reading-section');
  group.append(el('summary','圭表测影 · 图解资料'),galleryTiles([['gnomon-diagram','圭表结构示意'],['shadow-wheel-dark','日影轨迹图'],['shadow-wheel','日影观测轮'],['shadow-comparison','日影对照图']]));
  body.append(group);
 }
};
const referencePanel=el('details',undefined,'reading-section');
referencePanel.append(el('summary','节气与物候 · 图像资料'),galleryTiles([['solar-terms-art','二十四节气图'],['phenology-art','物候图解'],['four-seasons','四季景象']]));
$('atlas').querySelector('.panel').append(referencePanel);
renderPlay();
