import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {sections,type Section,str,truth,safeURL} from '../../../lib/model';
import {loadData} from '../../../lib/api';
import {ContentPage} from '../../../components/pages';
export function generateStaticParams(){return Object.keys(sections).map(section=>({section}))}
export async function generateMetadata({params}:{params:Promise<{section:string}>}):Promise<Metadata>{const {section}=await params;if(!Object.hasOwn(sections,section))return {};const {data}=await loadData();const seo=data.PageSEO.find(r=>r.Path==='/'+section);return {title:str(seo,'Title')||sections[section as Section],description:str(seo,'Description')||sections[section as Section],alternates:process.env.SITE_URL?{canonical:new URL('/'+section,process.env.SITE_URL).href}:undefined,openGraph:seo&&safeURL(seo.OGImageURL)?{images:[safeURL(seo.OGImageURL)]}:undefined,robots:process.env.DATA_SOURCE==='mock'||(seo&&!truth(seo.IsIndexable))?{index:false,follow:false}:undefined}}
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!Object.hasOwn(sections,section))notFound();const {data,mode}=await loadData();return <ContentPage section={section as Section} data={data} mode={mode}/>}
