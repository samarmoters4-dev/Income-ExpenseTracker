
export enum Role {
  OWNER = 'OWNER',
  USER = 'USER',
}

export interface User {
  id: string;
  mobileNumber: string;
  pin: string;
  role: Role;
  canEditDelete: boolean;
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  description: string;
  amount: number;
  date: string; // ISO string format
}