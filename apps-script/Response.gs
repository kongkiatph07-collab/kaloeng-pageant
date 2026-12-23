/** Response.gs • v1.0.0 */
function reply_(success,data,error,pagination){const payload={success:success,data:data,timestamp:new Date().toISOString(),version:VERSION};if(error)payload.error=error;if(pagination)payload.pagination=pagination;return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON)}
