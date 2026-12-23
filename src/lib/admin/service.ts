import 'server-only';
import {createHmac,randomUUID} from 'node:crypto';
import {demoEnabled,type Identity} from './session';
import {demoRequest} from './demo';
export type Command={action:string;table?:string;id?:string;record?:Record<string,unknown>;version?:string;page?:number;search?:string;file?:{name:string;mime:string;base64:string}};
export class AdminError extends Error{constructor(public code:string){super(code)}}
export async function adminRequest<T>(identity:Identity,cmd:Command):Promise<T>{
 if(demoEnabled()){if(identity.email!=='demo@local.invalid'||identity.sub!=='local-demo')throw new AdminError('FORBIDDEN');return demoRequest(cmd) as T}
 const endpoint=process.env.GOOGLE_APPS_SCRIPT_URL||'',secret=process.env.ADMIN_API_SECRET||'';
 let url:URL;try{url=new URL(endpoint);if(url.protocol!=='https:'||url.hostname!=='script.google.com'||!/^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname)||secret.length<32)throw Error()}catch{throw new AdminError('ADMIN_NOT_CONFIGURED')}
 const body=JSON.stringify({identity,cmd,ts:Date.now(),nonce:randomUUID()});
 const signature=createHmac('sha256',secret).update(body,'utf8').digest('hex');
 try{const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body,signature}),cache:'no-store',signal:AbortSignal.timeout(45000),redirect:'follow'});if(!res.ok)throw new AdminError('SERVICE_UNAVAILABLE');const json=await res.json();if(!json.success)throw new AdminError(typeof json.error==='string'?json.error:'SERVICE_UNAVAILABLE');return json.data as T}catch(e){if(e instanceof AdminError)throw e;if(e instanceof Error&&e.name==='TimeoutError')throw new AdminError('TIMEOUT_CHECK_BEFORE_RETRY');throw new AdminError('SERVICE_UNAVAILABLE')}
}
