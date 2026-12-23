/** ResultsAPI.gs • v1.0.0 — Read approved Results records. */
function listResults_(params) { return filterRows_(rows_('Results'), params || {}); }
