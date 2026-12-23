/** ContestantsAPI.gs • v1.0.0 — Read approved Contestants records. */
function listContestants_(params) { return filterRows_(rows_('Contestants'), params || {}); }
