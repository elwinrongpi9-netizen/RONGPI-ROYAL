
"use client"

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc, updateDoc, arrayUnion, query, collection, where, getDocs, increment } from 'firebase/firestore';

type Transaction = {
  id: string;
  type: 'deposit' | 'withdraw' | 'bet' | 'win' | 'bonus' | 'cashback' | 'referral';
  amount: number;
  game?: string;
  timestamp: Date;
  status: 'pending' | 'completed' | 'failed';
};

type ReferralRecord = {
  userId: string;
  userName: string;
  bonus: number;
  timestamp: any;
};

type WalletContextType = {
  mainBalance: number;
  bonusBalance: number;
  transactions: Transaction[];
  addFunds: (amount: number, type?: Transaction['type'], game?: string) => void;
  deductFunds: (amount: number, type?: Transaction['type'], game?: string) => boolean;
  processReferral: (code: string) => Promise<{ success: boolean; message: string }>;
  vipLevel: number;
  inviteCode: string;
  referralHistory: ReferralRecord[];
  isLoading: boolean;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const MOCK_UID = "player_royal_123"; // In a real app, this comes from useUser()

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const db = useFirestore();
  const userRef = useMemo(() => doc(db, 'users', MOCK_UID), [db]);
  const { data: profile, loading: profileLoading } = useDoc(userRef);
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Initialize profile if it doesn't exist
  useEffect(() => {
    if (!profileLoading && !profile) {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let code = 'VP';
      for (let i = 0; i < 5; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));

      setDoc(userRef, {
        uid: MOCK_UID,
        mainBalance: 1000,
        bonusBalance: 250,
        vipLevel: 1,
        inviteCode: code,
        referralHistory: []
      });
    }
  }, [profile, profileLoading, userRef]);

  const addFunds = (amount: number, type: Transaction['type'] = 'deposit', game?: string) => {
    updateDoc(userRef, {
      mainBalance: increment(amount)
    });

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

  const deductFunds = (amount: number, type: Transaction['type'] = 'bet', game?: string) => {
    if ((profile?.mainBalance || 0) < amount) return false;
    
    updateDoc(userRef, {
      mainBalance: increment(-amount)
    });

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

  const processReferral = async (code: string) => {
    if (!code) return { success: false, message: "Code required" };
    if (code === profile?.inviteCode) return { success: false, message: "Cannot refer yourself" };

    // Find the upline user with this code
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('inviteCode', '==', code.toUpperCase()));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { success: false, message: "Invalid invite code" };
    }

    const uplineDoc = querySnapshot.docs[0];
    const uplineRef = doc(db, 'users', uplineDoc.id);

    // 1. Give ₹500 to the upline
    updateDoc(uplineRef, {
      mainBalance: increment(500),
      referralHistory: arrayUnion({
        userId: MOCK_UID,
        userName: `User_${MOCK_UID.slice(-4)}`,
        bonus: 500,
        timestamp: new Date()
      })
    });

    // 2. Mark this user as referred
    updateDoc(userRef, {
      referredBy: uplineDoc.id
    });

    return { success: true, message: "Referral successful! Upline rewarded." };
  };

  const value = {
    mainBalance: profile?.mainBalance || 0,
    bonusBalance: profile?.bonusBalance || 0,
    transactions,
    addFunds,
    deductFunds,
    processReferral,
    vipLevel: profile?.vipLevel || 1,
    inviteCode: profile?.inviteCode || '',
    referralHistory: profile?.referralHistory || [],
    isLoading: profileLoading
  };

  return (
    <WalletContext.Provider value={value}>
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
