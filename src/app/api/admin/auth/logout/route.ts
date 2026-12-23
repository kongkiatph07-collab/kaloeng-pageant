import {SESSION,STATE,cookieSettings} from '../../../../../lib/admin/session';
import {adminRedirect,sameOrigin,json} from '../../../../../lib/admin/http';
export async function POST(req:Request){if(!sameOrigin(req))return json({success:false,error:'FORBIDDEN'},403);const r=adminRedirect('/admin/login');r.cookies.set(SESSION,'',cookieSettings(0));r.cookies.set(STATE,'',cookieSettings(0));return r}
