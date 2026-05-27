
"use client"

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useFirestore, useDoc, useCollection } from '@/firebase';
import { 
  doc, 
  setDoc, 
  updateDoc, 
  arrayUnion, 
  query, 
  collection, 
  where, 
  getDocs, 
  increment, 
  serverTimestamp, 
  addDoc,
  orderBy,
  limit
} from 'firebase/firestore';

export type Transaction = {
  id: string;
  type: 'deposit' | 'withdraw' | 'bet' | 'win' | 'bonus' | 'cashback' | 'referral';
  amount: number;
  game?: string;
  timestamp: any;
  status: 'pending' | 'completed' | 'failed';
  details?: string;
  userId: string;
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
  withdrawFunds: (amount: number, withdrawDetails: any) => Promise<{ success: boolean; message: string }>;
  updateTransactionStatus: (txId: string, status: 'completed' | 'failed') => Promise<void>;
  processReferral: (code: string) => Promise<{ success: boolean; message: string }>;
  vipLevel: number;
  inviteCode: string;
  numericId: number | null;
  referralHistory: ReferralRecord[];
  isLoading: boolean;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const MOCK_UID = "player_royal_123"; 

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const db = useFirestore();
  const userRef = useMemo(() => doc(db, 'users', MOCK_UID), [db]);
  const { data: profile, loading: profileLoading } = useDoc(userRef);
  
  // Real Firestore Transactions
  const txQuery = useMemo(() => {
    return query(
      collection(db, 'transactions'),
      where('userId', '==', MOCK_UID),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
  }, [db]);

  const { data: firestoreTransactions } = useCollection(txQuery);

  useEffect(() => {
    if (!profileLoading && !profile) {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let code = 'VP';
      for (let i = 0; i < 5; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));

      const generatedNumericId = Math.floor(100000 + Math.random() * 900000);

      setDoc(userRef, {
        uid: MOCK_UID,
        numericId: generatedNumericId,
        mainBalance: 1000,
        bonusBalance: 250,
        vipLevel: 1,
        inviteCode: code,
        referralHistory: []
      });
    }
  }, [profile, profileLoading, userRef]);

  const addFunds = async (amount: number, type: Transaction['type'] = 'deposit', game?: string) => {
    updateDoc(userRef, {
      mainBalance: increment(amount)
    });

    addDoc(collection(db, 'transactions'), {
      userId: MOCK_UID,
      type,
      amount,
      game: game || null,
      timestamp: serverTimestamp(),
      status: 'completed',
      details: type === 'deposit' ? 'UPI / NetBanking' : null
    });
  };

  const deductFunds = (amount: number, type: Transaction['type'] = 'bet', game?: string) => {
    if ((profile?.mainBalance || 0) < amount) return false;
    
    updateDoc(userRef, {
      mainBalance: increment(-amount)
    });

    addDoc(collection(db, 'transactions'), {
      userId: MOCK_UID,
      type,
      amount: -amount,
      game: game || null,
      timestamp: serverTimestamp(),
      status: 'completed'
    });
    
    return true;
  };

  const withdrawFunds = async (amount: number, withdrawDetails: any) => {
    if ((profile?.mainBalance || 0) < amount) {
      return { success: false, message: "Insufficient balance" };
    }

    await updateDoc(userRef, {
      mainBalance: increment(-amount)
    });

    let displayDetails = "";
    if (withdrawDetails.upiId) {
      displayDetails = `UPI: ${withdrawDetails.upiId}`;
    } else {
      displayDetails = `Bank: ${withdrawDetails.bankName} | A/C: ${withdrawDetails.accountNumber.slice(-4)}`;
    }

    await addDoc(collection(db, 'transactions'), {
      userId: MOCK_UID,
      type: 'withdraw',
      amount: -amount,
      timestamp: serverTimestamp(),
      status: 'pending',
      details: displayDetails
    });
    
    return { success: true, message: "Withdrawal request submitted! Processing takes 1-2 hours." };
  };

  const updateTransactionStatus = async (txId: string, status: 'completed' | 'failed') => {
    const txRef = doc(db, 'transactions', txId);
    await updateDoc(txRef, { status });
  };

  const processReferral = async (code: string) => {
    if (!code) return { success: false, message: "Code required" };
    if (code === profile?.inviteCode) return { success: false, message: "Cannot refer yourself" };

    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('inviteCode', '==', code.toUpperCase()));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { success: false, message: "Invalid invite code" };
    }

    const uplineDoc = querySnapshot.docs[0];
    const uplineRef = doc(db, 'users', uplineDoc.id);

    updateDoc(uplineRef, {
      mainBalance: increment(500),
      referralHistory: arrayUnion({
        userId: MOCK_UID,
        userName: `User_${MOCK_UID.slice(-4)}`,
        bonus: 500,
        timestamp: new Date()
      })
    });

    addDoc(collection(db, 'transactions'), {
      userId: uplineDoc.id,
      type: 'referral',
      amount: 500,
      timestamp: serverTimestamp(),
      status: 'completed',
      details: `Bonus for inviting User_${MOCK_UID.slice(-4)}`
    });

    updateDoc(userRef, {
      referredBy: uplineDoc.id
    });

    return { success: true, message: "Referral successful! Upline rewarded." };
  };

  const value = {
    mainBalance: profile?.mainBalance || 0,
    bonusBalance: profile?.bonusBalance || 0,
    transactions: firestoreTransactions || [],
    addFunds,
    deductFunds,
    withdrawFunds,
    updateTransactionStatus,
    processReferral,
    vipLevel: profile?.vipLevel || 1,
    inviteCode: profile?.inviteCode || '',
    numericId: profile?.numericId || null,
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
