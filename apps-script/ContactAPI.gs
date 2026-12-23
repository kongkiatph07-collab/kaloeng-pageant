/** ContactAPI.gs • v1.0.0 — Read approved Contacts records. */
function listContacts_(params) { return filterRows_(rows_('Contacts'), params || {}); }
