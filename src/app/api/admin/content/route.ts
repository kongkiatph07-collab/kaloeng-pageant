import {getIdentity} from '../../../../lib/admin/session';
import {adminRequest,AdminError,type Command} from '../../../../lib/admin/service';
import {sameOrigin,json} from '../../../../lib/admin/http';
import {allowedTable} from '../../../../lib/admin/schema';
import {revalidatePath} from 'next/cache';
export const dynamic='force-dynamic';
export const maxDuration=60;
const actions=['dashboard','list','create','update','delete','upload'];
export async function POST(req:Request){
 if(!sameOrigin(req))return json({success:false,error:'FORBIDDEN'},403);
 const identity=await getIdentity();if(!identity)return json({success:false,error:'UNAUTHENTICATED'},401);
 if(!req.headers.get('content-type')?.startsWith('application/json'))return json({success:false,error:'INVALID_REQUEST'},400);
 try{
  const len=Number(req.headers.get('content-length')||0);if(len>3200000)return json({success:false,error:'INVALID_REQUEST'},413);
  const raw=await req.text();if(raw.length>3200000)return json({success:false,error:'INVALID_REQUEST'},413);
  const cmd=JSON.parse(raw) as Command;
  if(!cmd||!actions.includes(cmd.action)||(['list','create','update','delete'].includes(cmd.action)&&(!cmd.table||!allowedTable(cmd.table))))return json({success:false,error:'INVALID_REQUEST'},400);
  const data=await adminRequest(identity,cmd);
  if(['create','update','delete','upload'].includes(cmd.action))revalidatePath('/','layout');
  return json({success:true,data});
 }catch(e){const code=e instanceof AdminError?e.code:e instanceof Error&&/^[A-Z_]+$/.test(e.message)?e.message:'SERVICE_UNAVAILABLE';return json({success:false,error:code},code==='FORBIDDEN'?403:code==='CONFLICT'?409:code==='NOT_FOUND'?404:code==='SERVICE_UNAVAILABLE'||code==='TIMEOUT_CHECK_BEFORE_RETRY'?503:400)}
}
