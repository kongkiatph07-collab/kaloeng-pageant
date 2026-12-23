/** NewsAPI.gs • v1.0.0 — Read approved News records. */
function listNews_(params) { return filterRows_(rows_('News'), params || {}); }
