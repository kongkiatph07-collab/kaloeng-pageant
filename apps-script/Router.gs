/** Router.gs • v2.0.0 — Read-only public GET; signed admin POST. */
const ACTIONS={getSettings:'Settings',getNavigation:'Navigation',getBanners:'Banners',getNews:'News',getNewsCategories:'NewsCategories',getContestants:'Contestants',getHallOfFame:'HallOfFame',getSchedules:'Schedules',getResults:'Results',getGalleryAlbums:'GalleryAlbums',getVideos:'Videos',getSponsors:'Sponsors',getAbout:'About',getCulture:'Culture',getContacts:'Contacts',getSocialLinks:'SocialLinks',getPageSEO:'PageSEO',getYears:'Years'};
function doGet(e){
 try{
  const p=validate_((e&&e.parameter)||{});
  if(p.action==='health')return reply_(true,{status:'ok',readOnly:true});
  if(p.action==='getHome'){const data=homepage_();if(JSON.stringify(data).length>4500000)return reply_(false,null,'RESPONSE_TOO_LARGE');return reply_(true,data)}
  const details={getNewsDetail:'News',getContestantDetail:'Contestants',getGalleryAlbum:'GalleryAlbums'};
  if(Object.prototype.hasOwnProperty.call(details,p.action)){
   if(!p.id&&!p.slug)return reply_(false,null,'INVALID_PARAMETER');
   const ss=database_();const row=rows_(details[p.action],ss).find(r=>p.slug?String(r.Slug)===p.slug:String(r.ID)===p.id);
   if(!row)return reply_(false,null,'NOT_FOUND');
   if(p.action==='getContestantDetail')return reply_(true,{...row,images:rows_('ContestantImages',ss).filter(r=>String(r.ContestantID)===String(row.ID))});
   if(p.action==='getGalleryAlbum')return reply_(true,{...row,images:rows_('GalleryImages',ss).filter(r=>String(r.AlbumID)===String(row.ID))});
   return reply_(true,row);
  }
  if(!Object.prototype.hasOwnProperty.call(ACTIONS,p.action))return reply_(false,null,'INVALID_ACTION');
  const all=filterRows_(rows_(ACTIONS[p.action]),p);if(p.action==='getNews')all.sort((a,b)=>Number(bool_(b.IsPinned))-Number(bool_(a.IsPinned))||time_(b.PublishedAt)-time_(a.PublishedAt));if(p.action==='getSchedules')all.sort((a,b)=>time_(a.StartAt)-time_(b.StartAt));
  const pagination={page:p.page,limit:p.limit,total:all.length,totalPages:Math.ceil(all.length/p.limit)};
  return reply_(true,all.slice((p.page-1)*p.limit,p.page*p.limit),null,pagination);
 }catch(err){const allowed=['INVALID_ACTION','INVALID_PARAMETER','SETUP_REQUIRED'];const code=allowed.includes(err.message)?err.message:'SERVICE_UNAVAILABLE';return reply_(false,null,code)}
}
function doPost(e){return adminPost_(e)}
