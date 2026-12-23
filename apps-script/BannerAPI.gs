/** BannerAPI.gs • v1.0.0 — Read approved Banners records. */
function listBanners_(params) { return filterRows_(rows_('Banners'), params || {}); }
