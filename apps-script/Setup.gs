/** Setup.gs • v1.0.0 — Run setupWebsiteDatabase in the spreadsheet-bound script. */
function setupWebsiteDatabase() {
 const ss=SpreadsheetApp.getActiveSpreadsheet();
 if(!ss) throw new Error('เปิด Apps Script จาก Google Sheets ที่ต้องการใช้ก่อน');
 PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID',ss.getId());
 ss.setSpreadsheetTimeZone(TZ);
 Object.keys(SCHEMA).forEach(name=>{
  const columns=SCHEMA[name].split(',');
  let sheet=ss.getSheetByName(name);
  if(!sheet)sheet=ss.insertSheet(name);
  let existing=sheet.getLastColumn()?sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0]:[];
  if(!existing.some(Boolean)){sheet.getRange(1,1,1,columns.length).setValues([columns]);existing=columns.slice()}
  else columns.forEach(col=>{if(!existing.includes(col)){existing.push(col);sheet.getRange(1,existing.length).setValue(col)}});
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,existing.length).setBackground('#04132e').setFontColor('#f5d77a').setFontWeight('bold');
  const count=Math.max(1,sheet.getMaxRows()-1);
  existing.forEach((col,i)=>{
   const range=sheet.getRange(2,i+1,count,1);
   if(/^Is/.test(col)){range.setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().setAllowInvalid(false).build())}
   else if(col==='Year'||col==='SortOrder'){range.setNumberFormat('0')}
   else if(col.endsWith('At')||col==='EventDate'){range.setNumberFormat('yyyy-mm-dd hh:mm:ss')}
   else if(col==='ID'||col.endsWith('ID')||col==='Slug'||col==='ContestantNumber'){range.setNumberFormat('@')}
   if(col==='Category'&&['Contestants','HallOfFame','Results'].includes(name))range.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['บ่าวผู้ฮู้','สาวผู้ดี'],true).setAllowInvalid(false).build());
  });
  sheet.autoResizeColumns(1,existing.length);
 });
 return {success:true,sheets:Object.keys(SCHEMA).length,version:VERSION};
}
