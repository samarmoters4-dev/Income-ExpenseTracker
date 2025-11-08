
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import { UserView } from './UserView';
import { OwnerView } from './OwnerView';
import { Button } from './common/Button';
import { LogoutIcon, WalletIcon } from './common/Icons';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) {
    return null; // or a loading spinner
  }

  return (
    <div className="min-h-screen bg-primary">
      <header className="bg-secondary shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <WalletIcon className="w-8 h-8 text-accent"/>
             <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-text-secondary">
              Welcome, <span className="font-semibold text-text-primary">{user.mobileNumber}</span> ({user.role})
            </span>
            <Button onClick={logout} variant="secondary" size="sm">
              <LogoutIcon className="w-5 h-5"/>
              Exit
            </Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-6">
        {user.role === Role.OWNER ? <OwnerView /> : <UserView />}
      </main>
    </div>
  );
};
