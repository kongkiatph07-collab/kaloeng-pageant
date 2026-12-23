/** ScheduleAPI.gs • v1.0.0 — Read approved Schedules records. */
function listSchedules_(params) { return filterRows_(rows_('Schedules'), params || {}); }
