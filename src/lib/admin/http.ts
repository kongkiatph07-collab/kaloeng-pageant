import 'server-only';
import {NextResponse} from 'next/server';
import {appOrigin} from './session';
export const sameOrigin=(req:Request)=>{try{return req.headers.get('origin')===appOrigin()}catch{return false}};
export function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})}
export function adminRedirect(path:string){return NextResponse.redirect(new URL(path,appOrigin()),303)}
