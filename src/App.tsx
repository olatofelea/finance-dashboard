import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Moon,
  Sun,
  ArrowUpRight,
  ArrowDownRight,
  Search,
} from 'lucide-react';
import { INITIAL_TRANSACTIONS } from './data/mockTransactions';
import type { Transaction } from './types/finance';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AnalyticsCharts } from './components/AnalyticsCharts';

const STORAGE_KEY = 'finpulse_transactions_v1';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);

export function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'analytics'>('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Transaction[]) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const created: Transaction = {
      ...newTx,
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    };
    setTransactions((prev) => [created, ...prev]);
  };

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (tx) =>
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.date.includes(q)
    );
  }, [transactions, searchQuery]);

  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const netSavings = income - expenses;
    const balance = 10000 + netSavings;

    return { balance, income, expenses, netSavings };
  }, [transactions]);

  const kpiCards = [
    {
      title: 'Total Balance',
      value: formatCurrency(stats.balance),
      subtitle: 'Includes opening balance',
      icon: Wallet,
      badgeColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Monthly Income',
      value: formatCurrency(stats.income),
      subtitle: `${transactions.filter((t) => t.type === 'income').length} income entries`,
      icon: TrendingUp,
      badgeColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Monthly Expenses',
      value: formatCurrency(stats.expenses),
      subtitle: `${transactions.filter((t) => t.type === 'expense').length} expense entries`,
      icon: TrendingDown,
      badgeColor: 'text-rose-600 dark:text-rose-400',
    },
    {
      title: 'Net Savings',
      value: formatCurrency(stats.netSavings),
      subtitle: stats.netSavings >= 0 ? 'Positive cash flow' : 'Spending exceeds income',
      icon: PiggyBank,
      badgeColor:
        stats.netSavings >= 0
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300 flex">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 bg-white dark:bg-slate-900 border-e border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-base tracking-tight">FinPulse</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Smart Finance</p>
              </div>
            </div>

            <nav className="space-y-1.5">
              {[
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
                { id: 'analytics', label: 'Analytics', icon: PieChart },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as typeof activeTab)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/25'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-indigo-500/10 border border-emerald-500/20">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Monthly Savings Goal
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {stats.income > 0
                ? `${Math.max(0, Math.round((stats.netSavings / stats.income) * 100))}% of income saved`
                : '0% saved'}
            </p>
          </div>
        </aside>

        {/* Main Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200/80 dark:border-slate-800 px-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold capitalize">{activeTab}</h2>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Transaction</span>
              </button>
            </div>
          </header>

          {/* Content */}
          <main className="p-6 max-w-7xl w-full mx-auto space-y-6">
            {/* KPI Cards */}
            {(activeTab === 'overview' || activeTab === 'analytics') && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {kpiCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {card.title}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-bold tabular-nums tracking-tight">{card.value}</div>
                      <p className={`text-xs mt-1.5 font-medium ${card.badgeColor}`}>
                        {card.subtitle}
                      </p>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* Analytics Charts */}
            {(activeTab === 'overview' || activeTab === 'analytics') && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.05 }}
              >
                <AnalyticsCharts transactions={transactions} />
              </motion.div>
            )}

            {/* Recent Transactions Table */}
            {(activeTab === 'overview' || activeTab === 'transactions') && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold">Recent Transactions</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Showing {filteredTransactions.length} of {transactions.length} operations
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search title or category..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/80 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-950/40">
                        <th className="py-3 px-6 font-medium">Transaction</th>
                        <th className="py-3 px-6 font-medium">Category</th>
                        <th className="py-3 px-6 font-medium">Date</th>
                        <th className="py-3 px-6 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80 text-sm">
                      {filteredTransactions.map((tx) => {
                        const isIncome = tx.type === 'income';
                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-3.5 px-6">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                    isIncome
                                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                  }`}
                                >
                                  {isIncome ? (
                                    <ArrowUpRight className="w-4 h-4" />
                                  ) : (
                                    <ArrowDownRight className="w-4 h-4" />
                                  )}
                                </span>
                                <span className="font-medium">{tx.title}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-6">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                {tx.category}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-slate-500 dark:text-slate-400 tabular-nums">
                              {tx.date}
                            </td>
                            <td
                              className={`py-3.5 px-6 text-right font-semibold tabular-nums ${
                                isIncome
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {isIncome ? '+' : '-'}
                              {formatCurrency(tx.amount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </main>
        </div>
      </div>

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTransaction}
      />
    </div>
  );
}

export default App;