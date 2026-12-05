/**
 * Visa Úc 2027 – Góp ý + thống kê lượt truy cập.
 * Cách cài: script.google.com > New project > dán file này > sửa TOKEN > Save.
 * Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone > Deploy > copy Web app URL.
 * Dán URL và TOKEN vào Streamlit: App settings > Secrets:
 *   FEEDBACK_URL = "https://script.google.com/macros/s/.../exec"
 *   FEEDBACK_TOKEN = "chuoi-bi-mat-cua-ban"
 */
const TOKEN = 'doi-chuoi-bi-mat-nay';   // đổi thành chuỗi bí mật, giống FEEDBACK_TOKEN
const EVERY = 10;                         // gửi email mỗi 10 lượt truy cập

function sheet_(name, header) {
  const p = PropertiesService.getScriptProperties();
  let id = p.getProperty('SHEET_ID'), ss;
  if (id) { ss = SpreadsheetApp.openById(id); } else { ss = SpreadsheetApp.create('Visa Úc 2027 – Góp ý & Lượt truy cập'); p.setProperty('SHEET_ID', ss.getId()); }
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); }
  return sh;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents || '{}');
  if (d.token !== TOKEN) return ContentService.createTextOutput('forbidden');
  const now = new Date();
  if (d.type === 'feedback') {
    sheet_('GopY', ['Thời gian', 'Tên', 'Email', 'Điện thoại', 'Đánh giá', 'Nội dung', 'Ngôn ngữ', 'IP', 'Đồng ý']).appendRow(
      [now, d.name || '', d.email || '', d.phone || '', d.rating || '', d.message || '', d.lang || '', d.ip || '', d.consent ? 'Có' : 'Không']);
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Visa Úc 2027: góp ý mới', (d.name || 'Ẩn danh') + ' (' + (d.email || '-') + ')\n\n' + (d.message || ''));
    return ContentService.createTextOutput('ok');
  }
  if (d.type === 'visit') {
    sheet_('LuotTruyCap', ['Thời gian', 'Trang', 'Ngôn ngữ', 'Thiết bị']).appendRow([now, d.page || '', d.lang || '', d.ua || '']);
    const lock = LockService.getScriptLock(); lock.waitLock(5000);
    const p = PropertiesService.getScriptProperties();
    const total = Number(p.getProperty('TOTAL') || 0) + 1; p.setProperty('TOTAL', String(total)); lock.releaseLock();
    if (total % EVERY === 0) sendStats_(total);
    return ContentService.createTextOutput('ok');
  }
  return ContentService.createTextOutput('unknown');
}

function sendStats_(total) {
  const sh = sheet_('LuotTruyCap', ['Thời gian', 'Trang', 'Ngôn ngữ', 'Thiết bị']);
  const rows = sh.getDataRange().getValues().slice(1);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const d1 = rows.filter(r => new Date(r[0]) >= today).length;
  const d7 = rows.filter(r => new Date(r[0]) >= new Date(Date.now() - 7 * 864e5)).length;
  const by = (i) => Object.entries(rows.reduce((m, r) => (m[r[i]] = (m[r[i]] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).map(x => '  ' + x[0] + ': ' + x[1]).join('\n');
  const fb = sheet_('GopY', ['Thời gian']).getLastRow() - 1;
  const body = 'Visa Úc 2027 vừa đạt ' + total + ' lượt truy cập.\n\nHôm nay: ' + d1 + '\n7 ngày: ' + d7 + '\nTổng: ' + total +
    '\nGóp ý đã nhận: ' + fb + '\n\nTheo ngôn ngữ:\n' + by(2) + '\n\nTheo trang:\n' + by(1) +
    '\n\nXem chi tiết: ' + SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getUrl();
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Visa Úc 2027: mốc ' + total + ' lượt truy cập', body);
}

/** Chạy hàm này 1 lần để cấp quyền và tạo Sheet. */
function caiDatGopY() { sheet_('GopY', ['Thời gian', 'Tên', 'Email', 'Điện thoại', 'Đánh giá', 'Nội dung', 'Ngôn ngữ', 'IP', 'Đồng ý']); sheet_('LuotTruyCap', ['Thời gian', 'Trang', 'Ngôn ngữ', 'Thiết bị']); Logger.log('Sheet: ' + SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getUrl()); }
