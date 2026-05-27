
"use client"

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, History, Info, Volume2, VolumeX, Hash, Zap, Timer, Minus, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AviatorDuration = 30 | 60 | 180 | 300;

export default function AviatorPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [duration, setDuration] = useState<AviatorDuration>(30);
  const [multiplier, setMultiplier] = useState(1.00);
  const [gameState, setGameState] = useState<'betting' | 'flying' | 'crashed' | 'waiting'>('waiting');
  const [timeLeft, setTimeLeft] = useState(0);
  const [betAmount, setBetAmount] = useState(10);
  const [currentBet, setCurrentBet] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  const requestRef = useRef<number>(0);
  const flightStartRef = useRef<number>(0);
  const crashPointRef = useRef<number>(0);
  const gameStateRef = useRef<'betting' | 'flying' | 'crashed' | 'waiting'>('waiting');

  // Sync ref with state
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // Biased Engine Logic: 50% Low, 30% Medium, 20% High/Mega
  const generateCrashPoint = () => {
    const p = Math.random() * 100;
    if (p < 50) {
      // 50% chance: Low (1.01 - 1.50)
      return 1.01 + Math.random() * 0.49;
    } else if (p < 80) {
      // 30% chance: Medium (1.50 - 10.00)
      return 1.50 + Math.random() * 8.5;
    } else {
      // 20% chance: High (10.00 - 2500.00)
      return 10.0 + Math.pow(Math.random(), 2) * 2490;
    }
  };

  useEffect(() => {
    setIsMounted(true);
    setCurrentDate(new Date());
    playerGameStrategyTips({ gameName: 'Aviator' }).then(res => setTips(res.tips));
    play('bgm', true);
    return () => {
      stop('bgm');
      stop('flight');
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [play, stop]);

  useEffect(() => {
    if (!isMounted) return;
    
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentDate(now);
      
      const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
      const elapsedInRound = totalSecondsInDay % duration;
      
      const BETTING_DURATION = 10; // 10 seconds betting countdown

      if (elapsedInRound < BETTING_DURATION) {
        setTimeLeft(BETTING_DURATION - elapsedInRound);
        if (gameStateRef.current !== 'betting') {
          setGameState('betting');
          setMultiplier(1.00);
          stop('flight');
          crashPointRef.current = generateCrashPoint();
        }
      } else {
        const flightTime = elapsedInRound - BETTING_DURATION;
        setTimeLeft(duration - elapsedInRound);

        if (gameStateRef.current === 'betting' && flightTime >= 0) {
          startFlight();
        }
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isMounted, duration]);

  const updateMultiplier = (time: number) => {
    // Read from ref to avoid stale closure
    if (gameStateRef.current !== 'flying') return;
    
    if (!flightStartRef.current) flightStartRef.current = time;
    const elapsedSeconds = (time - flightStartRef.current) / 1000;
    
    // Increased growth rate for more excitement (1.2x per second)
    const currentMult = Math.pow(1.20, elapsedSeconds);

    const maxSafeTime = duration - 5; 
    const maxSafeMult = Math.pow(1.20, maxSafeTime);
    const finalCrashPoint = Math.min(crashPointRef.current, maxSafeMult);

    if (currentMult >= finalCrashPoint) {
      handleCrash(finalCrashPoint);
    } else {
      setMultiplier(currentMult);
      requestRef.current = requestAnimationFrame(updateMultiplier);
    }
  };

  const startFlight = () => {
    setGameState('flying');
    setMultiplier(1.00);
    flightStartRef.current = 0; // Reset for updateMultiplier
    play('flight', true);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(updateMultiplier);
  };

  const handleCrash = (finalValue: number) => {
    setGameState('crashed');
    setMultiplier(finalValue);
    play('crash');
    stop('flight');
    setHistory(h => [finalValue, ...h].slice(0, 8));
    setCurrentBet(null);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  const placeBet = () => {
    if (gameState !== 'betting') {
      toast({ title: "Engine Locked", description: "Wait for betting countdown", variant: "destructive" });
      return;
    }
    if (currentBet) return;

    if (deductFunds(betAmount, 'bet', `Aviator ${duration}s`)) {
      setCurrentBet(betAmount);
      play('bet');
      toast({ title: "Bet Accepted", description: `Wager ₹${betAmount} confirmed for takeoff.` });
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  const cashOut = () => {
    if (gameState !== 'flying' || !currentBet) return;
    
    const winAmount = currentBet * multiplier;
    addFunds(winAmount, 'win', `Aviator ${duration}s`);
    play('win');
    
    toast({
      title: "CASHED OUT!",
      description: `You won ₹${winAmount.toFixed(2)} at ${multiplier.toFixed(2)}x`,
    });
    
    setCurrentBet(null);
  };

  const periodInfo = useMemo(() => {
    if (!currentDate || !isMounted) return null;
    const now = currentDate;
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const durationCode = duration === 30 ? '3' : duration === 60 ? '1' : duration === 180 ? '2' : '5';
    const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
    const roundIndex = Math.floor(totalSecondsInDay / duration) + 1;
    const paddedIndex = String(roundIndex).padStart(4, '0');
    
    return {
      id: `${year}${month}${day}A${durationCode}${paddedIndex}`,
      modeName: duration === 30 ? '30 SEC' : duration === 60 ? '1 MIN' : duration === 180 ? '3 MIN' : '5 MIN'
    };
  }, [currentDate, duration, isMounted]);

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-4 max-w-4xl mx-auto space-y-6">
        <div className="frosted-glass p-2 rounded-2xl border-white/5 bg-black/20">
          <Tabs value={duration.toString()} onValueChange={(v) => {
            setDuration(parseInt(v) as AviatorDuration);
            setGameState('waiting'); 
          }} className="w-full">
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

        <div className="relative h-[300px] sm:h-[450px] rounded-[2.5rem] bg-[#0A0A0A] border border-white/5 overflow-hidden flex flex-col items-center justify-center shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-50" />
          
          <AnimatePresence>
            {gameState === 'betting' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center"
              >
                <div className="text-primary font-black text-2xl uppercase tracking-[0.3em] mb-2 animate-pulse">TAKEOFF IN</div>
                <div className="text-white text-7xl font-black tabular-nums">
                   00:{timeLeft.toString().padStart(2, '0')}
                </div>
                <div className="mt-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">WAGER NOW FOR THE NEXT FLIGHT</div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute top-6 left-6 z-20 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={toggleMute} className="text-white/40 hover:text-primary backdrop-blur-md bg-white/5 rounded-full">
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </Button>
            
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full">
              <Hash className="w-4 h-4 text-primary" />
              <span className="font-bold text-xs text-white tracking-widest">
                {periodInfo?.id || "SYNCING..."}
              </span>
            </div>
          </div>

          <div className="absolute top-6 right-6 flex gap-2 z-20 overflow-hidden max-w-[50%] justify-end">
            <AnimatePresence>
              {history.map((h, i) => (
                <motion.span 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={`${i}-${h}`} 
                  className={`text-[10px] font-black px-3 py-1 rounded-full border ${h > 10 ? 'bg-accent/20 border-accent text-accent' : h > 2 ? 'bg-primary/20 border-primary text-primary' : 'bg-secondary border-white/10 text-muted-foreground'}`}
                >
                  {h.toFixed(2)}x
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <div className="relative z-10 flex flex-col items-center">
            {gameState === 'flying' && (
              <div className="flex items-center gap-2 text-destructive font-black uppercase tracking-[0.2em] text-[10px] mb-2">
                <Zap className="w-3 h-3 animate-ping" /> ENGINE POWERED
              </div>
            )}
            <motion.div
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

          {gameState === 'flying' && (
            <motion.div
              animate={{
                x: [0, 10, 0, -10, 0],
                y: [0, -15, 0, -5, 0],
                rotate: [-2, 3, -1, 2, -2]
              }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 text-destructive drop-shadow-[0_0_30px_rgba(239,68,68,0.6)]"
            >
              <Plane size={90} fill="currentColor" />
            </motion.div>
          )}

          <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
            <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, #E1B937 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="frosted-glass p-8 rounded-[2rem] border-white/10 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">Wager Amount</span>
              <div className="flex items-center gap-4 bg-black/20 p-2 rounded-2xl border border-white/5">
                <Button size="icon" variant="ghost" className="w-8 h-8 rounded-lg hover:bg-primary/20" onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={gameState !== 'betting' || !!currentBet}>
                  <Minus size={16} />
                </Button>
                <span className="font-bold text-xl min-w-[60px] text-center">₹{betAmount}</span>
                <Button size="icon" variant="ghost" className="w-8 h-8 rounded-lg hover:bg-primary/20" onClick={() => setBetAmount(betAmount + 10)} disabled={gameState !== 'betting' || !!currentBet}>
                  <Plus size={16} />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[10, 50, 100, 500].map(amt => (
                <Button key={amt} variant="secondary" size="sm" className={`rounded-xl font-bold border ${betAmount === amt ? 'border-primary text-primary' : 'border-transparent'}`} onClick={() => setBetAmount(amt)} disabled={gameState !== 'betting' || !!currentBet}>
                  ₹{amt}
                </Button>
              ))}
            </div>

            {currentBet && gameState === 'flying' ? (
              <Button 
                onClick={cashOut}
                className="w-full h-20 rounded-2xl bg-accent text-background text-2xl font-black neon-copper border-b-8 border-accent-foreground/20 hover:translate-y-1 transition-all flex flex-col items-center justify-center gap-1"
              >
                CASH OUT
                <span className="text-sm font-bold">RECEIVE ₹{(multiplier * currentBet).toFixed(2)}</span>
              </Button>
            ) : (
              <Button 
                onClick={placeBet}
                disabled={gameState !== 'betting' || !!currentBet}
                className={`w-full h-20 rounded-2xl text-background text-2xl font-black border-b-8 transition-all uppercase tracking-widest ${currentBet ? 'bg-secondary text-muted-foreground border-transparent' : 'bg-primary gold-glow border-primary-foreground/20 shadow-[0_10px_30px_rgba(225,185,55,0.2)]'}`}
              >
                {currentBet ? 'BET CONFIRMED' : gameState === 'betting' ? 'PLACE BET' : 'WAIT FOR ENGINE...'}
              </Button>
            )}
          </div>

          <div className="frosted-glass p-8 rounded-[2rem] border-white/10 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-black text-primary mb-4 flex items-center gap-2 uppercase tracking-widest">
                <Info className="w-4 h-4" /> ENGINE DISTRIBUTION
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                   <span>Low (1.1x - 1.5x)</span>
                   <span className="font-black text-primary">50%</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                   <span>Medium (2x - 10x)</span>
                   <span className="font-black text-primary">30%</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                   <span>High (10x - 2500x)</span>
                   <span className="font-black text-primary">20%</span>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-white/5 space-y-3">
                {tips.slice(0, 3).map((tip, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex gap-4 text-xs text-muted-foreground leading-relaxed"
                  >
                    <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0" />
                    <p>{tip}</p>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="mt-8 flex items-center justify-between pt-6 border-t border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase">2,418 Engines Active</span>
              </div>
              <div className="flex gap-4">
                <History className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
                <Timer className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
