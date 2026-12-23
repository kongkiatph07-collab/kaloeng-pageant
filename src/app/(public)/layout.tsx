import type {Metadata} from 'next';
import {NAME,TAGLINE,str,safeURL,truth} from '../../lib/model';
import {Header,Footer} from '../../components/layout';
import {loadData} from '../../lib/api';
export default async function PublicLayout({children}:{children:React.ReactNode}){const {data,mode}=await loadData();return <><Header data={data} mode={mode}/><main id="main">{children}</main><Footer data={data}/></>}

export async function generateMetadata():Promise<Metadata>{const {data,mode}=await loadData();const setting=(key:string)=>str(data.Settings.find(r=>r.Key===key),'Value');const name=setting('siteName')||NAME;const seo=data.PageSEO.find(r=>r.Path==='/');return {title:{default:str(seo,'Title')||name,template:'%s | '+name},description:str(seo,'Description')||setting('description')||setting('siteTagline')||TAGLINE,icons:{icon:safeURL(setting('faviconUrl'))||'/images/logo/favicon.png'},openGraph:seo&&safeURL(seo.OGImageURL)?{images:[safeURL(seo.OGImageURL)]}:undefined,robots:mode==='mock'||(seo&&!truth(seo.IsIndexable))?{index:false,follow:false}:undefined}}
