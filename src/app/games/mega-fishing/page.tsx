
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Info, Volume2, VolumeX, Zap, Coins, Waves } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type Fish = {
  id: number;
  type: 'small' | 'medium' | 'large' | 'boss';
  x: number;
  y: number;
  speed: number;
  direction: number;
  multiplier: number;
};

export default function MegaFishingPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [betAmount, setBetAmount] = useState(10);
  const [fishList, setFishList] = useState<Fish[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [score, setScore] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const heroImage = PlaceHolderImages.find(img => img.id === 'mega-fishing-hero');

  useEffect(() => {
    setIsMounted(true);
    playerGameStrategyTips({ gameName: 'Mega Fishing' }).then(res => setTips(res.tips));
    play('bgm', true);
    return () => stop('bgm');
  }, [play, stop]);

  useEffect(() => {
    if (!isMounted) return;

    const spawnInterval = setInterval(() => {
      if (fishList.length < 15) {
        const type = Math.random() > 0.9 ? 'boss' : Math.random() > 0.7 ? 'large' : Math.random() > 0.4 ? 'medium' : 'small';
        const newFish: Fish = {
          id: Date.now() + Math.random(),
          type,
          x: -100,
          y: Math.random() * 80 + 10,
          speed: Math.random() * 2 + 1,
          direction: 1,
          multiplier: type === 'boss' ? 50 : type === 'large' ? 10 : type === 'medium' ? 5 : 2
        };
        setFishList(prev => [...prev, newFish]);
      }
    }, 2000);

    const moveInterval = setInterval(() => {
      setFishList(prev => prev.map(f => ({
        ...f,
        x: f.x + f.speed,
        y: f.y + Math.sin(f.x / 50) * 2
      })).filter(f => f.x < 110));
    }, 50);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(moveInterval);
    };
  }, [isMounted, fishList]);

  const shoot = (e: React.MouseEvent) => {
    if (!isMounted) return;
    
    if (deductFunds(betAmount, 'bet', 'Mega Fishing')) {
      play('shoot');
      setScore(s => s + betAmount);

      // Check for hits
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const clickX = ((e.clientX - rect.left) / rect.width) * 100;
      const clickY = ((e.clientY - rect.top) / rect.height) * 100;

      const hitFish = fishList.find(f => {
        const dx = Math.abs(f.x - clickX);
        const dy = Math.abs(f.y - clickY);
        return dx < 10 && dy < 15;
      });

      if (hitFish) {
        const successChance = (betAmount / (hitFish.multiplier * 2)) * 100;
        if (Math.random() * 100 < successChance) {
          const win = betAmount * hitFish.multiplier;
          addFunds(win, 'win', 'Mega Fishing');
          play('win');
          play('splash');
          setFishList(prev => prev.filter(f => f.id !== hitFish.id));
          toast({ 
            title: "GREAT CATCH!", 
            description: `You caught a ${hitFish.type.toUpperCase()} fish for ₹${win.toFixed(2)}!` 
          });
        }
      }
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-4 max-w-5xl mx-auto space-y-6">
        <div 
          ref={containerRef}
          onClick={shoot}
          className="relative h-[400px] sm:h-[600px] rounded-[3rem] bg-[#001F3F] border-4 border-primary/20 overflow-hidden cursor-crosshair shadow-2xl"
        >
          {/* Animated Water Background */}
          <div className="absolute inset-0 opacity-30 pointer-events-none">
             <div className="absolute inset-0 bg-gradient-to-b from-blue-400/20 to-transparent animate-pulse" />
             {heroImage && (
               <Image 
                src={heroImage.imageUrl} 
                alt="Underwater" 
                fill 
                className="object-cover"
                data-ai-hint="underwater ocean"
               />
             )}
          </div>

          <div className="absolute top-6 left-6 z-20 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleMute(); }} className="text-white/40 hover:text-primary backdrop-blur-md bg-white/5 rounded-full">
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </Button>
            <div className="bg-black/40 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full flex items-center gap-2">
              <Coins className="w-4 h-4 text-primary" />
              <span className="text-sm font-black text-white">WAGERED: ₹{score}</span>
            </div>
          </div>

          <AnimatePresence>
            {fishList.map(fish => (
              <motion.div
                key={fish.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.5 }}
                style={{ left: `${fish.x}%`, top: `${fish.y}%` }}
                className="absolute pointer-events-none z-10"
              >
                <div className={`relative transition-all duration-300 ${
                  fish.type === 'boss' ? 'scale-[2.5] drop-shadow-[0_0_15px_rgba(225,185,55,0.8)]' : 
                  fish.type === 'large' ? 'scale-150' : 'scale-100'
                }`}>
                  <span className="text-4xl">
                    {fish.type === 'boss' ? '🦈' : fish.type === 'large' ? '🐋' : fish.type === 'medium' ? '🐠' : '🐟'}
                  </span>
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black/60 px-2 py-0.5 rounded text-[8px] font-black text-primary border border-primary/30">
                    {fish.multiplier}X
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Cannon */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20">
             <motion.div 
               animate={{ rotate: [0, 5, 0, -5, 0] }}
               transition={{ repeat: Infinity, duration: 2 }}
               className="relative"
             >
                <div className="w-16 h-24 bg-gradient-to-t from-primary to-primary-foreground rounded-t-full border-x-4 border-primary shadow-[0_0_30px_rgba(225,185,55,0.4)]" />
                <div className="absolute -bottom-4 -left-4 w-24 h-12 bg-primary rounded-full" />
             </motion.div>
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-blue-900/60 via-transparent to-transparent pointer-events-none" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="frosted-glass p-8 rounded-[2.5rem] border-white/10 space-y-6">
            <div className="flex items-center justify-between">
               <div className="space-y-1">
                 <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest">Cannon Power</h3>
                 <p className="text-[10px] text-primary font-bold">Higher bet = Better catch rate</p>
               </div>
               <div className="flex items-center gap-2 bg-black/20 p-2 rounded-2xl border border-white/5">
                 {[10, 50, 100, 500].map(amt => (
                   <Button 
                    key={amt} 
                    variant="ghost" 
                    size="sm"
                    className={`rounded-xl font-bold h-12 px-4 transition-all ${betAmount === amt ? 'bg-primary text-background' : 'text-muted-foreground hover:bg-white/5'}`}
                    onClick={(e) => { e.stopPropagation(); setBetAmount(amt); }}
                   >
                     ₹{amt}
                   </Button>
                 ))}
               </div>
            </div>

            <Button 
              className="w-full h-20 rounded-2xl bg-primary text-background text-2xl font-black gold-glow border-b-8 border-primary-foreground/20 hover:translate-y-1 transition-all uppercase tracking-widest"
            >
              TAP SCREEN TO SHOOT
            </Button>
          </div>

          <div className="frosted-glass p-8 rounded-[2.5rem] border-white/10 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-black text-primary mb-4 flex items-center gap-2 uppercase tracking-widest">
                <Waves className="w-4 h-4" /> FISHING INTEL
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {tips.map((tip, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex gap-4 p-3 rounded-2xl bg-white/5 border border-white/5 text-xs text-muted-foreground"
                  >
                    <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0" />
                    <p>{tip}</p>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                 <span className="text-[10px] font-bold text-muted-foreground uppercase">Royal Fleet Active</span>
               </div>
               <div className="flex items-center gap-2">
                 <Target className="w-4 h-4 text-primary" />
                 <span className="text-[10px] font-black text-white">ACCURACY: 98%</span>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
