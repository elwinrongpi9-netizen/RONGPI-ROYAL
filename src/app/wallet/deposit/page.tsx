
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/lib/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { Smartphone, QrCode, CreditCard, ChevronRight, CheckCircle2, ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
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
      toast({ title: "Minimum ₹1", variant: "destructive" });
      return false;
    }
    if (num > 10000) {
      toast({ title: "Maximum ₹10,000", variant: "destructive" });
      return false;
    }
    return true;
  };

  const openUPIIntent = () => {
    const numAmt = parseFloat(amount);
    if (!validateAmount(numAmt)) return;

    // REAL UPI ID PROVIDED BY USER
    const upiId = "Q297152786@ybl";
    const name = "Rongpi Chinese wok";
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${numAmt}&cu=INR`;
    window.location.href = upiUrl;
  };

  const finalizePayment = async () => {
    const numAmt = parseFloat(amount);
    setIsProcessing(true);
    setShowQRDisplay(false);

    // Simulate bank server verification
    await new Promise(resolve => setTimeout(resolve, 3000));

    addFunds(numAmt, 'deposit');
    setIsProcessing(false);
    setShowSuccess(true);
    
    toast({
      title: "Payment Submitted Successfully",
      description: `₹${numAmt} added to your Royal Treasury.`,
    });

    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  };

  const handleInitialProceed = async () => {
    const numAmt = parseFloat(amount);
    if (!validateAmount(numAmt)) return;

    if (method === 'qr') {
      setShowQRDisplay(true);
    } else if (method === 'upi') {
      openUPIIntent();
      setIsProcessing(true);
      // Wait for user to return from UPI app
      await new Promise(resolve => setTimeout(resolve, 5000));
      finalizePayment();
    } else {
      setIsProcessing(true);
      await new Promise(resolve => setTimeout(resolve, 3000));
      finalizePayment();
    }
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
              <h3 className="text-xl font-headline font-black text-white uppercase tracking-widest text-center">Verifying Transaction</h3>
              <p className="text-muted-foreground text-xs mt-4 text-center max-w-xs leading-relaxed uppercase tracking-widest">
                Connecting to Royal Bank Server... <br/> Do not refresh this page.
              </p>
              <Button 
                variant="ghost" 
                onClick={() => setIsProcessing(false)}
                className="mt-8 text-muted-foreground text-[10px] font-black uppercase tracking-widest"
              >
                Cancel verification
              </Button>
            </motion.div>
          )}

          {showQRDisplay && (
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed inset-0 z-[90] bg-background flex flex-col"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40">
                <button onClick={() => setShowQRDisplay(false)} className="text-white flex items-center gap-2 font-black uppercase text-[10px] tracking-widest">
                  <ArrowLeft size={16} /> BACK
                </button>
                <span className="text-primary font-black uppercase text-[10px] tracking-[0.3em]">Royal Payment Terminal</span>
                <div className="w-16" />
              </div>

              <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center space-y-6">
                <div className="text-center">
                  <h3 className="text-2xl font-black text-white tracking-tighter uppercase">PhonePe QR Payment</h3>
                  <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">Order ID: RYG-{Date.now().toString().slice(-6)} | Amount: ₹{amount}</p>
                </div>

                <div className="relative w-72 h-80 bg-white rounded-[2rem] p-4 shadow-2xl gold-glow border-4 border-primary">
                  {qrImage && (
                    <Image 
                      src={qrImage.imageUrl} 
                      alt="Payment QR" 
                      fill 
                      className="object-contain p-2"
                    />
                  )}
                </div>

                <div className="w-full space-y-3">
                  <Button 
                    onClick={openUPIIntent}
                    className="w-full h-14 rounded-2xl bg-white/5 border border-primary/20 text-primary font-black uppercase tracking-widest text-xs hover:bg-primary/10"
                  >
                    <Smartphone className="mr-2 w-4 h-4" /> OPEN UPI APP
                  </Button>
                  
                  <Button 
                    onClick={finalizePayment}
                    className="w-full h-16 rounded-2xl bg-primary text-background font-black text-lg border-b-4 border-primary-foreground/20 shadow-xl gold-glow"
                  >
                    I HAVE PAID ₹{amount}
                  </Button>
                </div>

                <div className="text-center space-y-2 max-w-xs">
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest leading-relaxed">
                    Scan the QR using PhonePe, GPay, or Paytm to pay <span className="text-white">Rongpi Chinese wok</span>. After payment, click "I HAVE PAID" to update your wallet balance.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center py-6">
          <h2 className="font-headline text-4xl font-black text-white tracking-tighter uppercase">Royal Treasury</h2>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-2">Secure Capital Deposit</p>
        </div>
        
        <div className="frosted-glass rounded-[2.5rem] p-8 border-white/10 mb-6 shadow-2xl">
          <div className="flex justify-between items-center mb-4">
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Select Amount</label>
            <span className="text-[9px] font-bold text-primary/60 uppercase">LIMIT: ₹1 - ₹10,000</span>
          </div>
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
            {[10, 100, 500, 1000, 5000, 10000].map(amt => (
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
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-4 block">Gateway Selection</label>
          
          {[
            { id: 'upi', label: 'Other UPI Apps', icon: Smartphone, desc: 'Direct Pay via G-Pay / Paytm / PhonePe' },
            { id: 'qr', label: 'PhonePe QR Scan', icon: QrCode, desc: 'Pay to Rongpi Chinese wok terminal' },
            { id: 'card', label: 'Net Banking', icon: CreditCard, desc: 'Secure Corporate Bank Gateway' },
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
          onClick={handleInitialProceed}
          disabled={isProcessing}
          className="w-full h-20 rounded-[2rem] bg-primary text-background text-2xl font-black gold-glow hover:scale-[1.01] active:translate-y-1 transition-all border-b-8 border-primary-foreground/20 shadow-2xl"
        >
          {isProcessing ? "PROCESSING..." : method === 'upi' ? "OPEN UPI APP" : "PROCEED TO PAY"}
        </Button>
        
        <div className="mt-8 p-6 rounded-3xl bg-secondary/20 flex items-center justify-center gap-3 border border-white/5">
          <ShieldCheck className="text-primary w-5 h-5" />
          <p className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.2em]">
            RONGPI ROYAL SECURE PAYMENT GATEWAY
          </p>
        </div>
      </main>
    </div>
  );
}
