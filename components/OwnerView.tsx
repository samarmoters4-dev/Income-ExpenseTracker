
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Transaction, User } from '../types';
import { Role } from '../types';
import { apiService } from '../services/apiService';
import { reportService } from '../services/reportService';
import { TransactionList } from './TransactionList';
import { SummaryCards } from './SummaryCards';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { DownloadIcon } from './common/Icons';
import { TransactionType } from '../types';
import { EditTransactionModal } from './EditTransactionModal';


export const OwnerView: React.FC = () => {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedUserId, setSelectedUserId] = useState<string>('all');
  const [filterType, setFilterType] = useState('all');
  const [filterValue, setFilterValue] = useState('');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);


  const fetchAllData = useCallback(async () => {
    setLoading(true);
    const [transactions, allUsers] = await Promise.all([
        apiService.getAllTransactions(),
        apiService.getAllUsers(),
    ]);
    setAllTransactions(transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setUsers(allUsers);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const filteredTransactions = useMemo(() => {
    let transactions = allTransactions;

    if (selectedUserId !== 'all') {
      transactions = transactions.filter(t => t.userId === selectedUserId);
    }
    
    if (filterValue) {
        if (filterType === 'date') {
            transactions = transactions.filter(t => t.date.startsWith(filterValue));
        } else if (filterType === 'month') {
            transactions = transactions.filter(t => t.date.startsWith(filterValue));
        } else if (filterType === 'year') {
            transactions = transactions.filter(t => new Date(t.date).getFullYear() === parseInt(filterValue));
        }
    }

    return transactions;
  }, [allTransactions, selectedUserId, filterType, filterValue]);

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);
    return { totalIncome: income, totalExpense: expense, balance: income - expense };
  }, [filteredTransactions]);

  const getReportTitle = () => {
    const userName = selectedUserId === 'all' ? 'All Users' : users.find(u => u.id === selectedUserId)?.mobileNumber || 'User';
    return `${userName} - ${filterValue || 'All Time'}`;
  }

  const handleFilterValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (filterType === 'year') {
        const year = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
        setFilterValue(year);
    } else {
        setFilterValue(e.target.value);
    }
  }

  const handlePermissionChange = async (userId: string, currentStatus: boolean) => {
    await apiService.updateUser(userId, { canEditDelete: !currentStatus });
    fetchAllData(); // Refresh data to show updated state
  };

  const handlePromoteUser = async (userId: string) => {
      if (window.confirm('Are you sure you want to promote this user to an Owner? This action cannot be undone.')) {
          await apiService.updateUser(userId, { role: Role.OWNER });
          fetchAllData();
      }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
      if (window.confirm('Are you sure you want to delete this transaction?')) {
          await apiService.deleteTransaction(transactionId);
          fetchAllData();
      }
  };

  const handleSaveTransaction = async (transactionId: string, updates: { description: string; amount: number; type: TransactionType; }) => {
      await apiService.updateTransaction(transactionId, updates);
      setEditingTransaction(null);
      fetchAllData();
  };

  if (loading) {
    return <div className="text-center p-8">Loading all user data...</div>;
  }
  
  return (
    <>
      <EditTransactionModal
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleSaveTransaction}
      />
      <div className="space-y-6">
        <Card>
          <h2 className="text-xl font-bold mb-4 text-text-primary">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">User</label>
                  <select value={selectedUserId} onChange={e => setSelectedUserId(e.target.value)} className="w-full bg-primary border border-gray-700 rounded-md p-2 text-text-primary">
                      <option value="all">All Users</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.mobileNumber}</option>)}
                  </select>
              </div>
              <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Filter By</label>
                  <select value={filterType} onChange={e => { setFilterType(e.target.value); setFilterValue('') }} className="w-full bg-primary border border-gray-700 rounded-md p-2 text-text-primary">
                      <option value="all">All Time</option>
                      <option value="date">Date</option>
                      <option value="month">Month</option>
                      <option value="year">Year</option>
                  </select>
              </div>
              <div>
                  {filterType !== 'all' && (
                      <>
                          <label className="block text-sm font-medium text-text-secondary mb-1">{filterType.charAt(0).toUpperCase() + filterType.slice(1)}</label>
                          <input 
                              type={filterType === 'year' ? 'text' : filterType} 
                              value={filterValue} 
                              onChange={handleFilterValueChange} 
                              placeholder={filterType === 'year' ? 'YYYY' : ''}
                              className="w-full bg-primary border border-gray-700 rounded-md p-2 text-text-primary" 
                          />
                      </>
                  )}
              </div>
          </div>
        </Card>

        <Card>
            <h2 className="text-xl font-bold mb-4 text-text-primary">User Management</h2>
            <div className="space-y-3 max-h-60 overflow-y-auto">
                {users.filter(u => u.role === Role.USER).map(user => (
                    <div key={user.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-primary p-3 rounded-md gap-3">
                        <span className="text-text-primary font-mono">{user.mobileNumber}</span>
                        <div className="flex items-center gap-4">
                            <label className="flex items-center gap-2 cursor-pointer text-text-secondary text-sm">
                                <input 
                                    type="checkbox" 
                                    checked={user.canEditDelete}
                                    onChange={() => handlePermissionChange(user.id, user.canEditDelete)}
                                    className="w-4 h-4 text-accent bg-gray-700 border-gray-600 rounded focus:ring-accent focus:ring-2 focus:ring-offset-0"
                                />
                                Allow Edit/Delete
                            </label>
                            <Button size="sm" variant="secondary" onClick={() => handlePromoteUser(user.id)}>
                                Promote to Owner
                            </Button>
                        </div>
                    </div>
                ))}
                {users.filter(u => u.role === Role.USER).length === 0 && (
                    <p className="text-text-secondary text-center py-4">No users to manage.</p>
                )}
            </div>
        </Card>
        
        <SummaryCards totalIncome={totalIncome} totalExpense={totalExpense} balance={balance} />

        <div className="flex justify-end gap-4">
          <Button onClick={() => reportService.generatePdf(filteredTransactions, getReportTitle())} variant="secondary" disabled={filteredTransactions.length === 0}>
            <DownloadIcon /> PDF
          </Button>
          <Button onClick={() => reportService.generateXlsx(filteredTransactions, getReportTitle())} variant="secondary" disabled={filteredTransactions.length === 0}>
            <DownloadIcon /> Excel
          </Button>
        </div>
        
        <TransactionList 
            transactions={filteredTransactions} 
            title="Filtered Transactions"
            showActions={true}
            onEdit={(tx) => setEditingTransaction(tx)}
            onDelete={handleDeleteTransaction}
        />
      </div>
    </>
  );
};