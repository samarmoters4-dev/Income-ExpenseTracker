
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Dashboard } from './components/Dashboard';
import { AuthForm } from './components/AuthForm';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isRegister, setIsRegister] = useState(false);

  return isAuthenticated ? <Dashboard /> : <AuthForm isRegister={isRegister} setIsRegister={setIsRegister} />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
