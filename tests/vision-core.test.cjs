'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vision=require('../js/vision-core.js');
const original={exposure:-.5,contrast:10,highlights:0,shadows:0,saturation:3,vibrance:0,clarity:0,temperature:12,curve_rgb_0:8};
const recommended={exposure:.5,contrast:30,highlights:-18,shadows:14,saturation:-5,vibrance:10,clarity:6};
test('0% preserves settings',()=>assert.deepEqual(vision.blend(original,recommended,0),original));
test('100% matches recommendations and preserves unrelated settings',()=>assert.deepEqual(vision.blend(original,recommended,100),{...original,...recommended}));
test('50% blends relative to current edits',()=>assert.deepEqual(vision.blend(original,recommended,50,['exposure','contrast']),{...original,exposure:0,contrast:20}));
test('no selection keeps all settings',()=>assert.deepEqual(vision.blend(original,recommended,100,[]),original));
test('unknown keys are ignored and inputs unchanged',()=>{const before={...original};const out=vision.blend(original,{...recommended,temperature:100},100,['temperature']);assert.deepEqual(out,before);assert.deepEqual(original,before);assert.notEqual(out,original);});
test('values are clamped to editor ranges',()=>{const out=vision.blend(original,{...recommended,exposure:10,contrast:-1000},100);assert.equal(out.exposure,2);assert.equal(out.contrast,-100);});
test('invalid strength rejected',()=>assert.throws(()=>vision.blend(original,recommended,NaN),TypeError));

const balanced={p05:46,p50:129,p95:208,sat:.303,dark:0,bright:.006,clip:.007};
test('moderate photo gets meaningful natural targets',()=>{const p=vision.recommend(balanced);assert.ok(p.contrast>=8);assert.ok(p.vibrance>=7);assert.ok(p.clarity>=5);assert.equal(p.exposure,0);});
test('expressive mode is distinctly stronger than natural',()=>{const n=vision.recommend(balanced),e=vision.recommend(balanced,'neutral','expressive');assert.ok(e.contrast>=n.contrast+8);assert.ok(e.vibrance>=n.vibrance+8);assert.ok(e.clarity>n.clarity);});
test('low exposure lifts dark tones, bright exposure is reduced',()=>{assert.ok(vision.recommend({...balanced,p05:12,p50:65,p95:145}).exposure>=.4);assert.ok(vision.recommend({...balanced,p05:80,p50:205,p95:245}).exposure<0);});
test('clipped highlights and strong saturation constrain expressive boost',()=>{const p=vision.recommend({...balanced,p95:252,clip:.25,bright:.08,sat:.7},'landscape','expressive');assert.ok(p.highlights<0);assert.ok(p.contrast<=10);assert.ok(p.vibrance<=0);assert.ok(p.saturation<=0);assert.ok(p.exposure<=.1);});
test('portrait avoids excessive texture; monochrome remains monochrome',()=>{assert.ok(vision.recommend(balanced,'portrait').clarity<=0);assert.equal(vision.recommend(balanced,'mono').saturation,-100);assert.equal(vision.recommend({...balanced,sat:0}).vibrance,0);});
test('soft style differs from natural and strength/selection remain respected',()=>{const n=vision.recommend(balanced),s=vision.recommend(balanced,'neutral','soft');assert.ok(s.contrast<n.contrast);const before=Object.fromEntries(vision.keys.map(k=>[k,0]));assert.deepEqual(vision.blend(before,n,0),before);assert.equal(vision.blend(before,n,50,['contrast']).vibrance,0);});

test('genre targets give portraits optional skin smoothing, landscapes richer color and detail',()=>{const p=vision.recommend(balanced,'portrait'),l=vision.recommend(balanced,'landscape'),n=vision.recommend(balanced);assert.ok(p.skinSmooth>=30);assert.ok(p.sharpness<=6);assert.equal(n.skinSmooth,undefined);assert.ok(l.vibrance>n.vibrance);assert.ok(l.microContrast>0);assert.ok(l.dehaze>0);assert.equal(l.skinSmooth,undefined);});
test('skin correction can be deselected and is bounded',()=>{const p={...original,skinSmooth:0};assert.equal(vision.blend(p,{skinSmooth:200},100,['skinSmooth']).skinSmooth,100);assert.equal(vision.blend(p,{skinSmooth:42},100,[]).skinSmooth,0);});
