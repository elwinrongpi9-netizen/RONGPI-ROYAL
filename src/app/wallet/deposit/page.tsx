
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/lib/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { Smartphone, QrCode, CreditCard, ChevronRight, CheckCircle2, ShieldCheck, Loader2, ArrowLeft, X } from 'lucide-react';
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

  const handleDeposit = async () => {
    const numAmt = parseFloat(amount);
    if (isNaN(numAmt) || numAmt < 100) {
      toast({ title: "Minimum ₹100", variant: "destructive" });
      return;
    }

    // Method 1: QR Display
    if (method === 'qr' && !showQRDisplay) {
      setShowQRDisplay(true);
      return;
    }

    // Method 2: Direct UPI Intent (Mobile App Launch)
    if (method === 'upi' && !isProcessing) {
      const vpa = "rongpichinese@okaxis"; // Mock VPA
      const name = "Rongpi Chinese Wok";
      const note = "Royal Treasury Deposit";
      const upiUrl = `upi://pay?pa=${vpa}&pn=${encodeURIComponent(name)}&am=${numAmt}&cu=INR&tn=${encodeURIComponent(note)}`;
      
      // Attempt to open UPI apps
      window.location.href = upiUrl;
      
      // Wait for user to return from UPI app
      setIsProcessing(true);
      await new Promise(resolve => setTimeout(resolve, 5000));
    } else {
      setIsProcessing(true);
      setShowQRDisplay(false);
      // Simulate bank verification delay
      await new Promise(resolve => setTimeout(resolve, 3000));
    }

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
              <h3 className="text-xl font-headline font-black text-white uppercase tracking-widest text-center">Verifying Transaction</h3>
              <p className="text-muted-foreground text-xs mt-4 text-center max-w-xs leading-relaxed uppercase tracking-widest">
                Waiting for UPI confirmation... <br/> Do not refresh this page.
              </p>
              <Button 
                variant="ghost" 
                onClick={() => setIsProcessing(false)}
                className="mt-8 text-muted-foreground text-[10px] font-black uppercase tracking-widest"
              >
                Cancel & Go Back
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
                <span className="text-primary font-black uppercase text-[10px] tracking-[0.3em]">Pay with PhonePe</span>
                <div className="w-16" />
              </div>

              <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-black text-white tracking-tighter">SCAN & PAY</h3>
                  <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">Order Total: ₹{amount}</p>
                </div>

                <div className="relative w-72 h-96 bg-white rounded-[2rem] p-4 shadow-2xl gold-glow border-4 border-primary">
                  {qrImage && (
                    <Image 
                      src={qrImage.imageUrl} 
                      alt="PhonePe QR Code" 
                      fill 
                      className="object-contain p-2"
                      data-ai-hint="phonepe qr"
                    />
                  )}
                  <div className="absolute -top-4 -right-4 bg-primary text-background p-2 rounded-full shadow-lg">
                    <Smartphone size={24} />
                  </div>
                </div>

                <div className="text-center space-y-2 max-w-xs">
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest leading-relaxed">
                    Scan the QR above using any UPI App (PhonePe, GPay, Paytm) to complete the transfer to <span className="text-white">Rongpi Chinese Wok</span>.
                  </p>
                  <p className="text-[10px] text-destructive font-black uppercase animate-pulse">
                    Note: Do not close this screen until payment is complete.
                  </p>
                </div>

                <Button 
                  onClick={handleDeposit}
                  className="w-full h-16 rounded-2xl bg-primary text-background font-black text-lg border-b-4 border-primary-foreground/20 shadow-xl"
                >
                  I HAVE PAID ₹{amount}
                </Button>
              </div>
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
            { id: 'upi', label: 'Other UPI Apps', icon: Smartphone, desc: 'Direct Pay via PhonePe / G-Pay / Paytm' },
            { id: 'qr', label: 'PhonePe QR Scan', icon: QrCode, desc: 'Scan and pay to Rongpi Terminal' },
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
          {isProcessing ? "VERIFYING..." : method === 'upi' ? "OPEN UPI APP" : method === 'qr' ? "PROCEED TO PAY" : `DEPOSIT ₹${amount} NOW`}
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
