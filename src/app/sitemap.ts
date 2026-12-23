import type {MetadataRoute} from 'next';
import {sections,id,truth} from '../lib/model';
import {loadData} from '../lib/api';
export const dynamic='force-static';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const site=process.env.SITE_URL;if(!site||process.env.DATA_SOURCE==='mock')return [];const {data}=await loadData();return ['/',...Object.keys(sections).map(k=>'/'+k),...data.News.map(r=>'/news/'+id(r)),...data.Contestants.map(r=>'/contestants/'+id(r)),...data.GalleryAlbums.map(r=>'/gallery/'+id(r))].filter(path=>!data.PageSEO.some(r=>r.Path===path&&!truth(r.IsIndexable))).map(path=>({url:new URL(path,site).href}))}
