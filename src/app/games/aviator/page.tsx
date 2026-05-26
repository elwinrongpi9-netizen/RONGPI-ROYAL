
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, History, Info, Users, Settings2, Minus, Plus, Volume2, VolumeX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';

export default function AviatorPage() {
  const { mainBalance, deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [multiplier, setMultiplier] = useState(1.00);
  const [gameState, setGameState] = useState<'idle' | 'running' | 'crashed'>('idle');
  const [betAmount, setBetAmount] = useState(10);
  const [currentBet, setCurrentBet] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    playerGameStrategyTips({ gameName: 'Aviator' }).then(res => setTips(res.tips));
    play('bgm', true);
    return () => {
      stop('bgm');
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [play, stop]);

  const startGame = () => {
    if (gameState === 'running') return;
    
    if (deductFunds(betAmount, 'bet', 'Aviator')) {
      setCurrentBet(betAmount);
      setGameState('running');
      setMultiplier(1.00);
      play('bet');
      
      const crashPoint = Math.random() * 5 + 1.1; 
      
      intervalRef.current = setInterval(() => {
        setMultiplier(prev => {
          const next = prev + 0.01 + (prev * 0.005);
          if (next >= crashPoint) {
            clearInterval(intervalRef.current!);
            setGameState('crashed');
            play('crash');
            setHistory(h => [next, ...h].slice(0, 10));
            setCurrentBet(null);
            return next;
          }
          return next;
        });
      }, 50);
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  const cashOut = () => {
    if (gameState !== 'running' || !currentBet) return;
    
    const winAmount = currentBet * multiplier;
    addFunds(winAmount, 'win', 'Aviator');
    play('win');
    setGameState('idle');
    clearInterval(intervalRef.current!);
    setCurrentBet(null);
    
    toast({
      title: "CASHED OUT!",
      description: `You won ₹${winAmount.toFixed(2)} at ${multiplier.toFixed(2)}x`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <WalletHeader />
      
      <main className="p-4 max-w-4xl mx-auto">
        {/* Game Area */}
        <div className="relative h-[300px] sm:h-[400px] rounded-3xl bg-[#0F0F0F] border border-white/5 overflow-hidden flex flex-col items-center justify-center">
          <div className="absolute top-4 left-4">
            <Button variant="ghost" size="icon" onClick={toggleMute} className="text-white/40 hover:text-primary">
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </Button>
          </div>

          <div className="absolute top-4 right-4 flex gap-2">
            {history.map((h, i) => (
              <span key={i} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${h > 2 ? 'bg-primary text-background' : 'bg-secondary text-primary'}`}>
                {h.toFixed(2)}x
              </span>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={multiplier}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-6xl sm:text-8xl font-headline font-black ${gameState === 'crashed' ? 'text-destructive' : 'text-white'}`}
            >
              {multiplier.toFixed(2)}x
              {gameState === 'crashed' && <div className="text-xl text-center uppercase tracking-widest mt-2">Flew Away!</div>}
            </motion.div>
          </AnimatePresence>

          {gameState === 'running' && (
            <motion.div
              animate={{
                x: [0, 10, 0],
                y: [0, -10, 0],
                rotate: [-2, 2, -2]
              }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute bottom-10 left-10 text-primary"
            >
              <Plane size={60} fill="currentColor" />
            </motion.div>
          )}

          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        </div>

        {/* Betting Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <div className="frosted-glass p-6 rounded-3xl border-white/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Bet Amount</span>
              <div className="flex items-center gap-2">
                <Button size="icon" variant="outline" className="w-8 h-8 rounded-full" onClick={() => setBetAmount(Math.max(10, betAmount - 10))}>
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="font-bold w-12 text-center">₹{betAmount}</span>
                <Button size="icon" variant="outline" className="w-8 h-8 rounded-full" onClick={() => setBetAmount(betAmount + 10)}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 mb-6">
              {[10, 50, 100, 500].map(amt => (
                <Button key={amt} variant="secondary" size="sm" className="rounded-xl font-bold" onClick={() => setBetAmount(amt)}>
                  ₹{amt}
                </Button>
              ))}
            </div>

            {gameState === 'running' && currentBet ? (
              <Button 
                onClick={cashOut}
                className="w-full h-16 rounded-2xl bg-accent text-background text-xl font-bold neon-copper border-b-4 border-accent-foreground/20 hover:translate-y-1 transition-all"
              >
                CASH OUT <br /> <span className="text-sm">₹{(multiplier * currentBet).toFixed(2)}</span>
              </Button>
            ) : (
              <Button 
                onClick={startGame}
                disabled={gameState === 'running'}
                className="w-full h-16 rounded-2xl bg-primary text-background text-xl font-bold gold-glow border-b-4 border-primary-foreground/20 hover:translate-y-1 transition-all"
              >
                BET
              </Button>
            )}
          </div>

          <div className="frosted-glass p-6 rounded-3xl border-white/10 overflow-hidden">
            <h3 className="text-sm font-bold text-primary mb-4 flex items-center gap-2">
              <Info className="w-4 h-4" /> AI STRATEGY TIPS
            </h3>
            <div className="space-y-3">
              {tips.length > 0 ? tips.map((tip, i) => (
                <div key={i} className="flex gap-3 text-xs text-muted-foreground">
                  <div className="w-1 h-1 bg-primary rounded-full mt-1.5 shrink-0" />
                  <p>{tip}</p>
                </div>
              )) : (
                <p className="text-xs text-muted-foreground animate-pulse">Analyzing game patterns...</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-8 flex items-center justify-around text-muted-foreground">
          <div className="flex flex-col items-center">
            <Users className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-bold">1,248 Online</span>
          </div>
          <div className="flex flex-col items-center">
            <History className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-bold">Bet History</span>
          </div>
          <div className="flex flex-col items-center">
            <Settings2 className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-bold">Auto Options</span>
          </div>
        </div>
      </main>
    </div>
  );
}
