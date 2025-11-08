
import React, { useState } from 'react';
import type { Transaction } from '../types';
import { TransactionType } from '../types';
import { Card } from './common/Card';
import { Input } from './common/Input';
import { Button } from './common/Button';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'userId' | 'date'>) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!description || !amount || isNaN(numericAmount) || numericAmount <= 0) {
        setError('Please enter a valid description and a positive amount.');
        return;
    }
    setError('');

    onAddTransaction({
      description,
      amount: numericAmount,
      type,
    });

    setDescription('');
    setAmount('');
    setType(TransactionType.EXPENSE);
  };

  return (
    <Card>
      <h2 className="text-xl font-bold mb-4 text-text-primary">Add New Transaction</h2>
      {error && <p className="text-danger mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g., Groceries, Salary"
          required
        />
        <Input
          label="Amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          required
          min="0.01"
          step="0.01"
        />
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => setType(TransactionType.INCOME)}
            className={`w-full py-2 rounded-md transition-colors ${type === TransactionType.INCOME ? 'bg-success text-white' : 'bg-gray-700 text-text-secondary hover:bg-gray-600'}`}
          >
            Income
          </button>
          <button
            type="button"
            onClick={() => setType(TransactionType.EXPENSE)}
            className={`w-full py-2 rounded-md transition-colors ${type === TransactionType.EXPENSE ? 'bg-danger text-white' : 'bg-gray-700 text-text-secondary hover:bg-gray-600'}`}
          >
            Expense
          </button>
        </div>
        <Button type="submit" className="w-full">
          Add Transaction
        </Button>
      </form>
    </Card>
  );
};
