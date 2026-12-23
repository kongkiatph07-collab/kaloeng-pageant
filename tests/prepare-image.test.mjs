import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MAX_SOURCE_IMAGE_BYTES,MAX_UPLOAD_IMAGE_BYTES,validateSourceImage,fitImage} from '../src/lib/admin/prepare-image.ts';
test('accepts exactly 50 MiB JPEG PNG and WebP, rejects oversized or unsupported files',()=>{
 for(const type of ['image/jpeg','image/png','image/webp']){
  assert.doesNotThrow(()=>validateSourceImage({type,size:MAX_SOURCE_IMAGE_BYTES}));
  assert.throws(()=>validateSourceImage({type,size:MAX_SOURCE_IMAGE_BYTES+1}),/IMAGE_TOO_LARGE/);
  assert.throws(()=>validateSourceImage({type,size:0}),/INVALID_IMAGE_TYPE/);
 }
 assert.throws(()=>validateSourceImage({type:'image/svg+xml',size:10}),/INVALID_IMAGE_TYPE/);
});
test('image dimensions preserve aspect ratio and never upscale',()=>{
 assert.deepEqual(fitImage(6000,4000),{width:2400,height:1600});
 assert.deepEqual(fitImage(4000,6000),{width:1600,height:2400});
 assert.deepEqual(fitImage(100,80),{width:100,height:80});
 assert.throws(()=>fitImage(0,20),/IMAGE_DECODE_FAILED/);
});
test('prepared maximum base64 payload stays below both server limits',()=>{
 const base64=4*Math.ceil(MAX_UPLOAD_IMAGE_BYTES/3);
 assert.ok(base64<2800000);
 assert.ok(base64+1000<3200000);
});
test('50 MiB file is decoded and reduced before base64 upload; prepared image uses correct new MIME and name',async()=>{
 const {prepareImage}=await import('../src/lib/admin/prepare-image.ts');
 const original={createImageBitmap:globalThis.createImageBitmap,document:globalThis.document,FileReader:globalThis.FileReader};
 const draws=[];let closed=false;let encodes=0;let readSize=0;
 try{
  globalThis.createImageBitmap=async file=>{assert.equal(file.size,MAX_SOURCE_IMAGE_BYTES);return{width:6000,height:4000,close(){closed=true}}};
  globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({drawImage:(bitmap,x,y,w,h)=>draws.push([w,h])}),toBlob(cb,type){assert.equal(type,'image/webp');encodes++;cb(new Blob([new Uint8Array(encodes===1?MAX_UPLOAD_IMAGE_BYTES+1:1024*1024)],{type}))}})};
  globalThis.FileReader=class{async readAsDataURL(blob){readSize=blob.size;this.result='data:'+blob.type+';base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64');this.onload()}};
  const file=new File([new Uint8Array(MAX_SOURCE_IMAGE_BYTES)],'photo.png',{type:'image/png'});
  const result=await prepareImage(file);
  assert.deepEqual(draws,[[2400,1600]]);
  assert.equal(encodes,2);assert.equal(readSize,1024*1024);
  assert.equal(result.bytes,1024*1024);assert.equal(result.mime,'image/webp');assert.equal(result.name,'photo.webp');assert.equal(result.optimized,true);assert.ok(closed);
  assert.ok(JSON.stringify({action:'upload',file:{name:result.name,mime:result.mime,base64:result.base64}}).length<3200000);
 }finally{
  for(const [key,value] of Object.entries(original)){if(value===undefined)delete globalThis[key];else globalThis[key]=value}
 }
});
