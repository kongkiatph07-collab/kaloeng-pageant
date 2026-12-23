import type {MetadataRoute} from 'next';
export const dynamic='force-static';
export default function robots():MetadataRoute.Robots{return process.env.DATA_SOURCE==='mock'?{rules:{userAgent:'*',disallow:'/'}}:{rules:{userAgent:'*',allow:'/',disallow:['/admin','/api/admin']},sitemap:process.env.SITE_URL?new URL('/sitemap.xml',process.env.SITE_URL).href:undefined}}
