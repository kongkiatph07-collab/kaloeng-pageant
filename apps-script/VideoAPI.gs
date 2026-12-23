/** VideoAPI.gs • v1.0.0 — Read approved Videos records. */
function listVideos_(params) { return filterRows_(rows_('Videos'), params || {}); }
