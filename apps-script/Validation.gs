/** Validation.gs • v1.0.0 */
function validate_(p){
 const x={action:String(p.action||'health'),id:String(p.id||''),slug:String(p.slug||''),year:String(p.year||''),category:String(p.category||''),search:String(p.search||'').trim().slice(0,100),page:Number(p.page||1),limit:Number(p.limit||20)};
 if(!/^[a-zA-Z][a-zA-Z0-9]*$/.test(x.action))throw new Error('INVALID_ACTION');
 if(x.id.length>100||x.slug.length>160||x.category.length>100||x.year&&!/^\d{4}$/.test(x.year)||!Number.isInteger(x.page)||x.page<1||x.page>10000||!Number.isInteger(x.limit)||x.limit<1||x.limit>MAX_LIMIT)throw new Error('INVALID_PARAMETER');
 return x;
}
function filterRows_(rows,p){return rows.filter(r=>(!p.year||String(r.Year)===p.year)&&(!p.category||String(r.CategoryID||r.Category)===p.category)&&(!p.search||[r.Title,r.DisplayName,r.ContestantNumber,r.Excerpt,r.Description].some(v=>String(v||'').toLowerCase().includes(p.search.toLowerCase()))))}
