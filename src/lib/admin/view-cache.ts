/** Private, per-mounted-console memory snapshots. Never persist or share these. */
import type {Actor,ContentList,Entry,Table} from './schema';
export type Dashboard={actor:Actor;counts:Record<string,number>;news:Entry[]};
export type ViewSnapshot=
 | {kind:'dashboard';data:Dashboard;savedAt:number}
 | {kind:'list';table:Table;data:ContentList;savedAt:number};
export type ViewCache=Map<string,ViewSnapshot>;
export const MAX_VIEWS=12;
export const CACHE_MS=30000;
export function viewKey(section:Table|'dashboard',page=1,query=''){return JSON.stringify([section,section==='dashboard'?1:page,section==='dashboard'?'':query])}
export function fresh(snapshot:ViewSnapshot|undefined,now=Date.now()){
 // Always recheck access on visits to highly sensitive administration tables.
 return !!snapshot&&snapshot.savedAt>0&&now>=snapshot.savedAt&&now-snapshot.savedAt<CACHE_MS&&!(snapshot.kind==='list'&&['AdminUsers','AdminAudit'].includes(snapshot.table));
}
export function putView(cache:ViewCache,key:string,snapshot:ViewSnapshot){
 const next=new Map(cache);next.delete(key);next.set(key,snapshot);
 while(next.size>MAX_VIEWS){const first=next.keys().next().value;if(first===undefined)break;next.delete(first)}
 return next;
}
export function staleViews(cache:ViewCache){
 return new Map([...cache].map(([key,value])=>[key,{...value,savedAt:0}]));
}
export function deleteConfirmed(cache:ViewCache,table:Table,id:string,keyField:string){
 const next=staleViews(cache);
 for(const [key,snapshot] of next){
  if(snapshot.kind==='dashboard'){
   const data=snapshot.data;
   next.set(key,{...snapshot,data:{...data,counts:{...data.counts,...(typeof data.counts[table]==='number'?{[table]:Math.max(0,data.counts[table]-1)}:{})},news:table==='News'?data.news.filter(e=>String(e.row[keyField])!==id):data.news}});
  }else if(snapshot.table===table){
   const data=snapshot.data,items=data.items.filter(e=>String(e.row[keyField])!==id);
   if(items.length!==data.items.length)next.set(key,{...snapshot,data:{...data,items,total:Math.max(0,data.total-(data.items.length-items.length))}});
  }
 }
 return next;
}
