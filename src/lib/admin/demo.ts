import 'server-only';
import {createHash,randomUUID} from 'node:crypto';
import {mock} from '../mock';
import {sheetNames,emptyData,publicRows,type Row,type Data} from '../model';
import {fields,allowedTable,keyOf,type Table} from './schema';
import type {Command} from './service';
const actor={email:'demo@local.invalid',role:'superadmin' as const,demo:true};
type Tables=Record<Table,Row[]>;
const g=globalThis as typeof globalThis & {__kaloengDemoData?:Tables};
function tables():Tables{return g.__kaloengDemoData??={...structuredClone(mock),AdminUsers:[{Email:'admin@example.invalid',Role:'admin',IsActive:true}],AdminAudit:[],AdminMedia:[{ID:'demo-image',Title:'ภาพตัวอย่างการแสดง',URL:'/images/editorial/performers.webp',MimeType:'image/webp'}]}}
const version=(row:Row)=>createHash('sha256').update(JSON.stringify(row)).digest('hex');
const entry=(row:Row)=>({row,version:version(row)});
export function demoPublicData():Data{const result=emptyData();for(const t of sheetNames)result[t]=publicRows(t,tables()[t]);return result}
export function demoRequest(cmd:Command):unknown{
 const db=tables();if(cmd.action==='actor')return actor;
 if(cmd.action==='dashboard')return {actor,counts:Object.fromEntries(sheetNames.map(t=>[t,db[t].length])),news:db.News.slice(-5).reverse().map(entry)};
 if(cmd.action==='upload')throw Error('DEMO_UPLOAD_DISABLED');
 if(!cmd.table||!allowedTable(cmd.table))throw Error('INVALID_TABLE');
 const t=cmd.table,rows=db[t],key=keyOf(t);
 if(cmd.action==='list'){const q=String(cmd.search||'').toLowerCase(),page=Math.max(1,Number(cmd.page)||1);const all=rows.filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))).reverse();return {items:all.slice((page-1)*25,page*25).map(entry),total:all.length,page,pageSize:25}}
 if(t==='AdminAudit')throw Error('FORBIDDEN');
 const index=rows.findIndex(r=>String(r[key])===cmd.id),old=rows[index];
 if(cmd.action!=='create'&&(!old||version(old)!==cmd.version))throw Error('CONFLICT');
 let id=cmd.id||'';
 if(cmd.action==='delete')rows.splice(index,1);
 else if(['create','update'].includes(cmd.action)){
  const row={...old};for(const f of fields[t]){const v=cmd.record?.[f];if(typeof v==='string'||typeof v==='number'||typeof v==='boolean'||v===null)row[f]=v}
  if(!row[key]&&key==='ID')row.ID=randomUUID();id=String(row[key]||'');if(!id)throw Error('REQUIRED_FIELD');
  if(old&&String(old[key])!==id)throw Error('KEY_IMMUTABLE');
  if(rows.some((r,i)=>i!==index&&String(r[key])===id))throw Error('DUPLICATE_KEY');
  if(row.Slug&&rows.some((r,i)=>i!==index&&r.Slug===row.Slug))throw Error('DUPLICATE_SLUG');
  if(fields[t].includes('UpdatedAt'))row.UpdatedAt=new Date().toISOString();if(fields[t].includes('CreatedAt')&&!row.CreatedAt)row.CreatedAt=new Date().toISOString();
  if(cmd.action==='create')rows.push(row);else rows[index]=row;
 }else throw Error('INVALID_ACTION');
 db.AdminAudit.push({ID:randomUUID(),Timestamp:new Date().toISOString(),Actor:actor.email,Action:cmd.action.toUpperCase(),Table:t,RecordID:id});return {id};
}
