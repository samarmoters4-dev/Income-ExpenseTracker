
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Transaction } from '../types';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/apiService';
import { reportService } from '../services/reportService';
import { TransactionForm } from './TransactionForm';
import { TransactionList } from './TransactionList';
import { SummaryCards } from './SummaryCards';
import { Button } from './common/Button';
import { DownloadIcon } from './common/Icons';
import { TransactionType } from '../types';
import { EditTransactionModal } from './EditTransactionModal';

export const UserView: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const fetchTransactions = useCallback(async () => {
    if (user) {
      setLoading(true);
      const userTransactions = await apiService.getTransactionsForUser(user.id);
      setTransactions(userTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleAddTransaction = async (newTransaction: Omit<Transaction, 'id' | 'userId' | 'date'>) => {
    if (user) {
      await apiService.addTransaction({ ...newTransaction, userId: user.id });
      fetchTransactions();
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
        await apiService.deleteTransaction(transactionId);
        fetchTransactions();
    }
  };

  const handleSaveTransaction = async (transactionId: string, updates: { description: string; amount: number; type: TransactionType; }) => {
    await apiService.updateTransaction(transactionId, updates);
    setEditingTransaction(null);
    fetchTransactions();
  };
  
  const { totalIncome, totalExpense, balance } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    return { totalIncome: income, totalExpense: expense, balance: income - expense };
  }, [transactions]);

  if (loading) {
    return <div className="text-center p-8">Loading your data...</div>;
  }

  return (
    <>
      <EditTransactionModal
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleSaveTransaction}
      />
      <div className="space-y-6">
        <SummaryCards totalIncome={totalIncome} totalExpense={totalExpense} balance={balance} />
        
        <div className="flex justify-end gap-4">
          <Button onClick={() => reportService.generatePdf(transactions, "My Transactions")} variant="secondary">
            <DownloadIcon /> PDF
          </Button>
          <Button onClick={() => reportService.generateXlsx(transactions, "My Transactions")} variant="secondary">
            <DownloadIcon /> Excel
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <TransactionForm onAddTransaction={handleAddTransaction} />
          </div>
          <div className="lg:col-span-2">
            <TransactionList
              transactions={transactions}
              showActions={user?.canEditDelete}
              onEdit={(tx) => setEditingTransaction(tx)}
              onDelete={handleDeleteTransaction}
            />
          </div>
        </div>
      </div>
    </>
  );
};