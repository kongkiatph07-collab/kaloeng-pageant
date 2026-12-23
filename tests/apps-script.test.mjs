import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const ctx=vm.createContext({Date,Number,String,Set,JSON});
for(const f of ['Config','Security','Validation'])vm.runInContext(fs.readFileSync(new URL('../apps-script/'+f+'.gs',import.meta.url),'utf8'),ctx);
test('GAS schema, published checks, draft, future and settings protection',()=>{assert.equal(vm.runInContext('Object.keys(SCHEMA).length',ctx),20);assert.equal(vm.runInContext("allowed_('News',{ID:'x',IsPublished:false},Date.now())",ctx),false);assert.equal(vm.runInContext("allowed_('News',{ID:'x',IsPublished:true,PublishedAt:'2099-01-01'},Date.now())",ctx),false);assert.equal(vm.runInContext("allowed_('Settings',{Key:'secret'},Date.now())",ctx),false)});
test('GAS validation limits and URL safety',()=>{assert.throws(()=>vm.runInContext("validate_({limit:10000})",ctx));assert.equal(vm.runInContext("safeUrl_('javascript:alert(1)',false)",ctx),'')});
