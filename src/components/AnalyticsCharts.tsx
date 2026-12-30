import { useMemo } from 'react';
import type { Transaction } from '../types/finance';

interface AnalyticsChartsProps {
  transactions: Transaction[];
}

export function AnalyticsCharts({ transactions }: AnalyticsChartsProps) {
  const categoryExpenses = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense') {
        map.set(tx.category, (map.get(tx.category) ?? 0) + Number(tx.amount || 0));
      }
    }
    return Array.from(map.entries())
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);
  }, [transactions]);

  const maxExpense = useMemo(
    () => Math.max(...categoryExpenses.map((item) => item.total), 1),
    [categoryExpenses]
  );

  const totals = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const expenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return { income, expenses };
  }, [transactions]);

  const maxFlow = Math.max(totals.income, totals.expenses, 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Expenses by Category */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="mb-5">
          <h3 className="text-base font-semibold">Expenses by Category</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Breakdown of spending across categories
          </p>
        </div>

        <div className="space-y-3.5">
          {categoryExpenses.map((item) => {
            const widthPercent = Math.round((item.total / maxExpense) * 100);
            return (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{item.category}</span>
                  <span className="font-semibold tabular-nums">${item.total.toFixed(2)}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Income vs Expenses */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="mb-5">
          <h3 className="text-base font-semibold">Income vs Expenses</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total inflows compared to outflows
          </p>
        </div>

        <div className="space-y-5 pt-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-emerald-600 dark:text-emerald-400">Monthly Income</span>
              <span className="font-semibold tabular-nums">${totals.income.toFixed(2)}</span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.round((totals.income / maxFlow) * 100)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-rose-600 dark:text-rose-400">Monthly Expenses</span>
              <span className="font-semibold tabular-nums">${totals.expenses.toFixed(2)}</span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-300"
                style={{ width: `${Math.round((totals.expenses / maxFlow) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}