
"use client"

import React, { useState, useEffect } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Info, Trophy, Timer, SwatchBook } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function WingoPage() {
  const { mainBalance, deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedBet, setSelectedBet] = useState<'green' | 'red' | 'violet' | number | null>(null);
  const [betAmount, setBetAmount] = useState(10);
  const [isLocked, setIsLocked] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleDraw();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedBet, betAmount]);

  const handleDraw = () => {
    const results = ['red', 'green', 'violet', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const winningResult = results[Math.floor(Math.random() * results.length)];
    
    if (selectedBet !== null) {
      if (selectedBet === winningResult) {
        const winMultiplier = typeof selectedBet === 'number' ? 9 : (selectedBet === 'violet' ? 4.5 : 2);
        const winAmount = betAmount * winMultiplier;
        addFunds(winAmount, 'win', 'Wingo');
        toast({ title: "YOU WON!", description: `₹${winAmount} credited to wallet!` });
      } else {
        toast({ title: "Better luck next time!", variant: "destructive" });
      }
    }

    setHistory(h => [{ result: winningResult, period: Date.now() }, ...h].slice(0, 10));
    setSelectedBet(null);
    setIsLocked(false);
  };

  const placeBet = (bet: any) => {
    if (timeLeft < 5) return;
    if (deductFunds(betAmount, 'bet', 'Wingo')) {
      setSelectedBet(bet);
      setIsLocked(true);
      toast({ title: "Bet Placed Successfully" });
    } else {
      toast({ title: "Insufficient Funds", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-4 max-w-2xl mx-auto space-y-6">
        {/* Timer Display */}
        <div className="relative frosted-glass rounded-3xl p-8 border-primary/20 text-center overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          <h3 className="text-primary font-bold tracking-widest flex items-center justify-center gap-2 mb-4">
            <Timer className="w-5 h-5" /> 30S WIN GO
          </h3>
          <div className="text-6xl font-headline font-black text-white flex items-center justify-center gap-2">
            00:<span className={timeLeft <= 5 ? 'text-destructive' : ''}>{timeLeft.toString().padStart(2, '0')}</span>
          </div>
          <div className="mt-4 flex gap-2 justify-center">
            {history.map((h, i) => (
              <div key={i} className={`w-3 h-3 rounded-full ${typeof h.result === 'string' ? `bg-${h.result}-500` : 'bg-primary'}`} />
            ))}
          </div>
          {timeLeft <= 5 && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-20">
              <span className="text-2xl font-bold text-primary animate-pulse uppercase">Bets Locked</span>
            </div>
          )}
        </div>

        {/* Color Betting */}
        <div className="grid grid-cols-3 gap-3">
          <BetButton color="bg-green-500" label="Green" onClick={() => placeBet('green')} active={selectedBet === 'green'} />
          <BetButton color="bg-violet-500" label="Violet" onClick={() => placeBet('violet')} active={selectedBet === 'violet'} />
          <BetButton color="bg-red-500" label="Red" onClick={() => placeBet('red')} active={selectedBet === 'red'} />
        </div>

        {/* Number Betting */}
        <div className="frosted-glass p-6 rounded-3xl border-white/5">
          <h4 className="text-xs font-bold text-muted-foreground uppercase mb-4">Select Number (9x Pay)</h4>
          <div className="grid grid-cols-5 gap-3">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                onClick={() => placeBet(num)}
                disabled={isLocked || timeLeft <= 5}
                className={`h-12 rounded-xl font-black text-xl border transition-all ${selectedBet === num ? 'bg-primary text-background border-primary shadow-lg shadow-primary/20' : 'frosted-glass border-white/10 text-white hover:border-primary/50'}`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* History / Records */}
        <div className="frosted-glass rounded-3xl overflow-hidden border-white/5">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="font-bold text-sm uppercase flex items-center gap-2">
              <History className="w-4 h-4 text-primary" /> Game Records
            </h3>
            <Badge variant="secondary">Win History</Badge>
          </div>
          <div className="p-4 space-y-3">
            {history.map((h, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{h.period}</span>
                <div className="flex items-center gap-4">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${typeof h.result === 'string' ? `bg-${h.result}-500 text-white` : 'bg-primary text-background'}`}>
                    {typeof h.result === 'number' ? h.result : h.result[0].toUpperCase()}
                  </span>
                  <span className="text-xs font-bold text-primary">₹{(betAmount * 2).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer Controls for Bet Amount */}
      <div className="fixed bottom-0 left-0 right-0 h-24 frosted-glass border-t border-white/10 p-4 flex items-center justify-between gap-4 z-50">
        <div className="flex-1">
          <label className="text-[10px] font-bold text-muted-foreground uppercase mb-1 block">Bet Multiplier</label>
          <div className="flex items-center gap-2">
            {[1, 5, 10, 50, 100].map(m => (
              <Button 
                key={m} 
                variant="outline" 
                size="sm" 
                className={`h-8 rounded-lg font-bold ${betAmount === m * 10 ? 'border-primary text-primary' : 'border-white/5 text-muted-foreground'}`}
                onClick={() => setBetAmount(m * 10)}
              >
                {m}x
              </Button>
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Total Bet</p>
          <p className="text-2xl font-black text-primary">₹{betAmount}</p>
        </div>
      </div>
    </div>
  );
}

function BetButton({ color, label, onClick, active }: any) {
  return (
    <button
      onClick={onClick}
      className={`h-16 rounded-2xl font-bold uppercase text-white shadow-lg transition-all active:scale-95 ${color} ${active ? 'ring-4 ring-white/50 scale-105' : 'opacity-80 hover:opacity-100'}`}
    >
      {label}
    </button>
  );
}
