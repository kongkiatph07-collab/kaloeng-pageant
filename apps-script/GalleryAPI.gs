/** GalleryAPI.gs • v1.0.0 — Read approved GalleryAlbums records. */
function listGalleryAlbums_(params) { return filterRows_(rows_('GalleryAlbums'), params || {}); }
