import {NextResponse} from 'next/server';
import {appOrigin,randomToken,challenge,sign,STATE,cookieSettings,demoEnabled} from '../../../../../lib/admin/session';
import {adminRedirect} from '../../../../../lib/admin/http';
export const dynamic='force-dynamic';
export async function GET(){
 try{
  if(demoEnabled()||!process.env.GOOGLE_CLIENT_ID||!process.env.GOOGLE_CLIENT_SECRET||!process.env.ADMIN_API_SECRET)return adminRedirect('/admin/login?error=ADMIN_NOT_CONFIGURED');
  const state=randomToken(),verifier=randomToken(),url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search=new URLSearchParams({client_id:process.env.GOOGLE_CLIENT_ID,redirect_uri:appOrigin()+'/api/admin/auth/callback',response_type:'code',scope:'openid email profile',state,code_challenge:challenge(verifier),code_challenge_method:'S256',prompt:'select_account'}).toString();
  const res=NextResponse.redirect(url);res.cookies.set(STATE,sign({state,verifier},600,'oauth'),cookieSettings(600));return res;
 }catch{return adminRedirect('/admin/login?error=ADMIN_NOT_CONFIGURED')}
}
