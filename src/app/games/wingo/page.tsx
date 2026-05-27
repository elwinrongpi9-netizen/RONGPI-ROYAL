
"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Timer, Hash, Trophy, Info, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from '@/lib/utils';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy, limit, setDoc, doc, serverTimestamp } from 'firebase/firestore';

type WingoDuration = 30 | 60 | 180 | 300;

const getColorsForNumber = (num: number): string[] => {
  if (num === 0) return ['red', 'violet'];
  if (num === 5) return ['green', 'violet'];
  if (num % 2 === 0) return ['red'];
  return ['green'];
};

export default function WingoPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play } = useAudio();
  const db = useFirestore();
  
  const [duration, setDuration] = useState<WingoDuration>(30);
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedBet, setSelectedBet] = useState<'green' | 'red' | 'violet' | 'big' | 'small' | number | null>(null);
  const [betAmount, setBetAmount] = useState(10);
  const [isLocked, setIsLocked] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setCurrentDate(new Date());
  }, []);

  // Firestore History
  const roundsQuery = useMemo(() => {
    return query(
      collection(db, 'game_rounds'),
      where('duration', '==', duration),
      orderBy('timestamp', 'desc'),
      limit(20)
    );
  }, [db, duration]);

  const { data: firestoreHistory, loading: historyLoading } = useCollection(roundsQuery);

  const periodInfo = useMemo(() => {
    if (!currentDate) return null;
    const now = currentDate;
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    
    const durationCode = duration === 30 ? '3' : duration === 60 ? '1' : duration === 180 ? '2' : '5';
    const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
    const roundIndex = Math.floor(totalSecondsInDay / duration) + 1;
    const paddedIndex = String(roundIndex).padStart(4, '0');
    
    return {
      id: `${year}${month}${day}${durationCode}${paddedIndex}`,
      roundIndex,
      modeName: duration === 30 ? '30 SECONDS' : duration === 60 ? '1 MINUTE' : duration === 180 ? '3 MINUTES' : '5 MINUTES'
    };
  }, [currentDate, duration]);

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

  useEffect(() => {
    // Play ting sound during the last 5 seconds
    if (timeLeft <= 5 && timeLeft > 0) {
      play('tick');
    }

    // If it's the start of a new round, and we haven't processed the draw yet
    if (timeLeft === duration && periodInfo) {
      handleDraw();
    }
  }, [timeLeft, duration]);

  const handleDraw = async () => {
    const winningNumber = Math.floor(Math.random() * 10);
    const winningColors = getColorsForNumber(winningNumber);
    const isBig = winningNumber >= 5;
    
    // Save to Firestore so everyone sees the same result
    const roundId = periodInfo?.id || Date.now().toString();
    const roundDocRef = doc(db, 'game_rounds', roundId);
    
    setDoc(roundDocRef, {
      periodId: roundId,
      number: winningNumber,
      colors: winningColors,
      isBig,
      duration: duration,
      timestamp: serverTimestamp()
    }).catch(err => console.error("Error saving round:", err));

    // Handle user's personal bet result
    if (selectedBet !== null) {
      let isWin = false;
      let winMultiplier = 1;

      if (typeof selectedBet === 'number') {
        if (selectedBet === winningNumber) {
          isWin = true;
          winMultiplier = 9;
        }
      } else if (selectedBet === 'big' || selectedBet === 'small') {
        if ((selectedBet === 'big' && isBig) || (selectedBet === 'small' && !isBig)) {
          isWin = true;
          winMultiplier = 1.9;
        }
      } else {
        if (winningColors.includes(selectedBet)) {
          isWin = true;
          if (winningNumber === 0 || winningNumber === 5) {
             winMultiplier = 1.59;
          } else {
             winMultiplier = 2;
          }
        }
      }

      if (isWin) {
        const winAmount = betAmount * winMultiplier;
        addFunds(winAmount, 'win', `Wingo ${duration}s`);
        play('win');
        toast({ title: "VICTORY!", description: `₹${winAmount.toFixed(2)} added to wallet!` });
      } else {
        play('loss');
        toast({ title: "Better luck next time", variant: "destructive" });
      }
    }

    setSelectedBet(null);
    setIsLocked(false);
  };

  const placeBet = (bet: any) => {
    if (timeLeft < 5) {
      toast({ title: "Betting Suspended", description: "Wait for next round", variant: "destructive" });
      return;
    }
    if (deductFunds(betAmount, 'bet', `Wingo ${duration}s`)) {
      setSelectedBet(bet);
      setIsLocked(true);
      play('bet');
      toast({ title: "Bet Confirmed", description: `Room: ${periodInfo?.modeName || 'Wingo'}` });
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isClient) return null;

  return (
    <div className="min-h-screen bg-background pb-32">
      <WalletHeader />
      
      <main className="p-4 max-w-2xl mx-auto space-y-6">
        <div className="frosted-glass p-2 rounded-2xl border-white/5 bg-black/20">
          <Tabs value={duration.toString()} onValueChange={(v) => setDuration(parseInt(v) as WingoDuration)} className="w-full">
            <TabsList className="grid grid-cols-4 h-12 bg-transparent gap-2">
              {[
                { label: '30S', value: 30 },
                { label: '1M', value: 60 },
                { label: '3M', value: 180 },
                { label: '5M', value: 300 }
              ].map(mode => (
                <TabsTrigger 
                  key={mode.value} 
                  value={mode.value.toString()}
                  className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-background font-black text-[11px] uppercase transition-all"
                >
                  {mode.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="relative frosted-glass rounded-[2.5rem] p-8 border-primary/20 text-center overflow-hidden shadow-2xl bg-gradient-to-b from-primary/5 to-transparent">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div className="text-left">
              <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px] mb-2">
                <Zap className="w-3 h-3" /> WINGO {periodInfo?.modeName || 'LOADING...'}
              </div>
              <div className="flex items-center gap-2">
                <Hash className="w-5 h-5 text-muted-foreground" />
                <div className="text-3xl font-black tracking-tighter text-white">
                  {periodInfo ? periodInfo.id : "----------"}
                </div>
              </div>
            </div>

            <div className="text-right flex flex-col items-center sm:items-end">
              <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px] mb-2">
                <Timer className="w-3 h-3" /> COUNTDOWN
              </div>
              <div className={`text-5xl font-black tabular-nums transition-colors ${timeLeft <= 5 ? 'text-destructive animate-pulse' : 'text-white'}`}>
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-center mb-4">
            {firestoreHistory?.slice(0, 5).map((h, i) => (
              <motion.div 
                initial={{ scale: 0, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                transition={{ delay: i * 0.1 }}
                key={h.periodId} 
                className={cn(
                  "w-6 h-6 rounded-full border border-white/10 shadow-lg flex items-center justify-center text-[10px] font-black text-white",
                  h.colors.length > 1 
                    ? `bg-gradient-to-br ${h.colors[0] === 'red' ? 'from-red-500' : 'from-green-500'} to-violet-500`
                    : h.colors[0] === 'red' ? 'bg-red-500' : 'bg-green-500'
                )}
              >
                {h.number}
              </motion.div>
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
                <div className="text-4xl font-black text-primary uppercase tracking-[0.3em] animate-bounce">LOCKING...</div>
                <p className="text-muted-foreground text-[10px] font-bold uppercase mt-2 tracking-widest">NO MORE BETS FOR THIS PERIOD</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <BetButton color="bg-green-500" label="GREEN" onClick={() => placeBet('green')} active={selectedBet === 'green'} disabled={isLocked || timeLeft <= 5} />
          <BetButton color="bg-violet-500" label="VIOLET" onClick={() => placeBet('violet')} active={selectedBet === 'violet'} disabled={isLocked || timeLeft <= 5} />
          <BetButton color="bg-red-500" label="RED" onClick={() => placeBet('red')} active={selectedBet === 'red'} disabled={isLocked || timeLeft <= 5} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <BetButton color="bg-blue-600" label="BIG" payout="1.9X" onClick={() => placeBet('big')} active={selectedBet === 'big'} disabled={isLocked || timeLeft <= 5} />
          <BetButton color="bg-orange-500" label="SMALL" payout="1.9X" onClick={() => placeBet('small')} active={selectedBet === 'small'} disabled={isLocked || timeLeft <= 5} />
        </div>

        <div className="frosted-glass p-8 rounded-[2rem] border-white/5 shadow-xl bg-black/20">
          <div className="flex items-center justify-between mb-6">
             <h4 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
               <Trophy className="w-4 h-4" /> SELECT NUMBER
             </h4>
             <Badge className="bg-primary/20 text-primary border-primary/20 text-[10px]">PAYOUT 9X</Badge>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => {
              const colors = getColorsForNumber(num);
              const isMulti = colors.length > 1;
              return (
                <button
                  key={num}
                  onClick={() => placeBet(num)}
                  disabled={isLocked || timeLeft <= 5}
                  className={cn(
                    "h-14 rounded-2xl font-black text-xl border transition-all active:scale-95 flex items-center justify-center",
                    selectedBet === num 
                      ? 'bg-primary text-background border-primary shadow-[0_0_15px_rgba(225,185,55,0.4)]' 
                      : 'bg-white/5 border-white/10 text-white hover:border-primary/50',
                    !selectedBet && !isLocked && "hover:scale-105"
                  )}
                >
                  <span className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    selectedBet !== num && (isMulti 
                      ? `bg-gradient-to-br ${colors[0] === 'red' ? 'from-red-500' : 'from-green-500'} to-violet-500`
                      : colors[0] === 'red' ? 'text-red-500' : 'text-green-500')
                  )}>
                    {num}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="frosted-glass rounded-[2rem] overflow-hidden border-white/5 shadow-2xl">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
            <h3 className="font-black text-xs uppercase flex items-center gap-2 tracking-widest text-primary">
              <History className="w-4 h-4" /> ROOM HISTORY
            </h3>
            <span className="text-[10px] font-bold text-muted-foreground uppercase">{periodInfo?.modeName || 'Wingo'}</span>
          </div>
          <div className="divide-y divide-white/5">
            {historyLoading ? (
              <div className="p-12 text-center text-muted-foreground animate-pulse uppercase text-xs font-black tracking-widest">
                Fetching Royal Records...
              </div>
            ) : firestoreHistory && firestoreHistory.length > 0 ? firestoreHistory.map((h) => (
              <div key={h.periodId} className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors">
                <div className="flex flex-col">
                   <span className="text-xs font-black text-white">{h.periodId}</span>
                   <span className="text-[10px] text-muted-foreground uppercase">
                     {h.timestamp?.toDate ? h.timestamp.toDate().toLocaleTimeString() : '---'}
                   </span>
                </div>
                <div className="flex items-center gap-6">
                  <Badge variant="outline" className={cn(
                    "text-[8px] font-bold border-white/10",
                    h.isBig ? "text-blue-400" : "text-orange-400"
                  )}>
                    {h.isBig ? 'BIG' : 'SMALL'}
                  </Badge>
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shadow-lg",
                    h.colors.length > 1 
                      ? `bg-gradient-to-br ${h.colors[0] === 'red' ? 'from-red-500' : 'from-green-500'} to-violet-500 text-white`
                      : h.colors[0] === 'red' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                  )}>
                    {h.number}
                  </div>
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-4">
                <Info className="w-12 h-12 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">Waiting for first draw in {periodInfo?.modeName || 'Wingo'}...</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 h-32 frosted-glass border-t border-white/10 p-4 px-6 flex flex-col justify-center z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
        <div className="max-w-2xl mx-auto w-full flex items-center justify-between gap-6">
          <div className="flex-1 space-y-3">
            <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] block">SELECT MULTIPLIER</label>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[1, 5, 10, 50, 100, 500].map(m => (
                <Button 
                  key={m} 
                  variant="outline" 
                  size="sm" 
                  className={`h-10 px-6 rounded-xl font-black text-xs transition-all ${betAmount === m * 10 ? 'bg-primary text-background border-primary gold-glow scale-105' : 'border-white/10 bg-white/5 text-muted-foreground hover:text-white'}`}
                  onClick={() => setBetAmount(m * 10)}
                >
                  {m}X
                </Button>
              ))}
            </div>
          </div>
          <div className="text-right min-w-[140px] border-l border-white/10 pl-6">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">TOTAL WAGER</p>
            <p className="text-4xl font-black text-primary drop-shadow-[0_0_15px_rgba(225,185,55,0.4)] tracking-tighter">₹{betAmount}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function BetButton({ color, label, payout = "2X", onClick, active, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`h-24 rounded-3xl font-black text-sm uppercase text-white shadow-2xl transition-all active:scale-95 flex flex-col items-center justify-center gap-1 ${color} ${active ? 'ring-4 ring-white/50 scale-105 gold-glow' : 'opacity-90 hover:opacity-100'} ${disabled ? 'grayscale opacity-40 cursor-not-allowed' : ''}`}
    >
      <span className="tracking-widest">{label}</span>
      <span className="text-[9px] font-bold opacity-70">PAYOUT {payout}</span>
    </button>
  );
}
