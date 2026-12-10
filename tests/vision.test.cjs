'use strict';
require('./vision-core.test.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
test('scripts parse and all precache assets exist',()=>{
  const html=fs.readFileSync('index.html','utf8');
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length,3);
  for(const m of scripts){const src=m[1].match(/src="([^"]+)"/);new vm.Script(src?fs.readFileSync(src[1],'utf8'):m[2],{filename:src?src[1]:'index-inline.js'});}
  const sw=fs.readFileSync('sw.js','utf8');new vm.Script(sw);
  const assets=sw.match(/const ASSETS = \[([\s\S]*?)\];/)[1];
  for(const m of assets.matchAll(/'([^']+)'/g))assert.ok(fs.existsSync(m[1]),m[1]);
  for(const p of ['./js/vision-core.js','./js/vision-ui.js'])assert.ok(assets.includes(p));
});
