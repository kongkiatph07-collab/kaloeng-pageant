// Browser-side preparation. Keep the existing authenticated upload and Drive limits.
export const MAX_SOURCE_IMAGE_BYTES=50*1024*1024;
export const MAX_UPLOAD_IMAGE_BYTES=2*1024*1024;
export const MAX_IMAGE_EDGE=2400;
export const IMAGE_TYPES=['image/jpeg','image/png','image/webp'] as const;
const targetBytes=MAX_UPLOAD_IMAGE_BYTES;
export function validateSourceImage(file:Pick<File,'size'|'type'>){
 if(!IMAGE_TYPES.some(type=>type===file.type)||file.size===0)throw Error('INVALID_IMAGE_TYPE');
 if(file.size>MAX_SOURCE_IMAGE_BYTES)throw Error('IMAGE_TOO_LARGE');
}
export function fitImage(width:number,height:number,maxEdge=MAX_IMAGE_EDGE){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)throw Error('IMAGE_DECODE_FAILED');
 const scale=Math.min(1,maxEdge/Math.max(width,height));
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
function asBlob(canvas:HTMLCanvasElement,quality:number):Promise<Blob>{
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('IMAGE_OPTIMIZE_FAILED')),'image/webp',quality));
}
function readBase64(blob:Blob):Promise<string>{
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>{const value=String(reader.result).split(',')[1];if(value)resolve(value);else reject(Error('IMAGE_OPTIMIZE_FAILED'))};
  reader.onerror=()=>reject(Error('IMAGE_OPTIMIZE_FAILED'));
  reader.onabort=()=>reject(Error('IMAGE_OPTIMIZE_FAILED'));
  reader.readAsDataURL(blob);
 });
}
export async function prepareImage(file:File){
 validateSourceImage(file);
 let bitmap:ImageBitmap;try{bitmap=await createImageBitmap(file)}catch{throw Error('IMAGE_DECODE_FAILED')}
 let blob:Blob=file;
 const canvas=document.createElement('canvas');
 try{
  const fitted=fitImage(bitmap.width,bitmap.height);
  // Keep already web-sized images intact. For larger ones, preserve aspect
  // ratio and alpha using WebP (canvas PNG fallback is also accepted).
  if(file.size>targetBytes||fitted.width!==bitmap.width||fitted.height!==bitmap.height){
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('IMAGE_OPTIMIZE_FAILED');
   let edge=MAX_IMAGE_EDGE;let found=false;
   for(let attempt=0;attempt<9&&!found;attempt++){
    const size=fitImage(bitmap.width,bitmap.height,edge);
    canvas.width=size.width;canvas.height=size.height;
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(bitmap,0,0,size.width,size.height);
    for(const quality of [0.9,0.8,0.68,0.55]){
     const encoded=await asBlob(canvas,quality);
     if(IMAGE_TYPES.some(type=>type===encoded.type)&&encoded.size>=12&&encoded.size<=targetBytes){blob=encoded;found=true;break}
    }
    edge=Math.floor(edge*0.78);
   }
   if(!found)throw Error('IMAGE_OPTIMIZE_FAILED');
  }
 }finally{bitmap.close();canvas.width=0;canvas.height=0}
 if(blob.size<12||blob.size>MAX_UPLOAD_IMAGE_BYTES)throw Error('IMAGE_OPTIMIZE_FAILED');
 const ext=blob.type==='image/jpeg'?'jpg':blob.type.split('/')[1];
 const name=blob===file?file.name:file.name.replace(/\.[^.]*$/,'').slice(0,90)+'.'+ext;
 return {name,mime:blob.type,base64:await readBase64(blob),bytes:blob.size,optimized:blob!==file};
}
