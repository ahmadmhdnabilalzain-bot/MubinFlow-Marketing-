// A made-up trade licence, drawn as HTML to be photographed as a
// picture: English and Arabic, a table, and a stamp that cannot be
// read. Nothing here is a real business.
export const TRUTH = {
  name_en: "Dune Bakery Trading L.L.C.",
  name_ar: "مخبز الكثبان للتجارة ذ.م.م",
  number: "CN-1234567",
  authority: "Demo Free Zone Authority",
  legal_form: "Limited Liability Company",
  activities: ["Bakery", "Sweets and Pastries Trading", "Cafeteria"],
  issue_date: "01/03/2024", expiry_date: "28/02/2027",
};

export const LICENCE_HTML = `<!doctype html><meta charset="utf-8">
<body style="margin:0;background:#f4efe4;font-family:'DejaVu Sans'">
<div style="width:900px;padding:40px;border:6px double #345">
<div style="display:flex;justify-content:space-between;font-size:26px">
<b>TRADE LICENCE</b><b dir="rtl">رخصة تجارية</b></div><hr>
<table style="width:100%;font-size:20px;border-collapse:collapse"
 border="1" cellpadding="8">
<tr><td>Licence No.</td><td>${TRUTH.number}</td>
<td dir="rtl">رقم الرخصة</td></tr>
<tr><td>Trade name</td><td>${TRUTH.name_en}</td>
<td dir="rtl">${TRUTH.name_ar}</td></tr>
<tr><td>Legal form</td><td>${TRUTH.legal_form} (L.L.C.)</td>
<td dir="rtl">ذات مسؤولية محدودة</td></tr>
<tr><td>Issued by</td><td>${TRUTH.authority}</td>
<td dir="rtl">سلطة المنطقة الحرة التجريبية</td></tr>
<tr><td>Date of issue</td><td>${TRUTH.issue_date}</td>
<td dir="rtl">تاريخ الإصدار</td></tr>
<tr><td>Date of expiry</td><td>${TRUTH.expiry_date}</td>
<td dir="rtl">تاريخ الانتهاء</td></tr>
<tr><td>Activities</td><td colspan="2">${TRUTH.activities.join("<br>")}
</td></tr></table>
<div style="margin-top:30px;display:flex;justify-content:flex-end">
<div style="width:150px;height:150px;border:5px solid #88a;
border-radius:50%;transform:rotate(-20deg);filter:blur(3.5px);
opacity:.55;display:flex;align-items:center;justify-content:center;
font-size:15px;text-align:center;color:#336">XXXXXX<br>
APPROVED<br>0000</div></div></div>`;
