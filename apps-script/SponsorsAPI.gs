/** SponsorsAPI.gs • v1.0.0 — Read approved Sponsors records. */
function listSponsors_(params) { return filterRows_(rows_('Sponsors'), params || {}); }
