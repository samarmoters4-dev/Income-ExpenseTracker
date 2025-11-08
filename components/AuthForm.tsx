
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './common/Button';
import { Input } from './common/Input';
import { Card } from './common/Card';
import { WalletIcon } from './common/Icons';

interface AuthFormProps {
  isRegister: boolean;
  setIsRegister: (isRegister: boolean) => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ isRegister, setIsRegister }) => {
  const [mobileNumber, setMobileNumber] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!/^\d{10}$/.test(mobileNumber)) {
        setError('Mobile number must be 10 digits.');
        setLoading(false);
        return;
    }
    if (!/^\d{4,6}$/.test(pin)) {
        setError('PIN must be between 4 and 6 digits.');
        setLoading(false);
        return;
    }

    try {
      let success = false;
      if (isRegister) {
        success = await register(mobileNumber, pin);
      } else {
        success = await login(mobileNumber, pin);
      }

      if (!success) {
        setError(isRegister ? 'Registration failed. User may already exist.' : 'Invalid mobile number or PIN.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
            <div className="flex justify-center items-center gap-4 mb-2">
                <WalletIcon className="w-10 h-10 text-accent" />
                <h1 className="text-3xl font-bold text-text-primary">Expense Tracker</h1>
            </div>
            <p className="text-text-secondary">{isRegister ? 'Create your account' : 'Sign in to your account'}</p>
        </div>

        {error && <p className="bg-danger/20 text-danger text-center p-2 rounded-md mb-4">{error}</p>}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="Mobile Number" 
            type="tel" 
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="10-digit mobile number"
            required 
            maxLength={10}
            pattern="\d{10}"
          />
          <Input 
            label="PIN" 
            type="password" 
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="4 to 6 digit PIN"
            required 
            minLength={4}
            maxLength={6}
            pattern="\d{4,6}"
          />

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Processing...' : (isRegister ? 'Register' : 'Login')}
          </Button>
        </form>

        <p className="text-center mt-6 text-text-secondary">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <button onClick={() => setIsRegister(!isRegister)} className="font-semibold text-accent hover:text-accent-hover ml-2">
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </Card>
    </div>
  );
};