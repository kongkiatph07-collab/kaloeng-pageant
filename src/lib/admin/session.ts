import 'server-only';
import {createHmac,randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {cookies} from 'next/headers';
export type Identity={email:string;sub:string};
export const demoEnabled=()=>process.env.NODE_ENV==='development'&&process.env.ADMIN_DEMO==='1';
const globalDemo=globalThis as typeof globalThis & {__kaloengDemoSecret?:string};
function secret(){if(demoEnabled())return globalDemo.__kaloengDemoSecret??=randomBytes(32).toString('hex');const s=process.env.ADMIN_SESSION_SECRET||'';if(s.length<32)throw Error('ADMIN_NOT_CONFIGURED');return s}
export const appOrigin=()=>{const u=new URL(process.env.APP_ORIGIN||process.env.SITE_URL||'http://localhost:3000');if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))throw Error('ADMIN_NOT_CONFIGURED');return u.origin};
const encode=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url');
export function sign(value:unknown,seconds:number,purpose:string){const payload=encode({value,exp:Math.floor(Date.now()/1000)+seconds,purpose});return payload+'.'+createHmac('sha256',secret()).update(payload).digest('base64url')}
export function verify<T>(token:string|undefined,purpose:string):T|null{try{if(!token||token.length>4096)return null;const [p,s,...rest]=token.split('.');if(!p||!s||rest.length)return null;const a=Buffer.from(s,'base64url'),b=createHmac('sha256',secret()).update(p).digest();if(a.length!==b.length||!timingSafeEqual(a,b))return null;const v=JSON.parse(Buffer.from(p,'base64url').toString());return v.purpose===purpose&&Number.isFinite(v.exp)&&v.exp>Date.now()/1000?v.value:null}catch{return null}}
export const SESSION='kaloeng_admin_session',STATE='kaloeng_google_state';
export const cookieSettings=(maxAge:number)=>({httpOnly:true,sameSite:'lax' as const,secure:appOrigin().startsWith('https:'),path:'/',maxAge});
export async function getIdentity():Promise<Identity|null>{const v=verify<Identity>((await cookies()).get(SESSION)?.value,'session');return v&&typeof v.email==='string'&&typeof v.sub==='string'?v:null}
export const randomToken=()=>randomBytes(32).toString('base64url');
export const challenge=(v:string)=>createHash('sha256').update(v).digest('base64url');
