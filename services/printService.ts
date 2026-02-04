
import { Transaction, TransactionType } from '../types';

const LOGO_URL = "https://redeem-dz.com/wp-content/uploads/2026/02/fatora-redeem-dz.svg";
const COMPANY_NAME = "ريديم للخدمات الرقمية";
const COMPANY_EMAIL = "hello@redeem-dz.com";
const COMPANY_PHONE = "0562033668";

const getStyles = () => `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
  
  /* إزالة هوامش المتصفح التلقائية (التاريخ، العنوان، رقم الصفحة) */
  @page { 
    margin: 0; 
  }
  
  body { 
    font-family: 'Cairo', sans-serif; 
    direction: rtl; 
    margin: 0;
    padding: 1.5cm; /* إضافة هامش يدوي بدلاً من هامش المتصفح */
    color: #1e293b;
    background: white;
  }

  .header { 
    display: flex; 
    justify-content: space-between; 
    align-items: center; 
    border-bottom: 1px solid #e2e8f0; 
    padding-bottom: 15px; 
    margin-bottom: 25px; 
  }

  .logo { 
    height: 45px; /* تصغير الشعار بناءً على طلبك */
    width: auto;
  }

  .company-info { 
    text-align: left; 
    font-size: 11px; 
    line-height: 1.5; 
    color: #64748b;
  }

  .title { 
    text-align: center; 
    font-size: 18px; 
    font-weight: 900; 
    margin: 20px 0; 
    color: #0f172a;
    text-transform: uppercase;
  }

  table { 
    width: 100%; 
    border-collapse: collapse; 
    margin-top: 15px; 
    border: 1px solid #e2e8f0;
  }

  th, td { 
    border: 1px solid #e2e8f0; 
    padding: 10px 12px; 
    text-align: right; 
    font-size: 12px; 
  }

  th { 
    background-color: #f8fafc; 
    color: #475569; 
    font-weight: 700;
  }

  .amount-cell {
    font-weight: 900;
    font-family: monospace;
    font-size: 14px;
  }

  .footer { 
    margin-top: 40px; 
    border-top: 1px dashed #e2e8f0; 
    padding-top: 15px; 
    text-align: center; 
    font-size: 10px; 
    color: #94a3b8; 
  }

  .summary-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
    margin-bottom: 20px;
  }

  .summary-box {
    border: 1px solid #f1f5f9;
    padding: 12px;
    border-radius: 4px;
    background: #f8fafc;
  }

  .summary-box strong {
    display: block;
    font-size: 10px;
    color: #64748b;
    margin-bottom: 4px;
  }

  .summary-box span {
    font-size: 14px;
    font-weight: 900;
  }

  @media print {
    body { -webkit-print-color-adjust: exact; }
    .no-print { display: none; }
  }
`;

export const printSingleTransaction = (tx: Transaction) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <html>
      <head>
        <title>Receipt-${tx.id}</title>
        <style>${getStyles()}</style>
      </head>
      <body>
        <div class="header">
          <img src="${LOGO_URL}" class="logo" alt="Logo" />
          <div class="company-info">
            <strong>${COMPANY_NAME}</strong><br/>
            ${COMPANY_PHONE}<br/>
            ${COMPANY_EMAIL}
          </div>
        </div>
        
        <div class="title">وصل معاملة مالية</div>
        
        <table>
          <tr>
            <th width="30%">رقم المعاملة</th>
            <td>${tx.id}</td>
          </tr>
          <tr>
            <th>التاريخ</th>
            <td>${tx.date}</td>
          </tr>
          <tr>
            <th>نوع العملية</th>
            <td>${tx.type === TransactionType.DEPOSIT ? 'إيداع رصيد' : 'طلب خدمة'}</td>
          </tr>
          <tr>
            <th>المبلغ</th>
            <td class="amount-cell">${tx.amount.toLocaleString()} د.ج</td>
          </tr>
          <tr>
            <th>الرصيد بعد العملية</th>
            <td class="amount-cell">${tx.balanceAfter.toLocaleString()} د.ج</td>
          </tr>
          <tr>
            <th>ملاحظات</th>
            <td>${tx.note || 'لا توجد ملاحظات'}</td>
          </tr>
        </table>
        
        <div class="footer">
          تم استخراج هذا الوصل آلياً من منصة ${COMPANY_NAME}<br/>
          شكراً لثقتكم بنا.
        </div>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
};

export const printTransactionReport = (transactions: Transaction[], summary: any) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const rows = transactions.map((tx, idx) => `
    <tr>
      <td style="text-align: center; color: #94a3b8;">${idx + 1}</td>
      <td>${tx.date}</td>
      <td>${tx.type}</td>
      <td class="amount-cell">${tx.amount.toLocaleString()}</td>
      <td class="amount-cell" style="color: #64748b;">${tx.balanceAfter.toLocaleString()}</td>
      <td style="font-size: 10px;">${tx.note || '—'}</td>
    </tr>
  `).join('');

  const html = `
    <html>
      <head>
        <title>Financial Report</title>
        <style>${getStyles()}</style>
      </head>
      <body>
        <div class="header">
          <img src="${LOGO_URL}" class="logo" alt="Logo" />
          <div class="company-info">
            <strong>${COMPANY_NAME}</strong><br/>
            ${COMPANY_PHONE}<br/>
            ${COMPANY_EMAIL}
          </div>
        </div>
        
        <div class="title">تقرير ملخص المعاملات المالية</div>
        
        <div class="summary-grid">
          <div class="summary-box">
            <strong>إجمالي العمليات</strong>
            <span>${transactions.length} عملية</span>
          </div>
          <div class="summary-box">
            <strong>إجمالي الإيداعات</strong>
            <span>${summary.totalDeposits.toLocaleString()} د.ج</span>
          </div>
          <div class="summary-box">
            <strong>صافي الأرباح المقدرة</strong>
            <span style="color: #10b981;">${summary.totalProfit.toLocaleString()} د.ج</span>
          </div>
          <div class="summary-box">
            <strong>الرصيد الحالي</strong>
            <span>${summary.currentBalance.toLocaleString()} د.ج</span>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th width="5%">#</th>
              <th width="15%">التاريخ</th>
              <th width="10%">النوع</th>
              <th width="15%">المبلغ</th>
              <th width="15%">الرصيد بعد</th>
              <th>ملاحظة</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        
        <div class="footer">
          تاريخ استخراج التقرير: ${new Date().toLocaleString('ar-DZ')}<br/>
          جميع الحقوق محفوظة لـ ${COMPANY_NAME}
        </div>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
};
