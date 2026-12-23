/** SEOAPI.gs • v1.0.0 — Read approved PageSEO records. */
function listPageSEO_(params) { return filterRows_(rows_('PageSEO'), params || {}); }
