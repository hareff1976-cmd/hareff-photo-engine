/* HV Vision 2.0 — pure adjustment blending, independent of DOM and image engine. */
(function(root){
  'use strict';
  const keys=Object.freeze(['exposure','contrast','highlights','shadows','saturation','vibrance','clarity','skinSmooth','sharpness','dehaze','microContrast']);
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
      result[k]=k==='exposure'?Math.max(-2,Math.min(2,Math.round(v*20)/20)):Math.max(['skinSmooth','sharpness'].includes(k)?0:-100,Math.min(100,Math.round(v)));
    }
    return result;
  }
  // Continuous, bounded targets from original-image statistics. No assumed neutral white point.
  function recommend(a,genre='neutral',style='natural'){
    if(!a||!['p05','p50','p95','sat','dark','bright','clip'].every(k=>Number.isFinite(a[k])))throw new TypeError('Invalid image analysis');
    const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), q=v=>Math.round(v), span=a.p95-a.p05;
    const expressive=style==='expressive',soft=style==='soft';
    const target=genre==='portrait'?143:132;
    let exposure=clamp(Math.log2(target/Math.max(20,a.p50))*1.25,-.65,.65);
    if(a.p50>target-9&&a.p50<target+9)exposure=0;
    const risk=clamp(Math.max((a.p95-215)/35,(a.bright-.005)/.035,(a.clip-.03)/.15),0,1);
    if(exposure>0)exposure*=1-.88*risk;
    let contrast=clamp((190-span)*.32,-14,24);
    let shadows=clamp((40-a.p05)*.75+Math.max(0,115-a.p50)*.16+Math.max(0,a.dark-.015)*65,0,38);
    let highlights=-clamp((a.p95-207)*.64+Math.max(0,a.bright-.003)*110+Math.max(0,a.clip-.025)*30+Math.max(0,exposure)*14,0,40);
    let saturation=clamp((.36-a.sat)*32,-15,9);
    let vibrance=clamp((.43-a.sat)*65, -12,22);
    let clarity=genre==='portrait'?-3:genre==='landscape'?14:genre==='architecture'?16:genre==='product'?9:6;
    if(expressive){contrast+=10;vibrance+=10;saturation+=4;clarity+=genre==='portrait'?3:7;highlights-=4;shadows+=5;}
    if(soft){contrast-=12;vibrance-=6;saturation-=5;clarity-=8;shadows+=4;}
    if(genre==='portrait'){vibrance*=.7;saturation*=.65;contrast*=.75;}
    if(genre==='landscape'){vibrance+=9;saturation+=3;contrast+=4;}
    if(genre==='architecture'){contrast+=4;vibrance+=2;}
    if(genre==='product'){saturation*=.6;vibrance*=.65;}
    // Protect strong highlights and strongly saturated channels, even in expressive mode.
    if(risk>.55){contrast=Math.min(contrast,10);highlights=Math.min(highlights,-12*risk);}
    if(a.sat>.55||a.clip>.12){saturation=Math.min(saturation,0);vibrance=Math.min(vibrance,0);}
    // Preserve intentionally monochrome originals; explicit monochrome mode desaturates.
    if(a.sat<.025){saturation=0;vibrance=0;}
    if(genre==='mono'){saturation=-100;vibrance=0;}
    const result={exposure:Math.round(clamp(exposure,-.65,.65)*20)/20,contrast:q(clamp(contrast,-24,32)),highlights:q(clamp(highlights,-45,0)),shadows:q(clamp(shadows,0,42)),saturation:q(clamp(saturation,-100,14)),vibrance:q(clamp(vibrance,-20,32)),clarity:q(clamp(clarity,-12,24))};
    if(genre==='portrait'){result.skinSmooth=soft?50:expressive?30:42;result.sharpness=soft?3:6;}
    if(genre==='landscape'){result.dehaze=q(clamp((190-span)*.24+(expressive?7:4),0,risk>.55?5:18));result.sharpness=expressive?20:soft?7:14;result.microContrast=expressive?14:soft?3:8;}
    if(genre==='architecture'){result.sharpness=expressive?23:soft?10:17;result.microContrast=expressive?15:soft?4:9;}
    if(genre==='product'){result.sharpness=expressive?18:soft?6:12;result.microContrast=expressive?9:soft?2:5;}
    if(genre==='mono'){result.sharpness=soft?6:14;result.microContrast=soft?2:10;}
    return result;
  }
  const api=Object.freeze({keys,blend,recommend});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.HVVisionCore=api;
})(globalThis);
