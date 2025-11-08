
import React from 'react';

interface SummaryCardsProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

const SummaryCard: React.FC<{ title: string; amount: number; colorClass: string }> = ({ title, amount, colorClass }) => (
    <div className="bg-secondary p-4 rounded-lg flex-1 min-w-[150px]">
        <h3 className="text-sm text-text-secondary uppercase">{title}</h3>
        <p className={`text-2xl font-bold ${colorClass}`}>
            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)}
        </p>
    </div>
);


export const SummaryCards: React.FC<SummaryCardsProps> = ({ totalIncome, totalExpense, balance }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
       <SummaryCard title="Total Income" amount={totalIncome} colorClass="text-success" />
       <SummaryCard title="Total Expense" amount={totalExpense} colorClass="text-danger" />
       <SummaryCard title="Balance" amount={balance} colorClass={balance >= 0 ? 'text-text-primary' : 'text-danger'} />
    </div>
  );
};
