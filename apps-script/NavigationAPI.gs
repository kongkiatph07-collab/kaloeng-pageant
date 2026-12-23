/** NavigationAPI.gs • v1.0.0 — Read approved Navigation records. */
function listNavigation_(params) { return filterRows_(rows_('Navigation'), params || {}); }
