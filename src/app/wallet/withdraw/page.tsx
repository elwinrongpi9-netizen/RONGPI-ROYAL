
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWallet } from '@/lib/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { Landmark, ArrowDownCircle, ShieldCheck, HelpCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MAJOR_BANKS = [
  "State Bank of India (SBI)",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Punjab National Bank (PNB)",
  "Bank of Baroda",
  "Canara Bank",
  "Kotak Mahindra Bank",
  "IndusInd Bank",
  "IDFC First Bank"
];

export default function WithdrawPage() {
  const { mainBalance, withdrawFunds } = useWallet();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [bankDetails, setBankDetails] = useState({
    accountNumber: '',
    ifscCode: '',
    bankName: '',
    holderName: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = parseFloat(amount);

    if (!numAmt || numAmt < 500) {
      toast({ title: "Min Withdrawal ₹500", variant: "destructive" });
      return;
    }

    if (numAmt > mainBalance) {
      toast({ title: "Insufficient Funds", variant: "destructive" });
      return;
    }

    if (!bankDetails.accountNumber || !bankDetails.ifscCode || !bankDetails.holderName) {
      toast({ title: "Incomplete Details", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    const result = await withdrawFunds(numAmt, bankDetails);
    
    if (result.success) {
      setIsSuccess(true);
      toast({ title: "Success", description: result.message });
    } else {
      toast({ title: "Error", description: result.message, variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <WalletHeader />
        <main className="p-8 max-w-lg mx-auto flex flex-col items-center justify-center text-center space-y-6 pt-20">
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            className="w-24 h-24 bg-primary rounded-full flex items-center justify-center gold-glow"
          >
            <CheckCircle2 className="w-12 h-12 text-background" />
          </motion.div>
          <h2 className="text-3xl font-headline font-bold text-white uppercase tracking-tight">Request Received</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Your withdrawal of <span className="text-primary font-bold">₹{amount}</span> is being processed by the bank server. 
            Funds will reflect in your account within 1-2 hours.
          </p>
          <Button 
            className="w-full h-14 rounded-2xl bg-primary text-background font-bold"
            onClick={() => window.location.href = "/"}
          >
            BACK TO LOBBY
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      <WalletHeader />
      
      <main className="p-4 max-w-lg mx-auto space-y-6">
        <div className="flex flex-col items-center text-center py-6">
          <motion.div 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-16 h-16 bg-accent/20 rounded-2xl flex items-center justify-center text-accent mb-4"
          >
            <ArrowDownCircle size={32} />
          </motion.div>
          <h1 className="font-headline text-3xl font-bold text-white">WITHDRAW FUNDS</h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] mt-2">All India Instant Bank Transfer</p>
        </div>

        <div className="frosted-glass rounded-3xl p-8 border-white/5 space-y-6">
          <div className="space-y-1">
            <Label className="text-[10px] font-black text-primary uppercase tracking-widest">Withdrawal Amount</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-primary">₹</span>
              <Input 
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-16 pl-10 text-3xl font-black bg-black/40 border-white/5 rounded-2xl focus-visible:ring-primary"
              />
            </div>
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Available: ₹{mainBalance.toLocaleString()}</span>
              <button 
                onClick={() => setAmount(mainBalance.toString())}
                className="text-[10px] font-bold text-primary uppercase hover:underline"
              >
                Withdraw All
              </button>
            </div>
          </div>

          <form onSubmit={handleWithdraw} className="space-y-4 pt-4 border-t border-white/5">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Account Holder Name</Label>
              <Input 
                placeholder="AS PER BANK RECORDS" 
                value={bankDetails.holderName}
                onChange={(e) => setBankDetails({...bankDetails, holderName: e.target.value})}
                className="bg-black/20 border-white/5 h-12 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Account Number</Label>
              <Input 
                type="text"
                placeholder="9-18 DIGITS" 
                value={bankDetails.accountNumber}
                onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                className="bg-black/20 border-white/5 h-12 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">IFSC Code</Label>
                <Input 
                  placeholder="SBIN00XXXX" 
                  value={bankDetails.ifscCode}
                  onChange={(e) => setBankDetails({...bankDetails, ifscCode: e.target.value.toUpperCase()})}
                  className="bg-black/20 border-white/5 h-12 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Bank Name</Label>
                <select 
                  className="w-full h-12 bg-black/20 border border-white/5 rounded-xl text-xs px-3 text-white outline-none focus:border-primary"
                  value={bankDetails.bankName}
                  onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
                >
                  <option value="" disabled>SELECT BANK</option>
                  {MAJOR_BANKS.map(bank => <option key={bank} value={bank}>{bank}</option>)}
                  <option value="Other">Other Bank</option>
                </select>
              </div>
            </div>

            <Button 
              type="submit"
              disabled={isSubmitting}
              className="w-full h-16 rounded-2xl bg-primary text-background text-xl font-black gold-glow mt-4 shadow-2xl"
            >
              {isSubmitting ? "PROCESSING..." : `WITHDRAW ₹${amount || '0'}`}
            </Button>
          </form>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="frosted-glass p-4 rounded-2xl flex items-center gap-3 border-white/5">
            <ShieldCheck className="text-primary w-5 h-5" />
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-white uppercase">Secured</span>
              <span className="text-[8px] text-muted-foreground uppercase">SSL Encryption</span>
            </div>
          </div>
          <div className="frosted-glass p-4 rounded-2xl flex items-center gap-3 border-white/5">
            <Landmark className="text-primary w-5 h-5" />
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-white uppercase">Direct</span>
              <span className="text-[8px] text-muted-foreground uppercase">IMPS / NEFT</span>
            </div>
          </div>
        </div>

        <div className="p-6 bg-secondary/20 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <HelpCircle size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Withdrawal Policy</span>
          </div>
          <ul className="space-y-1.5">
            {["Minimum amount: ₹500", "Maximum amount: ₹1,00,000", "Processing time: 1-2 hours", "Ensure bank details match your profile"].map((txt, i) => (
              <li key={i} className="text-[9px] text-muted-foreground uppercase flex items-center gap-2">
                <div className="w-1 h-1 bg-primary rounded-full" /> {txt}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
