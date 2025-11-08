import type { User, Transaction } from '../types';
import { Role } from '../types';

// Helper function to get data from localStorage
const getFromStorage = <T>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage key “${key}”:`, error);
        return defaultValue;
    }
};

// Helper function to set data in localStorage
const setInStorage = (key: string, value: any) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error writing to localStorage key “${key}”:`, error);
    }
};

// Initialize with specific owner accounts if no users exist
const initializeUsers = () => {
    const users = getFromStorage<User[]>('expense_tracker_users', []);
    if (users.length === 0) {
        const owners: User[] = [
            {
                id: 'owner-7004971537',
                mobileNumber: '7004971537',
                pin: '1234', // Default PIN
                role: Role.OWNER,
                canEditDelete: true,
            },
            {
                id: 'owner-7903920880',
                mobileNumber: '7903920880',
                pin: '1234', // Default PIN
                role: Role.OWNER,
                canEditDelete: true,
            }
        ];
        setInStorage('expense_tracker_users', owners);
    }
};

initializeUsers();

const apiService = {
    // Auth
    login: async (mobileNumber: string, pin: string): Promise<User | null> => {
        const users = getFromStorage<User[]>('expense_tracker_users', []);
        const user = users.find(u => u.mobileNumber === mobileNumber && u.pin === pin);
        return user || null;
    },

    register: async (mobileNumber: string, pin: string): Promise<User | null> => {
        const users = getFromStorage<User[]>('expense_tracker_users', []);
        const existingUser = users.find(u => u.mobileNumber === mobileNumber);
        if (existingUser) {
            return null; // User already exists
        }
        const newUser: User = {
            id: `user-${Date.now()}`,
            mobileNumber,
            pin,
            role: Role.USER, // New users are always 'USER'
            canEditDelete: false, // Default permission is false
        };
        users.push(newUser);
        setInStorage('expense_tracker_users', users);
        return newUser;
    },

    // Users
    getAllUsers: async (): Promise<User[]> => {
        return getFromStorage<User[]>('expense_tracker_users', []);
    },

    updateUser: async (userId: string, updates: Partial<User>): Promise<User | null> => {
        const users = getFromStorage<User[]>('expense_tracker_users', []);
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            return null;
        }
        // Ensure non-updatable fields are not changed
        const originalUser = users[userIndex];
        users[userIndex] = { ...originalUser, ...updates, id: originalUser.id, mobileNumber: originalUser.mobileNumber };
        setInStorage('expense_tracker_users', users);
        return users[userIndex];
    },

    // Transactions
    getTransactionsForUser: async (userId: string): Promise<Transaction[]> => {
        const allTransactions = getFromStorage<Transaction[]>('expense_tracker_transactions', []);
        return allTransactions.filter(t => t.userId === userId);
    },

    getAllTransactions: async (): Promise<Transaction[]> => {
        return getFromStorage<Transaction[]>('expense_tracker_transactions', []);
    },

    addTransaction: async (txData: Omit<Transaction, 'id' | 'date'> & { userId: string }): Promise<Transaction> => {
        const allTransactions = getFromStorage<Transaction[]>('expense_tracker_transactions', []);
        const newTransaction: Transaction = {
            id: `tx-${Date.now()}`,
            ...txData,
            date: new Date().toISOString(),
        };
        allTransactions.push(newTransaction);
        setInStorage('expense_tracker_transactions', allTransactions);
        return newTransaction;
    },

    updateTransaction: async (transactionId: string, updates: Partial<Omit<Transaction, 'id' | 'userId' | 'date'>>): Promise<Transaction | null> => {
        const transactions = getFromStorage<Transaction[]>('expense_tracker_transactions', []);
        const txIndex = transactions.findIndex(t => t.id === transactionId);
        if (txIndex === -1) {
            return null;
        }
        transactions[txIndex] = { ...transactions[txIndex], ...updates };
        setInStorage('expense_tracker_transactions', transactions);
        return transactions[txIndex];
    },

    deleteTransaction: async (transactionId: string): Promise<void> => {
        let transactions = getFromStorage<Transaction[]>('expense_tracker_transactions', []);
        transactions = transactions.filter(t => t.id !== transactionId);
        setInStorage('expense_tracker_transactions', transactions);
    }
};

export { apiService };