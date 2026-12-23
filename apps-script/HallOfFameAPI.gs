/** HallOfFameAPI.gs • v1.0.0 — Read approved HallOfFame records. */
function listHallOfFame_(params) { return filterRows_(rows_('HallOfFame'), params || {}); }
