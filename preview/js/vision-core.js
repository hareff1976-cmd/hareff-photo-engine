/* HV Vision 2.0 — pure adjustment blending, independent of DOM and image engine. */
(function(root){
  'use strict';
  const keys=Object.freeze(['exposure','contrast','highlights','shadows','saturation','vibrance','clarity']);
  function blend(current,recommended,percent,selected=keys){
    if(!current||!recommended||!Number.isFinite(percent))throw new TypeError('Invalid Vision settings');
    const t=Math.max(0,Math.min(100,percent))/100;
    const enabled=new Set(selected);
    const result={...current};
    if(t===0)return result;
    for(const k of keys){
      if(!enabled.has(k))continue;
      const a=current[k],b=recommended[k];
      if(!Number.isFinite(a)||!Number.isFinite(b))continue;
      const v=a+(b-a)*t;
      result[k]=k==='exposure'?Math.max(-2,Math.min(2,Math.round(v*20)/20)):Math.max(-100,Math.min(100,Math.round(v)));
    }
    return result;
  }
  const api=Object.freeze({keys,blend});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.HVVisionCore=api;
})(globalThis);
