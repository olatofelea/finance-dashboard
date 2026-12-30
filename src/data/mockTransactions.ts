import type { Transaction } from '../types/finance';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', title: 'Monthly Tech Salary', amount: 4200, type: 'income', category: 'Salary', date: '2026-11-01' },
  { id: '2', title: 'UI/UX Freelance Project', amount: 650, type: 'income', category: 'Freelance', date: '2026-11-05' },
  { id: '3', title: 'Apartment Rent', amount: 950, type: 'expense', category: 'Housing', date: '2026-11-03' },
  { id: '4', title: 'Organic Grocery Store', amount: 185.5, type: 'expense', category: 'Food', date: '2026-11-08' },
  { id: '5', title: 'Electricity & Fiber Internet', amount: 120, type: 'expense', category: 'Utilities', date: '2026-11-10' },
  { id: '6', title: 'City Metro & Uber', amount: 65, type: 'expense', category: 'Transport', date: '2026-11-12' },
  { id: '7', title: 'Specialty Coffee & Dinner', amount: 95, type: 'expense', category: 'Food', date: '2026-11-15' },
  { id: '8', title: 'Tech Gadgets & Books', amount: 240, type: 'expense', category: 'Shopping', date: '2026-11-18' },
  { id: '9', title: 'Cinema & Weekend Outing', amount: 75, type: 'expense', category: 'Entertainment', date: '2026-11-20' },
];