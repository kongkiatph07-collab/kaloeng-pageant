import {demoEnabled,sign,SESSION,cookieSettings} from '../../../../../lib/admin/session';
import {adminRedirect,sameOrigin,json} from '../../../../../lib/admin/http';
export async function POST(req:Request){if(!demoEnabled()||!sameOrigin(req))return json({success:false,error:'FORBIDDEN'},403);const r=adminRedirect('/admin');r.cookies.set(SESSION,sign({email:'demo@local.invalid',sub:'local-demo'},28800,'session'),cookieSettings(28800));return r}
