
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/lib/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { Smartphone, QrCode, CreditCard, ChevronRight, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DepositPage() {
  const { addFunds } = useWallet();
  const { toast } = useToast();
  const [amount, setAmount] = useState('500');
  const [method, setMethod] = useState<'upi' | 'card' | 'qr'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleDeposit = async () => {
    const numAmt = parseFloat(amount);
    if (isNaN(numAmt) || numAmt < 100) {
      toast({ title: "Minimum ₹100", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    
    // Simulate payment gateway delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    addFunds(numAmt, 'deposit');
    setIsProcessing(false);
    setShowSuccess(true);
    
    toast({
      title: "Deposit Successful",
      description: `₹${numAmt} added to your Royal Treasury.`,
    });

    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8">
        <motion.div 
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          className="w-24 h-24 bg-primary rounded-full flex items-center justify-center gold-glow mb-6"
        >
          <CheckCircle2 className="w-12 h-12 text-background" />
        </motion.div>
        <h2 className="text-3xl font-headline font-black text-white uppercase tracking-tight text-center">Payment Successful</h2>
        <p className="text-muted-foreground text-sm mt-2 text-center">₹{amount} has been secured in your account.</p>
        <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mt-8 animate-pulse">Redirecting to Lobby...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <WalletHeader />
      
      <main className="p-4 max-w-lg mx-auto pb-20 relative">
        <AnimatePresence>
          {isProcessing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-md flex flex-col items-center justify-center p-8"
            >
              <div className="relative mb-8">
                <Loader2 className="w-20 h-20 text-primary animate-spin" />
                <ShieldCheck className="absolute inset-0 m-auto w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-headline font-black text-white uppercase tracking-widest text-center">Securely Processing</h3>
              <p className="text-muted-foreground text-xs mt-4 text-center max-w-xs leading-relaxed uppercase tracking-widest">
                Connecting to Royal Bank Server... <br/> Do not close or refresh this page.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center py-6">
          <h2 className="font-headline text-4xl font-black text-white tracking-tighter uppercase">Royal Treasury</h2>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-2">Instant Cash Deposit</p>
        </div>
        
        <div className="frosted-glass rounded-[2.5rem] p-8 border-white/10 mb-6 shadow-2xl">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4 block">Deposit Amount</label>
          <div className="relative mb-8">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl font-black text-primary">₹</span>
            <Input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              className="pl-14 h-20 text-4xl font-black bg-black/40 rounded-3xl border-white/5 focus-visible:ring-primary shadow-inner"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[200, 500, 1000, 2000, 5000, 10000].map(amt => (
              <Button 
                key={amt} 
                variant="ghost"
                className={`rounded-2xl h-14 font-black text-sm border-2 transition-all ${amount === amt.toString() ? 'bg-primary text-background border-primary scale-105 gold-glow' : 'border-white/5 text-muted-foreground hover:border-primary/40'}`}
                onClick={() => setAmount(amt.toString())}
              >
                ₹{amt}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-4 block">Master Gateway Selection</label>
          
          {[
            { id: 'upi', label: 'PhonePe / G-Pay / Paytm', icon: Smartphone, desc: 'Instant 1-click Royal Transfer' },
            { id: 'qr', label: 'Dynamic QR Scan', icon: QrCode, desc: 'Fast Scan with any App' },
            { id: 'card', label: 'Net Banking / Cards', icon: CreditCard, desc: 'Corporate Secure Gateway' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id as any)}
              className={`w-full flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all ${method === m.id ? 'bg-primary/5 border-primary shadow-lg' : 'frosted-glass border-white/5 hover:border-white/20'}`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${method === m.id ? 'bg-primary text-background' : 'bg-white/5 text-primary'}`}>
                  <m.icon size={28} />
                </div>
                <div className="text-left">
                  <p className={`font-black text-sm uppercase tracking-tight ${method === m.id ? 'text-primary' : 'text-white'}`}>{m.label}</p>
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-1">{m.desc}</p>
                </div>
              </div>
              {method === m.id ? <CheckCircle2 className="text-primary w-6 h-6" /> : <ChevronRight className="text-muted-foreground w-6 h-6" />}
            </button>
          ))}
        </div>

        <Button 
          onClick={handleDeposit}
          disabled={isProcessing}
          className="w-full h-20 rounded-[2rem] bg-primary text-background text-2xl font-black gold-glow hover:scale-[1.01] active:translate-y-1 transition-all border-b-8 border-primary-foreground/20 shadow-2xl"
        >
          {isProcessing ? "SECURING..." : `DEPOSIT ₹${amount} NOW`}
        </Button>
        
        <div className="mt-8 p-6 rounded-3xl bg-secondary/20 flex items-center justify-center gap-3 border border-white/5">
          <ShieldCheck className="text-primary w-5 h-5" />
          <p className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.2em]">
            Military Grade SSL Encrypted Transaction
          </p>
        </div>
      </main>
    </div>
  );
}
