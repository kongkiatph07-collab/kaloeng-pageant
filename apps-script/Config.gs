/** KALOENG Official Website • Config.gs • v2.0.0 */
const VERSION = '2.0.0';
const MAX_LIMIT = 100;
const HOME_LIMIT = 500;
const TZ = 'Asia/Bangkok';
const SCHEMA = {
 Settings: 'Key,Value,Description,UpdatedAt',
 Navigation: 'ID,Label,Path,ParentID,SortOrder,IsActive',
 Banners: 'ID,Title,DesktopImageURL,TabletImageURL,MobileImageURL,AltText,LinkURL,SortOrder,IsActive,StartAt,EndAt',
 News: 'ID,Slug,Title,Excerpt,Content,CoverImageURL,CategoryID,Year,IsPinned,IsPublished,PublishedAt,CreatedAt,UpdatedAt',
 NewsCategories: 'ID,Name,Slug,SortOrder,IsActive',
 Contestants: 'ID,Year,Category,ContestantNumber,DisplayName,ProfileImageURL,Biography,Talent,SortOrder,IsPublished',
 ContestantImages: 'ID,ContestantID,ImageURL,AltText,SortOrder,IsPublished',
 HallOfFame: 'ID,Year,Category,AwardTitle,DisplayName,ImageURL,Description,SortOrder,IsPublished',
 Schedules: 'ID,Year,Title,Description,StartAt,EndAt,Location,MapURL,SortOrder,IsPublished',
 Results: 'ID,Year,Category,AwardTitle,ContestantID,DisplayName,ImageURL,DocumentURL,SortOrder,IsPublished,PublishedAt',
 GalleryAlbums: 'ID,Slug,Year,Title,Description,CoverImageURL,EventDate,SortOrder,IsPublished',
 GalleryImages: 'ID,AlbumID,ImageURL,AltText,Caption,SortOrder,IsPublished',
 Videos: 'ID,Year,Title,Description,Platform,VideoURL,ThumbnailURL,PublishedAt,SortOrder,IsPublished',
 Sponsors: 'ID,Year,Name,LogoURL,WebsiteURL,SponsorLevel,Description,SortOrder,IsPublished',
 About: 'ID,SectionKey,Title,Content,ImageURL,SortOrder,IsPublished',
 Culture: 'ID,SectionKey,Title,Content,ImageURL,SortOrder,IsPublished',
 Contacts: 'ID,ContactType,Label,Value,LinkURL,SortOrder,IsPublished',
 SocialLinks: 'ID,Platform,Label,URL,SortOrder,IsActive',
 PageSEO: 'ID,Path,Title,Description,OGImageURL,IsIndexable',
 Years: 'ID,Year,Title,IsCurrent,IsPublished,SortOrder'
};
const PUBLIC_SETTINGS = ['siteName','siteTagline','copyright','description','logoUrl','faviconUrl'];
const PATHS = ['/', '/about','/culture','/contestants','/hall-of-fame','/news','/schedule','/results','/gallery','/videos','/sponsors','/contact','/privacy'];
function database_() {
 const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
 if(!id) throw new Error('SETUP_REQUIRED');
 return SpreadsheetApp.openById(id);
}
