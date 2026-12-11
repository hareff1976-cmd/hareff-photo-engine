'use strict';
require('./vision-core.test.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
test('scripts parse and all precache assets exist',()=>{
  const html=fs.readFileSync('index.html','utf8');
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length,4);
  for(const m of scripts){const src=m[1].match(/src="([^"]+)"/);new vm.Script(src?fs.readFileSync(src[1],'utf8'):m[2],{filename:src?src[1]:'index-inline.js'});}
  const sw=fs.readFileSync('sw.js','utf8');new vm.Script(sw);
  const assets=sw.match(/const ASSETS = \[([\s\S]*?)\];/)[1];
  for(const m of assets.matchAll(/'([^']+)'/g))assert.ok(fs.existsSync(m[1]),m[1]);
  for(const p of ['./js/vision-core.js','./js/vision-ui.js','./js/workspace-ui.js','./css/premium-black.css'])assert.ok(assets.includes(p));
});

test('Premium Black stylesheet and workspace adapter are loaded',()=>{
  const html=fs.readFileSync('index.html','utf8');
  assert.match(html,/<link rel="stylesheet" href="\.\/css\/premium-black\.css">/);
  assert.match(html,/<script src="\.\/js\/workspace-ui\.js"><\/script>/);
  assert.ok(html.indexOf('js/vision-ui.js')<html.indexOf('js/workspace-ui.js'));
  const css=fs.readFileSync('css/premium-black.css','utf8');
  assert.match(css,/@media\(min-width:851px\)/);
  assert.match(css,/@media\(max-width:850px\)/);
  assert.match(css,/prefers-reduced-motion/);
});

test('Vision has compact scroll body, separate footer and expandable diagnostics',()=>{const ui=fs.readFileSync('js/vision-ui.js','utf8');const css=fs.readFileSync('css/premium-black.css','utf8');assert.ok(ui.includes('panel.replaceChildren(heading,body,actions)'));assert.ok(ui.includes("details.id='hvVisionDetails'"));assert.ok(css.includes('.hv-vision-body'));assert.ok(css.includes('body.hv-vision-mobile-nav #hvVisionOpen'));});

test('adaptive recommendations change real editor RGB pixels on a synthetic photo',()=>{
 const html=fs.readFileSync('index.html','utf8');
 const start=html.indexOf('function processPixels('),end=html.indexOf('// Mask geometry',start);
 assert.ok(start>=0&&end>start);
 const context=vm.createContext({reduceNoise(){},applyDehaze(){},enhanceDetails(){}});
 vm.runInContext(html.slice(start,end)+'\nthis.run=processPixels;',context);
 const vision=require('../js/vision-core.js');
 const p=vision.recommend({p05:46,p50:129,p95:208,sat:.303,dark:0,bright:.006,clip:.007});
 const base={temperature:0,tint:0,sharpness:0,...Object.fromEntries(vision.keys.map(k=>[k,0]))};
 const src=new Uint8ClampedArray([65,80,95,255,90,120,145,255,145,130,100,255,195,205,170,255]);
 const out=new Uint8ClampedArray(context.run(src.slice().buffer,2,2,{...base,...p},1));
 assert.ok(out.some((v,i)=>i%4!==3&&Math.abs(v-src[i])>=3));
 assert.deepEqual([...out].filter((_,i)=>i%4===3),[255,255,255,255]);
});
