/** Cache.gs • v1.0.0 — Do not cache drafts in public Apps Script; frontend revalidates. */
function clearWebsiteCache(){CacheService.getScriptCache().remove('public-home');return {success:true}}
