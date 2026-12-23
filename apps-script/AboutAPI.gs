/** AboutAPI.gs • v1.0.0 — Read approved About records. */
function listAbout_(params) { return filterRows_(rows_('About'), params || {}); }
