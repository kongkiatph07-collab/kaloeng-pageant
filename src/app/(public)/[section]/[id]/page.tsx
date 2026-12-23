import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {loadData} from '../../../../lib/api';
import {id,str,type Data} from '../../../../lib/model';
import {DetailPage} from '../../../../components/pages';
const keys={news:'News',contestants:'Contestants',gallery:'GalleryAlbums'} as const;
type Key=keyof typeof keys;
function lookup(data:Data,section:string,slug:string){return Object.hasOwn(keys,section)?data[keys[section as Key]].find(r=>id(r)===slug):undefined}
export async function generateStaticParams(){const {data}=await loadData();return (Object.keys(keys) as Key[]).flatMap(section=>data[keys[section]].map(r=>({section,id:id(r)}))).filter(p=>p.id)}
export async function generateMetadata({params}:{params:Promise<{section:string;id:string}>}):Promise<Metadata>{const p=await params;const {data}=await loadData();const r=lookup(data,p.section,p.id);return r?{title:str(r,'Title')||str(r,'DisplayName'),description:str(r,'Excerpt')||str(r,'Description')||str(r,'Biography'),openGraph:process.env.SITE_URL?{images:[str(r,'CoverImageURL')||str(r,'ProfileImageURL')||'/images/banners/hero-desktop.webp']}:undefined}:{title:'ไม่พบข้อมูล'}}
export default async function Page({params}:{params:Promise<{section:string;id:string}>}){const {section,id:slug}=await params;const {data,mode}=await loadData();const row=lookup(data,section,slug);if(!row)notFound();return <DetailPage section={section as Key} row={row} data={data} mode={mode}/>}
