
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/lib/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { Smartphone, QrCode, CreditCard, ChevronRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DepositPage() {
  const { addFunds } = useWallet();
  const { toast } = useToast();
  const [amount, setAmount] = useState('500');
  const [method, setMethod] = useState<'upi' | 'card' | 'qr'>('upi');

  const handleDeposit = () => {
    const numAmt = parseFloat(amount);
    if (isNaN(numAmt) || numAmt < 100) {
      toast({ title: "Minimum ₹100", variant: "destructive" });
      return;
    }

    // Mock deposit logic
    addFunds(numAmt, 'deposit');
    toast({
      title: "Deposit Successful",
      description: `₹${numAmt} has been added to your wallet.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <WalletHeader />
      
      <main className="p-4 max-w-lg mx-auto pb-20">
        <h2 className="font-headline text-3xl font-bold mb-6 text-center text-primary">ADD CASH</h2>
        
        <div className="frosted-glass rounded-3xl p-6 border-white/10 mb-6">
          <label className="text-xs font-bold text-muted-foreground uppercase mb-2 block">Enter Amount</label>
          <div className="relative mb-6">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-primary">₹</span>
            <Input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              className="pl-10 h-16 text-3xl font-bold bg-background/50 rounded-2xl border-white/5 focus-visible:ring-primary"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[200, 500, 1000, 2000, 5000, 10000].map(amt => (
              <Button 
                key={amt} 
                variant={amount === amt.toString() ? 'default' : 'outline'}
                className={`rounded-xl h-12 font-bold ${amount === amt.toString() ? 'bg-primary text-background' : 'border-white/5 text-muted-foreground'}`}
                onClick={() => setAmount(amt.toString())}
              >
                ₹{amt}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-3 mb-8">
          <label className="text-xs font-bold text-muted-foreground uppercase ml-2 block">Payment Methods</label>
          
          {[
            { id: 'upi', label: 'PhonePe / Google Pay / Paytm', icon: Smartphone, desc: 'Instant 1-click payment' },
            { id: 'qr', label: 'Scan QR Code', icon: QrCode, desc: 'Pay via any UPI app' },
            { id: 'card', label: 'Net Banking / Card', icon: CreditCard, desc: 'Secure payment gateway' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id as any)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${method === m.id ? 'bg-primary/10 border-primary' : 'frosted-glass border-white/5 hover:border-white/20'}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${method === m.id ? 'bg-primary text-background' : 'bg-secondary text-primary'}`}>
                  <m.icon size={24} />
                </div>
                <div className="text-left">
                  <p className={`font-bold text-sm ${method === m.id ? 'text-primary' : 'text-white'}`}>{m.label}</p>
                  <p className="text-[10px] text-muted-foreground uppercase">{m.desc}</p>
                </div>
              </div>
              {method === m.id ? <CheckCircle2 className="text-primary w-5 h-5" /> : <ChevronRight className="text-muted-foreground w-5 h-5" />}
            </button>
          ))}
        </div>

        <Button 
          onClick={handleDeposit}
          className="w-full h-16 rounded-2xl bg-primary text-background text-xl font-bold gold-glow hover:scale-[1.02] transition-transform"
        >
          PAY ₹{amount} NOW
        </Button>
        
        <div className="mt-8 p-4 rounded-2xl bg-secondary/30 text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
            100% SECURE SSL ENCRYPTED TRANSACTIONS
          </p>
        </div>
      </main>
    </div>
  );
}
