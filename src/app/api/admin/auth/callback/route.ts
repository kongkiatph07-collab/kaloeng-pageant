import {cookies} from 'next/headers';
import {appOrigin,verify,sign,STATE,SESSION,cookieSettings,demoEnabled} from '../../../../../lib/admin/session';
import {adminRequest,AdminError} from '../../../../../lib/admin/service';
import {adminRedirect} from '../../../../../lib/admin/http';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 let code='LOGIN_FAILED';try{
  if(demoEnabled())throw Error();
  const p=new URL(req.url).searchParams,stored=verify<{state:string;verifier:string}>((await cookies()).get(STATE)?.value,'oauth');
  if(!stored||!p.get('code')||p.get('state')!==stored.state||p.has('error'))throw Error();
  const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code:p.get('code')!,client_id:process.env.GOOGLE_CLIENT_ID||'',client_secret:process.env.GOOGLE_CLIENT_SECRET||'',redirect_uri:appOrigin()+'/api/admin/auth/callback',grant_type:'authorization_code',code_verifier:stored.verifier}),cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!tr.ok)throw Error();const token=await tr.json();if(typeof token.access_token!=='string')throw Error();
  const ur=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+token.access_token},cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!ur.ok)throw Error();const user=await ur.json();
  const email=String(user.email||'').toLowerCase();const sub=String(user.sub||'');
  // Accept Google-controlled Gmail or Workspace identities only; no third-party email login.
  if(user.email_verified!==true||!/^\d{6,40}$/.test(sub)||!email.includes('@')||(!email.endsWith('@gmail.com')&&!(typeof user.hd==='string'&&user.hd)))throw new AdminError('FORBIDDEN');
  await adminRequest({email,sub},{action:'actor'});
  const res=adminRedirect('/admin');res.cookies.set(SESSION,sign({email,sub},28800,'session'),cookieSettings(28800));res.cookies.set(STATE,'',cookieSettings(0));return res;
 }catch(e){if(e instanceof AdminError)code=e.code;const res=adminRedirect('/admin/login?error='+encodeURIComponent(code));res.cookies.set(STATE,'',cookieSettings(0));res.cookies.set(SESSION,'',cookieSettings(0));return res}
}
