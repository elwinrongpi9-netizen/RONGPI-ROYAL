
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/lib/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { Smartphone, QrCode, CreditCard, ChevronRight, CheckCircle2, ShieldCheck, Loader2, ArrowLeft, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DepositPage() {
  const { addFunds } = useWallet();
  const { toast } = useToast();
  const [amount, setAmount] = useState('500');
  const [method, setMethod] = useState<'upi' | 'card' | 'qr'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showQRDisplay, setShowQRDisplay] = useState(false);

  const qrImage = PlaceHolderImages.find(img => img.id === 'phonepe-qr');

  const validateAmount = (num: number) => {
    if (isNaN(num) || num < 1) {
      toast({ title: "Minimum ₹1 required", variant: "destructive" });
      return false;
    }
    if (num > 10000) {
      toast({ title: "Maximum ₹10,000 allowed", variant: "destructive" });
      return false;
    }
    return true;
  };

  const openUPIIntent = () => {
    const numAmt = parseFloat(amount);
    if (!validateAmount(numAmt)) return;

    // BUSINESS UPI ID: Q297152786@ybl
    const upiId = "Q297152786@ybl";
    const name = "Rongpi Chinese wok";
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${numAmt}&cu=INR`;
    window.location.href = upiUrl;
  };

  const finalizePayment = async () => {
    const numAmt = parseFloat(amount);
    setIsProcessing(true);
    setShowQRDisplay(false);

    // Simulated verification with PhonePe Business Server
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 1:1 Conversion Logic (₹1 = 1 Coin)
    addFunds(numAmt, 'deposit');
    
    setIsProcessing(false);
    setShowSuccess(true);
    
    toast({
      title: "Royal Deposit Successful",
      description: `₹${numAmt} successfully converted to ${numAmt} Coins.`,
    });

    setTimeout(() => {
      window.location.href = "/";
    }, 2500);
  };

  const handleInitialProceed = async () => {
    const numAmt = parseFloat(amount);
    if (!validateAmount(numAmt)) return;

    if (method === 'qr') {
      setShowQRDisplay(true);
    } else if (method === 'upi') {
      openUPIIntent();
      // Wait for user to complete app transition before showing verification
      setIsProcessing(true);
      await new Promise(resolve => setTimeout(resolve, 4000));
      finalizePayment();
    } else {
      setIsProcessing(true);
      await new Promise(resolve => setTimeout(resolve, 3000));
      finalizePayment();
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-center">
        <motion.div 
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          className="w-28 h-28 bg-primary rounded-full flex items-center justify-center gold-glow mb-8"
        >
          <CheckCircle2 className="w-16 h-16 text-background" />
        </motion.div>
        <h2 className="text-4xl font-headline font-black text-white uppercase tracking-tight">Deposit Success</h2>
        <div className="flex items-center justify-center gap-3 mt-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/5">
          <Coins className="text-primary w-6 h-6 animate-pulse" />
          <p className="text-xl font-black text-white">{amount} ROYAL COINS ADDED</p>
        </div>
        <p className="text-[10px] text-primary font-black uppercase tracking-[0.4em] mt-12 animate-pulse">Synchronizing Royal Treasury...</p>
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
              className="fixed inset-0 z-[100] bg-background/98 backdrop-blur-xl flex flex-col items-center justify-center p-8"
            >
              <div className="relative mb-8">
                <Loader2 className="w-24 h-24 text-primary animate-spin" />
                <ShieldCheck className="absolute inset-0 m-auto w-10 h-10 text-primary" />
              </div>
              <h3 className="text-2xl font-headline font-black text-white uppercase tracking-widest text-center">Verifying Transaction</h3>
              <p className="text-muted-foreground text-[10px] mt-6 text-center max-w-xs leading-relaxed uppercase tracking-[0.3em] font-bold">
                Connecting to PhonePe Business Terminal... <br/> Do not refresh or exit.
              </p>
            </motion.div>
          )}

          {showQRDisplay && (
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed inset-0 z-[90] bg-background flex flex-col"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-black/60 backdrop-blur-md">
                <button onClick={() => setShowQRDisplay(false)} className="text-white flex items-center gap-2 font-black uppercase text-[10px] tracking-widest">
                  <ArrowLeft size={16} /> CANCEL
                </button>
                <span className="text-primary font-black uppercase text-[10px] tracking-[0.4em]">Royal Payment Terminal</span>
                <div className="w-16" />
              </div>

              <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center justify-center space-y-10">
                <div className="text-center space-y-2">
                  <h3 className="text-3xl font-black text-white tracking-tighter uppercase">SCAN & PAY NOW</h3>
                  <div className="flex items-center justify-center gap-2 text-primary">
                    <Coins size={16} />
                    <span className="text-xs font-black uppercase tracking-[0.2em]">Convert ₹{amount} to {amount} Coins</span>
                  </div>
                </div>

                <div className="relative w-80 h-96 bg-white rounded-[2.5rem] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)] gold-glow border-4 border-primary">
                  {qrImage && (
                    <Image 
                      src={qrImage.imageUrl} 
                      alt="Payment QR" 
                      fill 
                      className="object-contain p-6"
                    />
                  )}
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-primary text-background px-6 py-1 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap">
                    Business: Rongpi Chinese wok
                  </div>
                </div>

                <div className="w-full max-w-xs space-y-4">
                  <Button 
                    onClick={openUPIIntent}
                    className="w-full h-14 rounded-2xl bg-white/5 border border-primary/30 text-primary font-black uppercase tracking-widest text-xs hover:bg-primary/10 transition-all"
                  >
                    <Smartphone className="mr-2 w-5 h-5" /> OPEN UPI APP
                  </Button>
                  
                  <Button 
                    onClick={finalizePayment}
                    className="w-full h-20 rounded-[2rem] bg-primary text-background font-black text-xl border-b-8 border-primary-foreground/20 shadow-2xl hover:scale-[1.02] active:translate-y-1 transition-all"
                  >
                    I HAVE PAID ₹{amount}
                  </Button>
                </div>

                <p className="text-[9px] text-muted-foreground font-bold uppercase leading-relaxed tracking-[0.2em] text-center max-w-xs">
                  Funds will be added to your Royal Wallet after terminal confirmation.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center py-10">
          <h2 className="font-headline text-4xl font-black text-white tracking-tighter uppercase">Treasury Deposit</h2>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.5em] mt-3">Royal Conversion: ₹1 = 1 Coin</p>
        </div>
        
        <div className="frosted-glass rounded-[3rem] p-10 border-white/10 mb-8 shadow-2xl bg-black/40">
          <div className="flex justify-between items-center mb-6">
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Select Wager Amount</label>
            <span className="text-[9px] font-bold text-primary/60 uppercase tracking-widest">MIN ₹1 - MAX ₹10,000</span>
          </div>
          <div className="relative mb-10">
            <span className="absolute left-8 top-1/2 -translate-y-1/2 text-4xl font-black text-primary">₹</span>
            <Input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              className="pl-16 h-24 text-5xl font-black bg-black/60 rounded-[2rem] border-white/5 focus-visible:ring-primary shadow-inner tracking-tighter"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[10, 100, 500, 1000, 5000, 10000].map(amt => (
              <Button 
                key={amt} 
                variant="ghost"
                className={`rounded-2xl h-14 font-black text-sm border-2 transition-all ${amount === amt.toString() ? 'bg-primary text-background border-primary scale-105 gold-glow' : 'border-white/5 text-muted-foreground hover:border-primary/50'}`}
                onClick={() => setAmount(amt.toString())}
              >
                ₹{amt}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-4 mb-10">
          {[
            { id: 'upi', label: 'Other UPI Apps', icon: Smartphone, desc: 'G-Pay / Paytm / PhonePe Intent' },
            { id: 'qr', label: 'PhonePe QR Scan', icon: QrCode, desc: 'Scan to pay Rongpi Chinese wok' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id as any)}
              className={`w-full flex items-center justify-between p-6 rounded-[2.5rem] border-2 transition-all ${method === m.id ? 'bg-primary/10 border-primary shadow-xl scale-[1.02]' : 'frosted-glass border-white/5 hover:border-white/20'}`}
            >
              <div className="flex items-center gap-6">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${method === m.id ? 'bg-primary text-background shadow-lg' : 'bg-white/5 text-primary'}`}>
                  <m.icon size={32} />
                </div>
                <div className="text-left">
                  <p className={`font-black text-base uppercase tracking-tight ${method === m.id ? 'text-primary' : 'text-white'}`}>{m.label}</p>
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-[0.2em] mt-1">{m.desc}</p>
                </div>
              </div>
              {method === m.id ? <CheckCircle2 className="text-primary w-8 h-8" /> : <ChevronRight className="text-muted-foreground w-6 h-6" />}
            </button>
          ))}
        </div>

        <Button 
          onClick={handleInitialProceed}
          disabled={isProcessing}
          className="w-full h-24 rounded-[3rem] bg-primary text-background text-3xl font-black gold-glow hover:scale-[1.02] active:translate-y-1 transition-all border-b-8 border-primary-foreground/20 shadow-2xl uppercase tracking-widest"
        >
          {isProcessing ? "PROCESSING..." : method === 'upi' ? "DEPOSIT NOW" : "OPEN SCANNER"}
        </Button>
      </main>
    </div>
  );
}
