
"use client"

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, History, Info, Users, Settings2, Minus, Plus, Volume2, VolumeX, Hash, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AviatorDuration = 30 | 60 | 180 | 300;

export default function AviatorPage() {
  const { mainBalance, deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [duration, setDuration] = useState<AviatorDuration>(30);
  const [multiplier, setMultiplier] = useState(1.00);
  const [gameState, setGameState] = useState<'idle' | 'running' | 'crashed'>('idle');
  const [betAmount, setBetAmount] = useState(10);
  const [currentBet, setCurrentBet] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const crashPointRef = useRef<number>(0);

  // Client-side date initialization to avoid hydration errors
  useEffect(() => {
    setCurrentDate(new Date());
    const interval = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Period ID Generation logic synchronized with clock
  const periodInfo = useMemo(() => {
    if (!currentDate) return null;
    const now = currentDate;
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    
    // Duration code for uniqueness: 30s=3, 60s=1, 180s=2, 300s=5
    const durationCode = duration === 30 ? '3' : duration === 60 ? '1' : duration === 180 ? '2' : '5';
    const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
    const roundIndex = Math.floor(totalSecondsInDay / duration) + 1;
    const paddedIndex = String(roundIndex).padStart(4, '0');
    
    return {
      id: `${year}${month}${day}${durationCode}${paddedIndex}`,
      modeName: duration === 30 ? '30 SEC' : duration === 60 ? '1 MIN' : duration === 180 ? '3 MIN' : '5 MIN'
    };
  }, [currentDate, duration]);

  useEffect(() => {
    playerGameStrategyTips({ gameName: 'Aviator' }).then(res => setTips(res.tips));
    play('bgm', true);
    return () => {
      stop('bgm');
      stop('flight');
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [play, stop]);

  const smoothLoop = (time: number) => {
    if (!startTimeRef.current) startTimeRef.current = time;
    const elapsed = (time - startTimeRef.current) / 1000; 
    
    // Smooth exponential growth curve
    const currentMultiplier = 1.00 * Math.pow(1.15, elapsed);
    
    if (currentMultiplier >= crashPointRef.current) {
      setMultiplier(crashPointRef.current);
      setGameState('crashed');
      play('crash');
      stop('flight');
      setHistory(h => [crashPointRef.current, ...h].slice(0, 8));
      setCurrentBet(null);
    } else {
      setMultiplier(currentMultiplier);
      requestRef.current = requestAnimationFrame(smoothLoop);
    }
  };

  const startGame = () => {
    if (gameState === 'running') return;
    
    if (deductFunds(betAmount, 'bet', `Aviator ${duration}s`)) {
      setCurrentBet(betAmount);
      setGameState('running');
      setMultiplier(1.00);
      startTimeRef.current = 0;
      crashPointRef.current = 1.05 + (Math.random() * Math.random() * 10); 
      
      play('bet');
      play('flight', true); 
      
      requestRef.current = requestAnimationFrame(smoothLoop);
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  const cashOut = () => {
    if (gameState !== 'running' || !currentBet) return;
    
    const winAmount = currentBet * multiplier;
    addFunds(winAmount, 'win', `Aviator ${duration}s`);
    play('win');
    stop('flight');
    setGameState('idle');
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    setCurrentBet(null);
    
    toast({
      title: "CASHED OUT!",
      description: `You won ₹${winAmount.toFixed(2)} at ${multiplier.toFixed(2)}x`,
    });
  };

  // Reset game on duration change
  const handleDurationChange = (val: string) => {
    const newDur = parseInt(val) as AviatorDuration;
    setDuration(newDur);
    setGameState('idle');
    setMultiplier(1.00);
    setCurrentBet(null);
    stop('flight');
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-4 max-w-4xl mx-auto space-y-6">
        {/* Mode Selector */}
        <div className="frosted-glass p-2 rounded-2xl border-white/5 bg-black/20">
          <Tabs value={duration.toString()} onValueChange={handleDurationChange} className="w-full">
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

        {/* Game Arena */}
        <div className="relative h-[300px] sm:h-[450px] rounded-[2.5rem] bg-[#0A0A0A] border border-white/5 overflow-hidden flex flex-col items-center justify-center shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-50" />
          
          <div className="absolute top-6 left-6 z-20 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={toggleMute} className="text-white/40 hover:text-primary backdrop-blur-md bg-white/5 rounded-full">
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </Button>
            
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full">
              <Hash className="w-4 h-4 text-primary" />
              <span className="font-bold text-xs text-white tracking-widest">
                {periodInfo ? periodInfo.id : "LOADING..."}
              </span>
            </div>
          </div>

          <div className="absolute top-6 right-6 flex gap-2 z-20">
            <AnimatePresence>
              {history.map((h, i) => (
                <motion.span 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i} 
                  className={`text-[10px] font-black px-3 py-1 rounded-full border ${h > 2 ? 'bg-primary/20 border-primary text-primary' : 'bg-secondary border-white/10 text-muted-foreground'}`}
                >
                  {h.toFixed(2)}x
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px] mb-2 opacity-50">
              <Zap className="w-3 h-3" /> {periodInfo?.modeName || 'FLIGHT'} MULTIPLIER
            </div>
            <motion.div
              key={gameState}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-7xl sm:text-9xl font-headline font-black tabular-nums tracking-tighter ${gameState === 'crashed' ? 'text-destructive drop-shadow-[0_0_30px_rgba(239,68,68,0.5)]' : 'text-white'}`}
            >
              {multiplier.toFixed(2)}x
            </motion.div>
            {gameState === 'crashed' && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-xl font-bold text-destructive uppercase tracking-[0.3em] mt-4"
              >
                FLEW AWAY!
              </motion.div>
            )}
          </div>

          {gameState === 'running' && (
            <motion.div
              animate={{
                x: [0, 10, 0, -10, 0],
                y: [0, -15, 0, -5, 0],
                rotate: [-2, 3, -1, 2, -2]
              }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 text-primary drop-shadow-[0_0_20px_rgba(225,185,55,0.4)]"
            >
              <Plane size={80} fill="currentColor" />
            </motion.div>
          )}

          <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
            <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, #E1B937 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="frosted-glass p-8 rounded-[2rem] border-white/10 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">Wager Amount</span>
              <div className="flex items-center gap-4 bg-black/20 p-2 rounded-2xl border border-white/5">
                <Button size="icon" variant="ghost" className="w-8 h-8 rounded-lg hover:bg-primary/20" onClick={() => setBetAmount(Math.max(10, betAmount - 10))}>
                  <Minus size={16} />
                </Button>
                <span className="font-bold text-xl min-w-[60px] text-center">₹{betAmount}</span>
                <Button size="icon" variant="ghost" className="w-8 h-8 rounded-lg hover:bg-primary/20" onClick={() => setBetAmount(betAmount + 10)}>
                  <Plus size={16} />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[10, 50, 100, 500].map(amt => (
                <Button key={amt} variant="secondary" size="sm" className={`rounded-xl font-bold border ${betAmount === amt ? 'border-primary text-primary' : 'border-transparent'}`} onClick={() => setBetAmount(amt)}>
                  ₹{amt}
                </Button>
              ))}
            </div>

            {gameState === 'running' && currentBet ? (
              <Button 
                onClick={cashOut}
                className="w-full h-20 rounded-2xl bg-accent text-background text-2xl font-black neon-copper border-b-8 border-accent-foreground/20 hover:translate-y-1 transition-all flex flex-col items-center justify-center gap-1"
              >
                CASH OUT
                <span className="text-sm font-bold">RECEIVE ₹{(multiplier * currentBet).toFixed(2)}</span>
              </Button>
            ) : (
              <Button 
                onClick={startGame}
                disabled={gameState === 'running'}
                className="w-full h-20 rounded-2xl bg-primary text-background text-2xl font-black gold-glow border-b-8 border-primary-foreground/20 hover:translate-y-1 active:translate-y-2 transition-all uppercase tracking-widest"
              >
                {gameState === 'running' ? 'WAITING...' : 'PLACE BET'}
              </Button>
            )}
          </div>

          <div className="frosted-glass p-8 rounded-[2rem] border-white/10 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-black text-primary mb-4 flex items-center gap-2 uppercase tracking-widest">
                <Info className="w-4 h-4" /> Flight Strategy
              </h3>
              <div className="space-y-4">
                {tips.length > 0 ? tips.map((tip, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex gap-4 text-xs text-muted-foreground leading-relaxed"
                  >
                    <div className="w-2 h-2 bg-primary rounded-full mt-1 shrink-0" />
                    <p>{tip}</p>
                  </motion.div>
                )) : (
                  <div className="space-y-2">
                    <div className="h-4 bg-white/5 rounded-md animate-pulse w-full" />
                    <div className="h-4 bg-white/5 rounded-md animate-pulse w-4/5" />
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-8 flex items-center justify-between pt-6 border-t border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase">1,482 Players Airborne</span>
              </div>
              <div className="flex gap-4">
                <History className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
                <Settings2 className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
