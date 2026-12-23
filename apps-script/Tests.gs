/** Tests.gs • v1.0.0 */
function testWebsiteAll(){
 const assert=(ok,name)=>{if(!ok)throw Error('FAIL '+name);Logger.log('PASS '+name)};
 assert(Object.keys(SCHEMA).length===20,'20 sheets');
 assert(allowed_('News',{ID:'a',IsPublished:true,PublishedAt:'2020-01-01'},Date.now()),'published');
 assert(!allowed_('News',{ID:'a',IsPublished:false},Date.now()),'draft blocked');
 assert(!allowed_('News',{ID:'a',IsPublished:true,PublishedAt:'2099-01-01'},Date.now()),'future blocked');
 assert(!allowed_('Settings',{Key:'secret'},Date.now()),'secret blocked');
 assert(safeUrl_('javascript:alert(1)',false)==='','unsafe URL blocked');
 assert(validate_({action:'getNews',limit:'10'}).limit===10,'parameter validation');
 const ss=database_();Object.keys(SCHEMA).forEach(name=>assert(!!ss.getSheetByName(name),'sheet '+name));
 Logger.log('All Apps Script checks passed');
}
