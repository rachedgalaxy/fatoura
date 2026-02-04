
import * as XLSX from 'xlsx';
import { Transaction, TransactionType } from '../types';

export const parseExcelFile = async (file: File): Promise<Transaction[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
          header: 1, 
          defval: '',
          blankrows: false 
        }) as any[][];

        if (!jsonData || jsonData.length === 0) {
          resolve([]);
          return;
        }

        let headerRowIndex = -1;
        // البحث عن سطر العناوين (قد يكون السطر الأول أو الذي يحتوي على 'D' أو 'ID')
        for (let i = 0; i < Math.min(jsonData.length, 5); i++) {
          const firstCell = String(jsonData[i][0] || '').trim().toUpperCase();
          const secondCell = String(jsonData[i][1] || '').trim();
          if (firstCell === 'ID' || firstCell === 'D' || secondCell.includes('تاريخ')) {
            headerRowIndex = i;
            break;
          }
        }

        // البيانات تبدأ دائماً من السطر التالي للعنوان، أو من السطر 0 إذا لم يوجد عنوان
        const startIdx = headerRowIndex !== -1 ? headerRowIndex + 1 : 0;
        const transactions: Transaction[] = [];

        for (let i = startIdx; i < jsonData.length; i++) {
          const row = jsonData[i];
          if (!row || row.length < 3) continue;

          const idVal = String(row[0] || '').trim();
          const dateVal = String(row[1] || '').trim();
          if (!idVal && !dateVal) continue;

          const typeRaw = String(row[2] || '').trim().toUpperCase();
          let type = TransactionType.UNKNOWN;
          if (typeRaw.includes('ORDER') || typeRaw.includes('طلب')) type = TransactionType.ORDER;
          else if (typeRaw.includes('DEPOSIT') || typeRaw.includes('إيداع')) type = TransactionType.DEPOSIT;
          else if (typeRaw.includes('FLEXY') || typeRaw.includes('فليكسي')) type = TransactionType.FLEXY;

          const cleanNum = (val: any) => {
            if (typeof val === 'number') return val;
            return parseFloat(String(val || '0').replace(/[^0-9.-]/g, '')) || 0;
          };

          transactions.push({
            id: idVal || `TX-${i}`,
            date: dateVal,
            type,
            balanceBefore: cleanNum(row[3]),
            amount: cleanNum(row[4]),
            balanceAfter: cleanNum(row[5]),
            note: String(row[6] || '').trim(),
          });
        }
        resolve(transactions);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};
