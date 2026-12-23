/** YearsAPI.gs • v1.0.0 — Read approved Years records. */
function listYears_(params) { return filterRows_(rows_('Years'), params || {}); }
