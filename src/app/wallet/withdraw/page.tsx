
"use client"

import React, { useState, useMemo } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWallet } from '@/lib/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { 
  Landmark, 
  ArrowDownCircle, 
  ShieldCheck, 
  CheckCircle2, 
  Smartphone, 
  ChevronRight,
  Clock,
  History,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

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
  const { mainBalance, withdrawFunds, transactions, isLoading } = useWallet();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'upi' | 'bank'>('upi');
  const [bankDetails, setBankDetails] = useState({
    accountNumber: '',
    ifscCode: '',
    bankName: '',
    holderName: ''
  });
  const [upiId, setUpiId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const withdrawHistory = useMemo(() => {
    return transactions.filter(tx => tx.type === 'withdraw');
  }, [transactions]);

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

    if (method === 'upi' && (!upiId || !upiId.includes('@'))) {
      toast({ title: "Invalid UPI ID", variant: "destructive" });
      return;
    }

    if (method === 'bank' && (!bankDetails.accountNumber || !bankDetails.ifscCode || !bankDetails.holderName)) {
      toast({ title: "Incomplete Details", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    const details = method === 'upi' ? { upiId } : bankDetails;
    const result = await withdrawFunds(numAmt, details);
    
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
            Your withdrawal of <span className="text-primary font-bold">₹{amount}</span> is being processed by the Royal Treasury. 
            Funds will reflect in your {method.toUpperCase()} account within 1-2 hours.
          </p>
          <Button 
            className="w-full h-14 rounded-2xl bg-primary text-background font-black border-b-4 border-primary-foreground/20"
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
      
      <main className="p-4 max-w-lg mx-auto space-y-8">
        <div className="flex flex-col items-center text-center py-6">
          <motion.div 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4 border border-primary/20"
          >
            <ArrowDownCircle size={32} />
          </motion.div>
          <h1 className="font-headline text-3xl font-black text-white uppercase tracking-tight">Withdraw Funds</h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] mt-2">Instant Settlement • 24/7 Service</p>
        </div>

        {/* Amount Input */}
        <div className="frosted-glass rounded-[2.5rem] p-8 border-white/10 shadow-2xl bg-black/40">
          <div className="flex justify-between items-center mb-6">
            <Label className="text-[10px] font-black text-primary uppercase tracking-widest">Withdrawal Amount</Label>
            <span className="text-[9px] font-bold text-muted-foreground uppercase">Min ₹500</span>
          </div>
          <div className="relative mb-6">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl font-black text-primary">₹</span>
            <Input 
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-20 pl-14 text-4xl font-black bg-black/60 border-white/5 rounded-3xl focus-visible:ring-primary tracking-tighter"
            />
          </div>
          <div className="flex justify-between items-center px-2">
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Available Balance</span>
              <span className="text-xl font-black text-white">₹{mainBalance.toLocaleString()}</span>
            </div>
            <Button 
              variant="outline"
              size="sm"
              onClick={() => setAmount(mainBalance.toString())}
              className="rounded-xl border-primary/30 text-primary font-black uppercase text-[10px] px-6"
            >
              Withdraw All
            </Button>
          </div>
        </div>

        {/* Method Selector */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setMethod('upi')}
            className={cn(
              "p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3",
              method === 'upi' ? "bg-primary/10 border-primary shadow-lg scale-[1.02]" : "frosted-glass border-white/5 opacity-60"
            )}
          >
            <Smartphone className={method === 'upi' ? "text-primary" : "text-muted-foreground"} />
            <span className="text-[10px] font-black uppercase tracking-widest">UPI Transfer</span>
          </button>
          <button
            onClick={() => setMethod('bank')}
            className={cn(
              "p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3",
              method === 'bank' ? "bg-primary/10 border-primary shadow-lg scale-[1.02]" : "frosted-glass border-white/5 opacity-60"
            )}
          >
            <Landmark className={method === 'bank' ? "text-primary" : "text-muted-foreground"} />
            <span className="text-[10px] font-black uppercase tracking-widest">Bank Card</span>
          </button>
        </div>

        {/* Details Form */}
        <div className="frosted-glass rounded-[2.5rem] p-8 border-white/10 shadow-2xl bg-black/40">
          <form onSubmit={handleWithdraw} className="space-y-6">
            <AnimatePresence mode="wait">
              {method === 'upi' ? (
                <motion.div
                  key="upi-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">UPI ID</Label>
                    <Input 
                      placeholder="e.g., royal@upi" 
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="bg-black/20 border-white/5 h-14 rounded-2xl text-center font-black"
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="bank-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Holder Name</Label>
                    <Input 
                      placeholder="FULL NAME" 
                      value={bankDetails.holderName}
                      onChange={(e) => setBankDetails({...bankDetails, holderName: e.target.value.toUpperCase()})}
                      className="bg-black/20 border-white/5 h-12 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Account Number</Label>
                    <Input 
                      placeholder="9-18 DIGITS" 
                      value={bankDetails.accountNumber}
                      onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                      className="bg-black/20 border-white/5 h-12 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">IFSC Code</Label>
                      <Input 
                        placeholder="SBIN00XXXX" 
                        value={bankDetails.ifscCode}
                        onChange={(e) => setBankDetails({...bankDetails, ifscCode: e.target.value.toUpperCase()})}
                        className="bg-black/20 border-white/5 h-12 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Bank Name</Label>
                      <select 
                        className="w-full h-12 bg-black/20 border border-white/5 rounded-xl text-[10px] px-3 text-white outline-none focus:border-primary font-bold"
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
                      >
                        <option value="" disabled>SELECT BANK</option>
                        {MAJOR_BANKS.map(bank => <option key={bank} value={bank}>{bank}</option>)}
                        <option value="Other">Other Bank</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Button 
              type="submit"
              disabled={isSubmitting}
              className="w-full h-20 rounded-[2rem] bg-primary text-background text-2xl font-black gold-glow border-b-8 border-primary-foreground/20 shadow-2xl hover:scale-[1.01] transition-all uppercase tracking-widest"
            >
              {isSubmitting ? "REQUESTING..." : `WITHDRAW ₹${amount || '0'}`}
            </Button>
          </form>
        </div>

        {/* Withdrawal History List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-2">
              <History className="w-4 h-4 text-primary" /> Withdrawal Records
            </h3>
            <Badge variant="outline" className="text-[9px] font-black border-white/10 text-muted-foreground uppercase tracking-widest">
              Live Updates
            </Badge>
          </div>

          <div className="space-y-3">
            {isLoading ? (
              [1, 2, 3].map(i => <div key={i} className="h-20 w-full bg-white/5 animate-pulse rounded-2xl" />)
            ) : withdrawHistory.length > 0 ? (
              withdrawHistory.map((tx, idx) => (
                <motion.div
                  key={tx.id || idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="frosted-glass border-white/5 p-5 rounded-3xl flex items-center justify-between group hover:border-primary/20 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center border border-white/5",
                      tx.status === 'pending' ? "bg-primary/10 text-primary" : "bg-white/5 text-muted-foreground"
                    )}>
                      {tx.status === 'pending' ? <Clock className="w-5 h-5 animate-pulse" /> : <TrendingUp className="w-5 h-5" />}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-white tracking-tight">₹{Math.abs(tx.amount).toLocaleString()}</span>
                      <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest truncate max-w-[120px]">
                        {tx.details || 'Processing...'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "text-[9px] font-black px-3 py-0.5 border-white/10 uppercase tracking-widest",
                        tx.status === 'completed' ? "text-green-500 bg-green-500/5 border-green-500/20" : 
                        tx.status === 'pending' ? "text-primary bg-primary/5 border-primary/20" : 
                        "text-destructive bg-destructive/5 border-destructive/20"
                      )}
                    >
                      {tx.status}
                    </Badge>
                    <span className="text-[8px] text-muted-foreground font-bold">
                      {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleDateString() : 'Recent'}
                    </span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-12 frosted-glass rounded-[2rem] border-dashed border-white/10">
                 <AlertCircle className="w-10 h-10 text-white/5 mx-auto mb-3" />
                 <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">No withdrawal requests found</p>
              </div>
            )}
          </div>
        </div>

        {/* Policy Section */}
        <div className="p-6 bg-secondary/10 rounded-3xl space-y-3 border border-white/5">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Royal Withdrawal Policy</span>
          </div>
          <ul className="space-y-1.5">
            {[
              "Minimum withdrawal amount is ₹500.",
              "Processing takes 1-2 hours for all methods.",
              "Ensure UPI ID or Bank details are 100% correct.",
              "Withdrawals are monitored for platform integrity."
            ].map((txt, i) => (
              <li key={i} className="text-[9px] text-muted-foreground font-bold uppercase flex items-center gap-2 leading-relaxed">
                <div className="w-1.5 h-1.5 bg-primary rounded-full shrink-0" /> {txt}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
