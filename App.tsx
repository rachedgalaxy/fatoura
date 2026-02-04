
import React, { useState, useMemo } from 'react';
import { 
  Upload, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  RefreshCw,
  Search,
  AlertCircle,
  Percent,
  Coins,
  ChevronDown,
  Calendar,
  XCircle,
  Clock,
  Printer,
  FileUp,
  History
} from 'lucide-react';
import { Transaction, TransactionType, DashboardSummary } from './types';
import { parseExcelFile } from './services/excelService';
import { printSingleTransaction, printTransactionReport } from './services/printService';

const INITIAL_VISIBLE_COUNT = 30;
const LOAD_MORE_STEP = 30;
const LOGO_URL = "https://redeem-dz.com/wp-content/uploads/2026/02/fatora-redeem-dz.svg";

const parseArabicDate = (dateStr: string): Date | null => {
  try {
    const match = dateStr.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/);
    if (match) {
      return new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
    }
    return null;
  } catch {
    return null;
  }
};

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'ALL'>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [profitPercent, setProfitPercent] = useState<number>(12);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setVisibleCount(INITIAL_VISIBLE_COUNT);

    try {
      const parsedData = await parseExcelFile(file);
      if (parsedData.length === 0) {
        setError('تعذر العثور على بيانات صالحة في الملف المرفوع.');
      }
      setTransactions(parsedData);
    } catch (err) {
      setError('خطأ في معالجة الملف، يرجى التأكد من الصيغة.');
    } finally {
      setIsLoading(false);
    }
  };

  const applyQuickFilter = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
  };

  const transactionsWithProfit = useMemo(() => {
    return transactions.map(t => ({
      ...t,
      profit: t.type === TransactionType.DEPOSIT ? t.amount * (profitPercent / 100) : 0
    }));
  }, [transactions, profitPercent]);

  const filteredTransactions = useMemo(() => {
    return transactionsWithProfit.filter(t => {
      const matchesSearch = t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.note.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'ALL' || t.type === typeFilter;
      const tDate = parseArabicDate(t.date);
      let matchesDate = true;
      if (tDate) {
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0,0,0,0);
          if (tDate < start) matchesDate = false;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23,59,59,999);
          if (tDate > end) matchesDate = false;
        }
      }
      return matchesSearch && matchesType && matchesDate;
    });
  }, [transactionsWithProfit, searchTerm, typeFilter, startDate, endDate]);

  const summary: DashboardSummary = useMemo(() => {
    const deposits = filteredTransactions.filter(t => t.type === TransactionType.DEPOSIT);
    const orders = filteredTransactions.filter(t => t.type === TransactionType.ORDER);
    const flexy = filteredTransactions.filter(t => t.type === TransactionType.FLEXY);
    const currentBalance = transactions.length > 0 ? transactions[0].balanceAfter : 0;

    return {
      totalDeposits: deposits.reduce((acc, curr) => acc + curr.amount, 0),
      totalOrders: orders.reduce((acc, curr) => acc + curr.amount, 0),
      totalFlexy: flexy.reduce((acc, curr) => acc + curr.amount, 0),
      currentBalance: currentBalance,
      transactionCount: filteredTransactions.length,
      totalProfit: deposits.reduce((acc, curr) => acc + (curr.profit || 0), 0)
    };
  }, [filteredTransactions, transactions]);

  const visibleTransactions = useMemo(() => {
    return filteredTransactions.slice(0, visibleCount);
  }, [filteredTransactions, visibleCount]);

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setTypeFilter('ALL');
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center">
          <img src={LOGO_URL} className="h-14 w-auto object-contain cursor-pointer" alt="Redeem Logo" onClick={() => window.location.reload()} />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-50 rounded-xl px-4 py-2 border border-slate-200">
            <Percent size={14} className="text-indigo-600 ml-2" />
            <span className="text-xs font-bold text-slate-500 ml-2">هامش الربح:</span>
            <input 
              type="number" 
              className="bg-transparent border-none w-10 text-center font-black text-indigo-700 focus:ring-0 outline-none" 
              value={profitPercent}
              onChange={(e) => setProfitPercent(Number(e.target.value))}
            />
            <span className="text-indigo-700 font-bold text-xs">%</span>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="p-2.5 text-slate-400 hover:text-indigo-600 bg-white border border-slate-200 rounded-xl transition-all"
            title="تحديث البيانات"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        {transactions.length > 0 ? (
          <>
            {/* 1. الأرصدة والإحصائيات */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
              <StatCard title="الرصيد الكلي" value={summary.currentBalance} icon={<Wallet size={18} />} suffix="د.ج" color="indigo" isHighlight />
              <StatCard title="إيداعات الفترة" value={summary.totalDeposits} icon={<TrendingUp size={18} />} suffix="د.ج" color="emerald" />
              <StatCard title="صافي الأرباح" value={summary.totalProfit} icon={<Coins size={18} />} suffix="د.ج" color="amber" />
              <StatCard title="إجمالي الطلبات" value={summary.totalOrders} icon={<TrendingDown size={18} />} suffix="د.ج" color="rose" />
              <StatCard title="عدد العمليات" value={summary.transactionCount} icon={<History size={18} />} suffix="عملية" color="slate" />
            </div>

            {/* 2. منطقة الرفع في المنتصف */}
            <section className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-white rounded-2xl border border-slate-200 p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm overflow-hidden">
                <div className="flex items-center gap-5">
                  <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600">
                    <FileUp size={32} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800">تحديث البيانات</h3>
                    <p className="text-sm text-slate-400 font-medium">ارفع ملف Excel جديد لاستبدال البيانات الحالية فوراً.</p>
                  </div>
                </div>
                <label className="shrink-0 flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl cursor-pointer transition-all shadow-xl shadow-indigo-100 active:scale-95 font-black text-sm">
                  <Upload size={20} />
                  {isLoading ? 'جاري التحميل...' : 'اختر ملف Excel'}
                  <input type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleFileUpload} disabled={isLoading} />
                </label>
              </div>
            </section>

            {/* 3. الفلترة الاحترافية */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-50">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">فلاتر سريعة:</span>
                {[
                  { label: 'اليوم', days: 0 },
                  { label: 'أمس', days: 1 },
                  { label: 'آخر 7 أيام', days: 7 },
                  { label: 'آخر 30 يوم', days: 30 }
                ].map((btn) => (
                  <button 
                    key={btn.label}
                    onClick={() => applyQuickFilter(btn.days)}
                    className="px-4 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg text-xs font-bold transition-all border border-slate-200"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col md:flex-row items-end gap-4">
                <div className="w-full md:w-auto flex-1 space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 mr-1 uppercase flex items-center gap-1">
                    <Calendar size={10} /> من تاريخ
                  </label>
                  <input 
                    type="date" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="w-full md:w-auto flex-1 space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 mr-1 uppercase flex items-center gap-1">
                    <Calendar size={10} /> إلى تاريخ
                  </label>
                  <input 
                    type="date" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <div className="w-full md:w-auto flex-1 space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 mr-1 uppercase flex items-center gap-1">
                    <Search size={10} /> بحث بالاسم أو الرقم
                  </label>
                  <input 
                    type="text" 
                    placeholder="رقم العملية..." 
                    className="w-full pr-4 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="w-full md:w-auto flex items-center gap-2">
                  <button 
                    onClick={() => printTransactionReport(filteredTransactions, summary)}
                    className="flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-2.5 rounded-xl transition-all shadow-lg active:scale-95"
                  >
                    <Printer size={18} />
                    <span className="font-black text-sm">طباعة التقرير</span>
                  </button>
                  <button 
                    onClick={resetFilters}
                    className="p-2.5 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl hover:bg-rose-100 transition-colors"
                    title="مسح الكل"
                  >
                    <XCircle size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* 4. سجل المعاملات */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-slate-100 p-2 rounded-lg">
                    <History size={18} className="text-slate-600" />
                  </div>
                  <h3 className="text-md font-bold text-slate-800">سجل العمليات المفلترة</h3>
                </div>
                <div className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {filteredTransactions.length} معاملة وجدت
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">المعرف</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">التاريخ</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">النوع</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">القيمة</th>
                      <th className="px-6 py-4 text-[10px] font-black text-amber-600 uppercase tracking-widest text-center">الفائدة (د.ج)</th>
                      <th className="px-6 py-4 text-[10px] font-black text-blue-700 uppercase tracking-widest text-center">الرصيد النهائي</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {visibleTransactions.map((tx, idx) => (
                      <tr key={idx} className="hover:bg-indigo-50/30 transition-colors group">
                        <td className="px-6 py-4 text-[10px] font-mono text-slate-400">{tx.id}</td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-600">{tx.date}</td>
                        <td className="px-6 py-4"><TransactionBadge type={tx.type} /></td>
                        <td className={`px-6 py-4 text-sm font-black ${tx.type === TransactionType.DEPOSIT ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4 text-sm font-black text-amber-600 text-center">
                          {tx.profit && tx.profit > 0 ? tx.profit.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
                        </td>
                        <td className="px-6 py-4 text-sm font-black text-blue-700 text-center font-mono">
                          {tx.balanceAfter.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button 
                            onClick={() => printSingleTransaction(tx)}
                            className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            title="طباعة وصل"
                          >
                            <Printer size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {filteredTransactions.length > visibleCount && (
                <div className="p-8 bg-slate-50/20 border-t border-slate-100 flex justify-center">
                  <button 
                    onClick={() => setVisibleCount(v => v + LOAD_MORE_STEP)}
                    className="flex items-center gap-2 bg-white border border-slate-200 px-12 py-3 rounded-2xl text-xs font-black text-slate-600 hover:border-indigo-300 hover:text-indigo-600 shadow-sm transition-all active:scale-95"
                  >
                    عرض المزيد من السجلات
                    <ChevronDown size={16} />
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 animate-in zoom-in duration-500">
            <div className="bg-white p-16 rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100 max-w-2xl w-full text-center space-y-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50"></div>
              
              <div className="mx-auto bg-slate-900 w-48 h-48 rounded-[3rem] flex items-center justify-center shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                <img src={LOGO_URL} className="w-32 h-32 object-contain" alt="Redeem" />
              </div>
              
              <div>
                <p className="text-slate-400 mt-2 text-lg font-medium leading-relaxed max-w-sm mx-auto">
                  يرجى رفع ملف Excel الخاص بالمعاملات للبدء في إدارة حساباتك.
                </p>
              </div>
              
              {error && (
                <div className="bg-rose-50 text-rose-700 p-6 rounded-2xl text-sm border border-rose-100 flex items-start gap-4 text-right animate-bounce">
                  <AlertCircle className="shrink-0" size={20} />
                  <span className="font-bold">{error}</span>
                </div>
              )}

              <label className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-6 px-10 rounded-2xl cursor-pointer shadow-2xl shadow-indigo-200 active:scale-95 transition-all text-xl relative group overflow-hidden">
                <div className="absolute inset-0 bg-white/10 translate-x-full group-hover:translate-x-0 transition-transform duration-500 skew-x-12"></div>
                {isLoading ? 'جاري التحليل...' : 'ابدأ برفع الملف الآن'}
                <input type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleFileUpload} disabled={isLoading} />
              </label>

              <div className="pt-4 flex items-center justify-center gap-6 opacity-30">
                <div className="h-px bg-slate-300 w-12"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">إدارة مالية ذكية</span>
                <div className="h-px bg-slate-300 w-12"></div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <footer className="max-w-7xl mx-auto px-6 py-12 text-center border-t border-slate-200 mt-12 bg-white/50 backdrop-blur">
        <div className="flex flex-col items-center gap-4">
          <img src={LOGO_URL} className="h-10 opacity-70 grayscale hover:grayscale-0 transition-all cursor-pointer" alt="Logo" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} />
          <p className="text-slate-500 text-[10px] font-black tracking-[0.2em] uppercase">ريديم للخدمات الرقمية &copy; {new Date().getFullYear()}</p>
          <div className="flex items-center gap-6 text-[10px] text-slate-400 font-bold bg-slate-50 px-6 py-2 rounded-full border border-slate-100">
            <span className="flex items-center gap-2"><Clock size={12}/> 24/7 Support</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span>0562033668</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span>hello@redeem-dz.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; suffix: string; color: string; isHighlight?: boolean }> = ({ title, value, icon, suffix, color, isHighlight }) => {
  const colorMap: Record<string, string> = {
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    slate: 'text-slate-600 bg-slate-50 border-slate-100',
  };
  
  return (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border transition-all duration-300 hover:shadow-md hover:border-indigo-200 ${isHighlight ? 'border-indigo-400 ring-4 ring-indigo-50/20' : 'border-slate-200'}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-xl border ${colorMap[color]}`}>{icon}</div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{title}</p>
      </div>
      <div className="flex items-baseline gap-1.5 overflow-hidden">
        <h4 className={`text-2xl font-black tracking-tight truncate ${isHighlight ? 'text-indigo-700' : 'text-slate-900'}`}>
          {value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </h4>
        <span className="text-[10px] font-bold text-slate-300 shrink-0">{suffix}</span>
      </div>
    </div>
  );
};

const TransactionBadge: React.FC<{ type: TransactionType }> = ({ type }) => {
  const styles = {
    [TransactionType.ORDER]: 'bg-slate-50 text-slate-500 border-slate-100',
    [TransactionType.DEPOSIT]: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    [TransactionType.FLEXY]: 'bg-blue-50 text-blue-600 border-blue-100',
    [TransactionType.UNKNOWN]: 'bg-gray-50 text-gray-400 border-gray-100',
  };
  const labels = {
    [TransactionType.ORDER]: 'طلب',
    [TransactionType.DEPOSIT]: 'إيداع',
    [TransactionType.FLEXY]: 'فليكسي',
    [TransactionType.UNKNOWN]: 'أخرى',
  };
  return <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black border uppercase tracking-wider whitespace-nowrap ${styles[type]}`}>{labels[type]}</span>;
};

export default App;
