import 'server-only';
import {cache} from 'react';
import {responseSchema,sheetNames,emptyData,publicRows,type Data} from './model';
import {mock} from './mock';
import {demoEnabled} from './admin/session';
import {demoPublicData} from './admin/demo';
export type Load={data:Data;mode:'mock'|'live'|'unconfigured'|'error'};
export const loadData=cache(async():Promise<Load>=>{
 if(demoEnabled())return{data:demoPublicData(),mode:'mock'};
 if(process.env.DATA_SOURCE==='mock')return{data:mock,mode:'mock'};
 const endpoint=process.env.GOOGLE_APPS_SCRIPT_URL;if(!endpoint)return{data:emptyData(),mode:'unconfigured'};
 let url:URL;try{url=new URL(endpoint);if(url.protocol!=='https:'||url.hostname!=='script.google.com'||!url.pathname.endsWith('/exec'))throw Error('Invalid endpoint');url.searchParams.set('action','getHome')}catch{return{data:emptyData(),mode:'error'}};
 for(let attempt=0;attempt<2;attempt++){try{const res=await fetch(url,{signal:AbortSignal.timeout(8000),next:{revalidate:Math.max(30,Math.min(3600,Number(process.env.REVALIDATE_SECONDS)||300))}});if(!res.ok)throw Error('API error');const raw=await res.text();if(raw.length>5000000)throw Error('Too large');const parsed=responseSchema.parse(JSON.parse(raw));const data=emptyData();for(const key of sheetNames)data[key]=publicRows(key,parsed.data[key]??[]).slice(0,500);return {data,mode:'live'}}catch{if(attempt===1)return{data:emptyData(),mode:'error'}}}
 return{data:emptyData(),mode:'error'};
});
