/** CultureAPI.gs • v1.0.0 — Read approved Culture records. */
function listCulture_(params) { return filterRows_(rows_('Culture'), params || {}); }
