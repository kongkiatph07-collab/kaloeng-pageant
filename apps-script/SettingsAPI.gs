/** SettingsAPI.gs • v1.0.0 — Read approved Settings records. */
function listSettings_(params) { return filterRows_(rows_('Settings'), params || {}); }
