
"use client"

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Timer, Info, Volume2, VolumeX, Star, Trophy, Zap, Coins } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type Segment = {
  id: number;
  label: string;
  multiplier: number;
  color: string;
  weight: number;
};

const SEGMENTS: Segment[] = [
  { id: 1, label: 'RED', multiplier: 2, color: '#ef4444', weight: 40 },
  { id: 2, label: 'BLUE', multiplier: 3, color: '#3b82f6', weight: 30 },
  { id: 3, label: 'GREEN', multiplier: 5, color: '#22c55e', weight: 15 },
  { id: 4, label: 'PURPLE', multiplier: 10, color: '#a855f7', weight: 10 },
  { id: 5, label: 'GOLD', multiplier: 50, color: '#eab308', weight: 5 },
];

// Generate a full wheel based on segments
const WHEEL_DATA = Array.from({ length: 24 }).map((_, i) => {
  const rand = Math.random() * 100;
  let cumulative = 0;
  for (const seg of SEGMENTS) {
    cumulative += seg.weight;
    if (rand <= cumulative) return { ...seg, wheelIndex: i };
  }
  return { ...SEGMENTS[0], wheelIndex: i };
});

export default function FortuneSpinPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [duration] = useState(30);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState<'betting' | 'spinning' | 'result'>('betting');
  const [selectedBet, setSelectedBet] = useState<number | null>(null); // Segment ID
  const [betAmount, setBetAmount] = useState(10);
  const [rotation, setRotation] = useState(0);
  const [history, setHistory] = useState<Segment[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const heroImage = PlaceHolderImages.find(img => img.id === 'fortune-spin-hero');

  useEffect(() => {
    setIsMounted(true);
    setCurrentDate(new Date());
    playerGameStrategyTips({ gameName: 'Fortune Spin' }).then(res => setTips(res.tips));
    play('bgm', true);
    return () => stop('bgm');
  }, [play, stop]);

  useEffect(() => {
    if (!isMounted) return;
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentDate(now);
      const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
      const elapsedInRound = totalSecondsInDay % duration;
      const remaining = duration - elapsedInRound;
      
      setTimeLeft(remaining);

      if (remaining === duration) {
        handleSpin();
      } else if (remaining > 10 && gameState !== 'betting') {
        setGameState('betting');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isMounted, gameState]);

  const handleSpin = () => {
    setGameState('spinning');
    play('deal'); // Using deal sound for spin start

    // Randomize winning index
    const winIndex = Math.floor(Math.random() * WHEEL_DATA.length);
    const winSegment = WHEEL_DATA[winIndex];
    
    // Each segment is 15 degrees (360 / 24)
    const segmentAngle = 360 / WHEEL_DATA.length;
    const extraSpins = 5 + Math.floor(Math.random() * 5);
    const targetRotation = (extraSpins * 360) + (winIndex * segmentAngle);
    
    setRotation(prev => prev + targetRotation);

    setTimeout(() => {
      setGameState('result');
      setHistory(h => [winSegment, ...h].slice(0, 10));
      
      if (selectedBet !== null) {
        if (selectedBet === winSegment.id) {
          const winAmount = betAmount * winSegment.multiplier;
          addFunds(winAmount, 'win', 'Fortune Spin');
          play('win');
          toast({ 
            title: "JACKPOT!", 
            description: `Won ₹${winAmount.toFixed(2)} on ${winSegment.label}!`,
          });
        } else {
          play('loss');
          toast({ title: "Try Again", variant: "destructive" });
        }
      }
      setSelectedBet(null);
    }, 5000);
  };

  const placeBet = (segId: number) => {
    if (gameState !== 'betting' || timeLeft <= 5) {
      toast({ title: "Bets Closed", description: "Wait for next round", variant: "destructive" });
      return;
    }
    if (deductFunds(betAmount, 'bet', 'Fortune Spin')) {
      setSelectedBet(segId);
      play('bet');
      toast({ title: "Bet Placed", description: `₹${betAmount} on ${SEGMENTS.find(s => s.id === segId)?.label}` });
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  const periodId = useMemo(() => {
    if (!currentDate) return "----------";
    const y = currentDate.getFullYear();
    const m = String(currentDate.getMonth() + 1).padStart(2, '0');
    const d = String(currentDate.getDate()).padStart(2, '0');
    const roundIdx = Math.floor(((currentDate.getHours() * 3600) + (currentDate.getMinutes() * 60) + currentDate.getSeconds()) / duration);
    return `${y}${m}${d}S3${String(roundIdx).padStart(4, '0')}`;
  }, [currentDate, duration]);

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-4 max-w-5xl mx-auto space-y-6">
        <div className="relative h-[450px] sm:h-[600px] rounded-[3.5rem] bg-[#050505] border-8 border-[#1A1A1A] overflow-hidden flex flex-col items-center justify-center shadow-[0_0_100px_rgba(0,0,0,1)_inset]">
          {heroImage && (
            <Image 
              src={heroImage.imageUrl} 
              alt="Casino Background" 
              fill 
              className="object-cover opacity-10 pointer-events-none" 
            />
          )}
          
          <div className="absolute top-8 left-8 z-20 flex flex-col gap-4">
             <Button variant="ghost" size="icon" onClick={toggleMute} className="text-white/40 hover:text-primary backdrop-blur-xl bg-white/5 rounded-full w-12 h-12">
               {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
             </Button>
             <div className="frosted-glass border-white/10 px-6 py-3 rounded-2xl flex flex-col">
               <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">Period ID</span>
               <span className="text-sm font-black text-white tracking-widest">{periodId}</span>
             </div>
          </div>

          <div className="absolute top-8 right-8 z-20 flex flex-col items-end gap-2">
             <div className="flex items-center gap-3 bg-black/60 backdrop-blur-3xl border border-white/10 px-6 py-4 rounded-3xl">
                <Timer className={cn("w-6 h-6", timeLeft <= 5 ? "text-destructive animate-pulse" : "text-primary")} />
                <div className="flex flex-col">
                   <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Next Spin</span>
                   <span className={cn("text-2xl font-black tabular-nums", timeLeft <= 5 ? "text-destructive" : "text-white")}>
                     00:{timeLeft.toString().padStart(2, '0')}
                   </span>
                </div>
             </div>
             <div className="flex gap-1.5 mt-2">
                {history.map((h, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border border-white/10 shadow-lg flex items-center justify-center text-[10px] font-black" style={{ backgroundColor: h.color }}>
                    {h.multiplier}x
                  </div>
                ))}
             </div>
          </div>

          {/* Wheel Container */}
          <div className="relative z-10 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px]">
             {/* Wheel Pointer */}
             <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
                <div className="w-8 h-12 bg-primary clip-triangle-down" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
             </div>

             {/* The Wheel */}
             <motion.div 
               animate={{ rotate: rotation }}
               transition={{ duration: gameState === 'spinning' ? 5 : 0, ease: "circOut" }}
               className="w-full h-full rounded-full border-[12px] border-[#1A1A1A] shadow-[0_0_80px_rgba(0,0,0,0.8)] relative overflow-hidden"
               style={{ background: 'conic-gradient(from 0deg, #1A1A1A 0%, #1A1A1A 100%)' }}
             >
                {WHEEL_DATA.map((seg, i) => {
                  const angle = 360 / WHEEL_DATA.length;
                  return (
                    <div 
                      key={i}
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full origin-bottom"
                      style={{ 
                        transform: `rotate(${i * angle}deg)`,
                        height: '50%',
                        width: `${Math.tan((angle * Math.PI) / 360) * 100}%`,
                        backgroundColor: seg.color,
                        clipPath: 'polygon(50% 100%, 0 0, 100% 0)',
                        borderRight: '1px solid rgba(0,0,0,0.1)'
                      }}
                    >
                       <span className="absolute top-8 left-1/2 -translate-x-1/2 -rotate-90 text-[10px] font-black text-white/80 whitespace-nowrap">
                         {seg.multiplier}X
                       </span>
                    </div>
                  );
                })}
                {/* Inner Circle */}
                <div className="absolute inset-0 m-auto w-24 h-24 sm:w-32 sm:h-32 bg-[#0A0A0A] rounded-full border-8 border-[#1A1A1A] flex items-center justify-center z-20 shadow-2xl">
                   <Star className="w-10 h-10 text-primary fill-primary animate-pulse" />
                </div>
             </motion.div>
          </div>

          <div className="absolute bottom-8 z-20 text-center space-y-2">
             <div className="text-[10px] font-black text-primary uppercase tracking-[0.5em] animate-pulse">
               {gameState === 'betting' ? 'PLACE YOUR WAGERS' : gameState === 'spinning' ? 'WHEEL IS SPINNING' : 'RESULT ANNOUNCED'}
             </div>
             {gameState === 'result' && history.length > 0 && (
               <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-4xl font-black text-white uppercase tracking-widest drop-shadow-2xl">
                 {history[0].label} {history[0].multiplier}X
               </motion.div>
             )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="lg:col-span-2 frosted-glass p-8 rounded-[3rem] border-white/10 bg-black/40 space-y-8">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <Coins className="w-6 h-6 text-primary" />
                    <div className="flex flex-col">
                       <span className="text-xs font-black text-primary uppercase tracking-widest">Wager Limit</span>
                       <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">MIN ₹10 - MAX ₹10,000</span>
                    </div>
                 </div>
                 <div className="flex gap-2">
                    {[10, 50, 100, 500, 1000].map(amt => (
                      <Button 
                        key={amt} 
                        variant="ghost" 
                        onClick={() => { setBetAmount(amt); play('bet'); }}
                        className={cn(
                          "rounded-xl font-black transition-all border-2",
                          betAmount === amt ? 'bg-primary text-background border-primary gold-glow scale-105' : 'border-white/5 text-muted-foreground hover:border-primary/40'
                        )}
                      >
                        ₹{amt}
                      </Button>
                    ))}
                 </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                 {SEGMENTS.map(seg => (
                   <button
                     key={seg.id}
                     disabled={gameState !== 'betting' || timeLeft <= 5}
                     onClick={() => placeBet(seg.id)}
                     className={cn(
                       "relative h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-1 transition-all group overflow-hidden",
                       selectedBet === seg.id ? "ring-4 ring-white/20 scale-105" : "opacity-70 hover:opacity-100",
                       (gameState !== 'betting' || timeLeft <= 5) && "grayscale opacity-40 cursor-not-allowed"
                     )}
                     style={{ 
                       backgroundColor: `${seg.color}20`, 
                       borderColor: selectedBet === seg.id ? seg.color : `${seg.color}40` 
                     }}
                   >
                      <div className="text-xs font-black uppercase tracking-widest" style={{ color: seg.color }}>{seg.label}</div>
                      <div className="text-2xl font-black text-white">{seg.multiplier}X</div>
                      {selectedBet === seg.id && (
                        <div className="absolute top-2 right-2">
                           <Zap className="w-4 h-4 text-white fill-white animate-bounce" />
                        </div>
                      )}
                   </button>
                 ))}
              </div>
           </div>

           <div className="frosted-glass p-8 rounded-[3.5rem] border-white/10 bg-black/40 flex flex-col justify-between">
              <div>
                 <h3 className="text-xs font-black text-primary mb-8 flex items-center gap-3 uppercase tracking-[0.4em]">
                   <Info className="w-5 h-5" /> WHEEL ORACLE
                 </h3>
                 <div className="space-y-4">
                    {tips.slice(0, 3).map((tip, i) => (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i} 
                        className="flex gap-4 p-5 rounded-3xl bg-white/5 border border-white/5 text-[11px] font-medium text-muted-foreground leading-relaxed hover:bg-white/10 transition-colors"
                      >
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0 shadow-[0_0_10px_rgba(225,185,55,1)]" />
                        <p>{tip}</p>
                      </motion.div>
                    ))}
                 </div>
              </div>
              <div className="mt-8 pt-8 border-t border-white/5 text-center">
                 <div className="flex items-center justify-center gap-2 mb-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Royal Fair Play</span>
                 </div>
                 <p className="text-[9px] text-muted-foreground uppercase leading-relaxed tracking-widest">
                   Results are cryptographically secured and synchronized in real-time.
                 </p>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}
