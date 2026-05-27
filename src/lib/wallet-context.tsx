
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';

type Transaction = {
  id: string;
  type: 'deposit' | 'withdraw' | 'bet' | 'win' | 'bonus' | 'cashback';
  amount: number;
  game?: string;
  timestamp: Date;
  status: 'pending' | 'completed' | 'failed';
};

type WalletContextType = {
  mainBalance: number;
  bonusBalance: number;
  transactions: Transaction[];
  addFunds: (amount: number, type?: 'deposit' | 'win' | 'bonus' | 'cashback', game?: string) => void;
  deductFunds: (amount: number, type?: 'withdraw' | 'bet', game?: string) => boolean;
  vipLevel: number;
  inviteCode: string;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [mainBalance, setMainBalance] = useState(1000); // Initial balance for demo
  const [bonusBalance, setBonusBalance] = useState(250);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [vipLevel, setVipLevel] = useState(1);
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    // Generate a unique invite code for the user if not already set
    const generateCode = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = 'VP'; // Prefix for variety
      for (let i = 0; i < 5; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };
    setInviteCode(generateCode());
  }, []);

  const addFunds = (amount: number, type: 'deposit' | 'win' | 'bonus' | 'cashback' = 'deposit', game?: string) => {
    setMainBalance(prev => prev + amount);
    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      amount,
      game,
      timestamp: new Date(),
      status: 'completed',
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const deductFunds = (amount: number, type: 'withdraw' | 'bet' = 'bet', game?: string) => {
    if (mainBalance < amount) return false;
    setMainBalance(prev => prev - amount);
    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      amount: -amount,
      game,
      timestamp: new Date(),
      status: 'completed',
    };
    setTransactions(prev => [newTx, ...prev]);
    return true;
  };

  return (
    <WalletContext.Provider value={{ mainBalance, bonusBalance, transactions, addFunds, deductFunds, vipLevel, inviteCode }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
