
"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Timer, Hash, Trophy, Info, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type WingoDuration = 30 | 60 | 180 | 300;

export default function WingoPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play } = useAudio();
  
  const [duration, setDuration] = useState<WingoDuration>(30);
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedBet, setSelectedBet] = useState<'green' | 'red' | 'violet' | number | null>(null);
  const [betAmount, setBetAmount] = useState(10);
  const [isLocked, setIsLocked] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Period Number Logic: YYYYMMDD + Round Index based on duration
  const periodInfo = useMemo(() => {
    const now = currentDate;
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    
    const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
    const roundIndex = Math.floor(totalSecondsInDay / duration) + 1;
    const paddedIndex = String(roundIndex).padStart(4, '0');
    
    return {
      id: `${year}${month}${day}${paddedIndex}`,
      roundIndex
    };
  }, [currentDate, duration]);

  useEffect(() => {
    // Clear bet when switching modes to avoid confusion
    setSelectedBet(null);
    setIsLocked(false);
  }, [duration]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentDate(now);
      
      const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
      const currentRoundSeconds = totalSecondsInDay % duration;
      const remaining = duration - currentRoundSeconds;
      
      setTimeLeft(remaining);
    }, 1000);

    return () => clearInterval(timer);
  }, [duration]);

  // Use a second effect to handle the actual "Draw" event when period ID changes
  useEffect(() => {
    if (history.length > 0 && history[0].period === periodInfo.id) return;
    
    // Period changed! Perform draw for the PREVIOUS period if user had a bet
    handleDraw();
  }, [periodInfo.id]);

  const handleDraw = () => {
    const results = ['red', 'green', 'violet', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const winningResult = results[Math.floor(Math.random() * results.length)];
    
    if (selectedBet !== null) {
      const isColorWin = (selectedBet === 'green' && (winningResult === 'green' || winningResult === 5)) ||
                         (selectedBet === 'red' && (winningResult === 'red' || winningResult === 0)) ||
                         (selectedBet === 'violet' && (winningResult === 'violet' || winningResult === 0 || winningResult === 5));
      
      const isNumberWin = selectedBet === winningResult;

      if (isColorWin || isNumberWin) {
        const winMultiplier = typeof selectedBet === 'number' ? 9 : (selectedBet === 'violet' ? 4.5 : 2);
        const winAmount = betAmount * winMultiplier;
        addFunds(winAmount, 'win', 'Wingo');
        play('win');
        toast({ title: "VICTORY!", description: `₹${winAmount.toFixed(2)} added to wallet!` });
      } else {
        play('loss');
        toast({ title: "Better luck next time", variant: "destructive" });
      }
    }

    setHistory(h => [{ result: winningResult, period: periodInfo.id, time: new Date().toLocaleTimeString() }, ...h].slice(0, 10));
    setSelectedBet(null);
    setIsLocked(false);
  };

  const placeBet = (bet: any) => {
    if (timeLeft < 5) {
      toast({ title: "Betting Suspended", description: "Wait for next round", variant: "destructive" });
      return;
    }
    if (deductFunds(betAmount, 'bet', 'Wingo')) {
      setSelectedBet(bet);
      setIsLocked(true);
      play('bet');
      toast({ title: "Bet Confirmed", description: `Period: ${periodInfo.id}` });
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <WalletHeader />
      
      <main className="p-4 max-w-2xl mx-auto space-y-6">
        {/* Mode Selector */}
        <div className="flex justify-center">
          <Tabs value={duration.toString()} onValueChange={(v) => setDuration(parseInt(v) as WingoDuration)} className="w-full">
            <TabsList className="grid grid-cols-4 h-12 bg-white/5 border border-white/10 rounded-2xl p-1">
              {[
                { label: '30s', value: 30 },
                { label: '1m', value: 60 },
                { label: '3m', value: 180 },
                { label: '5m', value: 300 }
              ].map(mode => (
                <TabsTrigger 
                  key={mode.value} 
                  value={mode.value.toString()}
                  className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-background font-black text-[10px] uppercase"
                >
                  {mode.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Period & Timer Display */}
        <div className="relative frosted-glass rounded-[2.5rem] p-8 border-primary/20 text-center overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div className="text-left">
              <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs mb-1">
                <Hash className="w-4 h-4" /> Period ({duration === 30 ? '30s' : duration === 60 ? '1m' : duration === 180 ? '3m' : '5m'})
              </div>
              <div className="text-2xl font-black tracking-tighter text-white">
                {periodInfo.id}
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs mb-1 justify-end">
                <Timer className="w-4 h-4" /> Time Left
              </div>
              <div className="text-4xl font-black tabular-nums text-white">
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-center mb-4">
            {history.map((h, i) => (
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                key={i} 
                className={`w-4 h-4 rounded-full shadow-lg ${typeof h.result === 'string' ? (h.result === 'green' ? 'bg-green-500' : h.result === 'red' ? 'bg-red-500' : 'bg-violet-500') : 'bg-primary'}`} 
              />
            ))}
          </div>

          <AnimatePresence>
            {timeLeft <= 5 && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/90 backdrop-blur-md flex flex-col items-center justify-center z-20"
              >
                <div className="text-4xl font-black text-primary uppercase tracking-[0.2em] animate-bounce">LOCKING...</div>
                <p className="text-muted-foreground text-xs font-bold uppercase mt-2">No more bets for {periodInfo.id}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Color Betting */}
        <div className="grid grid-cols-3 gap-4">
          <BetButton color="bg-green-500" label="GREEN" onClick={() => placeBet('green')} active={selectedBet === 'green'} disabled={isLocked || timeLeft <= 5} />
          <BetButton color="bg-violet-500" label="VIOLET" onClick={() => placeBet('violet')} active={selectedBet === 'violet'} disabled={isLocked || timeLeft <= 5} />
          <BetButton color="bg-red-500" label="RED" onClick={() => placeBet('red')} active={selectedBet === 'red'} disabled={isLocked || timeLeft <= 5} />
        </div>

        {/* Number Betting */}
        <div className="frosted-glass p-8 rounded-[2rem] border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
             <h4 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
               <Trophy className="w-4 h-4" /> Lucky Numbers
             </h4>
             <span className="text-[10px] font-bold text-muted-foreground uppercase">Payout: 9.0x</span>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                onClick={() => placeBet(num)}
                disabled={isLocked || timeLeft <= 5}
                className={`h-14 rounded-2xl font-black text-xl border transition-all active:scale-95 ${selectedBet === num ? 'bg-primary text-background border-primary shadow-[0_0_15px_rgba(225,185,55,0.4)]' : 'bg-white/5 border-white/10 text-white hover:border-primary/50'}`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Betting Records */}
        <div className="frosted-glass rounded-[2rem] overflow-hidden border-white/5 shadow-2xl">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
            <h3 className="font-black text-xs uppercase flex items-center gap-2 tracking-widest text-primary">
              <History className="w-4 h-4" /> History
            </h3>
            <Badge variant="outline" className="border-primary/20 text-primary uppercase text-[10px] px-3">Latest 10 Rounds</Badge>
          </div>
          <div className="divide-y divide-white/5">
            {history.length > 0 ? history.map((h, i) => (
              <div key={i} className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors">
                <div className="flex flex-col">
                   <span className="text-xs font-black text-white">{h.period}</span>
                   <span className="text-[10px] text-muted-foreground uppercase">{h.time}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shadow-lg ${typeof h.result === 'string' ? (h.result === 'green' ? 'bg-green-500' : h.result === 'red' ? 'bg-red-500' : 'bg-violet-500') : 'bg-primary text-background'}`}>
                    {typeof h.result === 'number' ? h.result : h.result[0].toUpperCase()}
                  </div>
                  <div className="text-right">
                     <div className="text-xs font-black text-primary">₹{(betAmount * 1.96).toFixed(2)}</div>
                     <div className="text-[8px] text-muted-foreground uppercase font-bold">Payout</div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-4">
                <Info className="w-12 h-12 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">Waiting for next period draw...</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Amount Selector Footer */}
      <div className="fixed bottom-0 left-0 right-0 h-28 frosted-glass border-t border-white/10 p-4 px-6 flex items-center justify-between gap-6 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        <div className="flex-1 space-y-3">
          <label className="text-[10px] font-black text-primary uppercase tracking-widest block">Wager Multiple</label>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {[1, 5, 10, 50, 100, 500].map(m => (
              <Button 
                key={m} 
                variant="outline" 
                size="sm" 
                className={`h-10 px-4 rounded-xl font-black text-xs transition-all ${betAmount === m * 10 ? 'bg-primary text-background border-primary gold-glow' : 'border-white/10 bg-white/5 text-muted-foreground hover:text-white'}`}
                onClick={() => setBetAmount(m * 10)}
              >
                {m}x
              </Button>
            ))}
          </div>
        </div>
        <div className="text-right min-w-[120px]">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Total Bet</p>
          <p className="text-3xl font-black text-primary drop-shadow-[0_0_10px_rgba(225,185,55,0.3)]">₹{betAmount}</p>
        </div>
      </div>
    </div>
  );
}

function BetButton({ color, label, onClick, active, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`h-20 rounded-3xl font-black text-sm uppercase text-white shadow-2xl transition-all active:scale-95 flex flex-col items-center justify-center gap-1 ${color} ${active ? 'ring-4 ring-white/50 scale-105 gold-glow' : 'opacity-80 hover:opacity-100'} ${disabled ? 'grayscale opacity-30 cursor-not-allowed' : ''}`}
    >
      {label}
      <span className="text-[8px] font-bold opacity-60">2.0x</span>
    </button>
  );
}
