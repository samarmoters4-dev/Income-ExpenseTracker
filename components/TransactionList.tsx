
import React from 'react';
import type { Transaction } from '../types';
import { TransactionType } from '../types';
import { Card } from './common/Card';

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>
);

const DeleteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

interface TransactionListProps {
  transactions: Transaction[];
  title?: string;
  showActions?: boolean;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transactionId: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, title = "Recent Transactions", showActions = false, onEdit, onDelete }) => {
  return (
    <Card>
      <h2 className="text-xl font-bold mb-4 text-text-primary">{title}</h2>
      <div className="overflow-x-auto">
        {transactions.length > 0 ? (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="p-2 text-text-secondary">Date</th>
                <th className="p-2 text-text-secondary">Description</th>
                <th className="p-2 text-text-secondary text-right">Amount</th>
                {showActions && <th className="p-2 text-text-secondary text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-gray-800 last:border-b-0">
                  <td className="p-2 text-text-secondary text-sm">{new Date(tx.date).toLocaleDateString()}</td>
                  <td className="p-2 text-text-primary">{tx.description}</td>
                  <td className={`p-2 text-right font-semibold ${tx.type === TransactionType.INCOME ? 'text-success' : 'text-danger'}`}>
                    {tx.type === TransactionType.EXPENSE ? '-' : '+'}
                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(tx.amount)}
                  </td>
                  {showActions && (
                    <td className="p-2 text-right">
                      <div className="flex items-center justify-end gap-3">
                          <button onClick={() => onEdit?.(tx)} className="text-accent-hover hover:text-accent" title="Edit">
                              <EditIcon />
                          </button>
                          <button onClick={() => onDelete?.(tx.id)} className="text-danger hover:text-red-400" title="Delete">
                              <DeleteIcon />
                          </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-center text-text-secondary py-8">No transactions found.</p>
        )}
      </div>
    </Card>
  );
};