
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Info, Volume2, VolumeX, Zap, Coins, Waves, Anchor, Ship, Crosshair } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

type Fish = {
  id: number;
  type: 'small' | 'medium' | 'large' | 'boss' | 'rare';
  x: number;
  y: number;
  speed: number;
  direction: number;
  multiplier: number;
  emoji: string;
};

export default function MegaFishingPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [betAmount, setBetAmount] = useState(0.1);
  const [fishList, setFishList] = useState<Fish[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [sessionWager, setSessionWager] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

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
      setFishList(prev => {
        if (prev.length >= 15) return prev;
        
        const p = Math.random();
        let type: Fish['type'] = 'small';
        let emoji = '🐟';
        let multiplier = 2;

        if (p > 0.96) {
          type = 'boss';
          emoji = '🦈';
          multiplier = 100;
        } else if (p > 0.88) {
          type = 'rare';
          emoji = '🦑';
          multiplier = 25;
        } else if (p > 0.75) {
          type = 'large';
          emoji = '🐋';
          multiplier = 10;
        } else if (p > 0.45) {
          type = 'medium';
          emoji = '🐠';
          multiplier = 5;
        }

        const newFish: Fish = {
          id: Date.now() + Math.random(),
          type,
          x: -15,
          y: Math.random() * 60 + 10,
          speed: Math.random() * 0.15 + 0.05,
          direction: 1,
          multiplier,
          emoji
        };
        return [...prev, newFish];
      });
    }, 2500);

    const moveInterval = setInterval(() => {
      setFishList(prev => prev.map(f => ({
        ...f,
        x: f.x + f.speed,
        y: f.y + Math.sin(f.x / 50) * 0.5
      })).filter(f => f.x < 115));
    }, 50);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(moveInterval);
    };
  }, [isMounted]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });

    // Calculate rotation for cannon at bottom center (50%, 100%)
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    setRotation(angle + 90);
  };

  const shoot = (e: React.MouseEvent) => {
    if (!isMounted) return;
    
    if (deductFunds(betAmount, 'bet', 'Mega Fishing')) {
      play('shoot');
      setSessionWager(s => s + betAmount);

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const clickX = ((e.clientX - rect.left) / rect.width) * 100;
      const clickY = ((e.clientY - rect.top) / rect.height) * 100;

      const hitFish = fishList.find(f => {
        const dx = Math.abs(f.x - clickX);
        const dy = Math.abs(f.y - clickY);
        const radius = f.type === 'boss' ? 12 : f.type === 'large' ? 8 : 5;
        return dx < radius && dy < radius;
      });

      if (hitFish) {
        const baseFactor = hitFish.type === 'boss' ? 12 : 5;
        const successChance = Math.min(95, (betAmount / (hitFish.multiplier * baseFactor)) * 800);
        
        if (Math.random() * 100 < successChance) {
          const win = betAmount * hitFish.multiplier;
          addFunds(win, 'win', 'Mega Fishing');
          play('win');
          play('splash');
          setFishList(prev => prev.filter(f => f.id !== hitFish.id));
          toast({ 
            title: "ROYAL CATCH!", 
            description: `Captured ${hitFish.emoji} for ₹${win.toFixed(2)}!` 
          });
        }
      }
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-[#000814] pb-20 overflow-x-hidden">
      <WalletHeader />
      
      <main className="p-0 sm:p-4 max-w-full mx-auto space-y-4">
        <div 
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onClick={shoot}
          className="relative w-full h-[calc(100vh-320px)] min-h-[500px] bg-[#001D3D] overflow-hidden cursor-none shadow-[0_0_50px_rgba(0,0,0,0.5)] border-b-4 border-primary/20"
        >
          {/* Custom Crosshair */}
          <div 
            className="absolute z-50 pointer-events-none transition-transform duration-75"
            style={{ left: `${mousePos.x}%`, top: `${mousePos.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="relative">
              <Crosshair className="w-8 h-8 text-primary animate-pulse" />
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-sm" />
            </div>
          </div>

          <div className="absolute inset-0 z-0 pointer-events-none">
             <div className="absolute inset-0 bg-gradient-to-b from-[#003566]/40 via-transparent to-[#000814] z-10" />
             {heroImage && (
               <Image 
                src={heroImage.imageUrl} 
                alt="Ocean Depth" 
                fill 
                className="object-cover opacity-20 scale-110"
                priority
               />
             )}
          </div>

          <div className="absolute top-6 left-6 right-6 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-4 pointer-events-auto">
              <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleMute(); }} className="text-white/60 hover:text-primary backdrop-blur-xl bg-white/5 rounded-full border border-white/10">
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </Button>
              <div className="frosted-glass border-primary/20 px-6 py-2 rounded-full flex items-center gap-3 shadow-lg">
                <Coins className="w-5 h-5 text-primary animate-bounce" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-primary/60 uppercase tracking-widest leading-none">Session Wager</span>
                  <span className="text-sm font-black text-white">₹{sessionWager.toLocaleString(undefined, { minimumFractionDigits: 1 })}</span>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-4 pointer-events-auto">
               <div className="frosted-glass border-white/10 px-6 py-2 rounded-full flex items-center gap-3">
                 <Ship className="w-5 h-5 text-primary" />
                 <span className="text-[10px] font-black text-white tracking-[0.2em] uppercase">Royal Fleet Online</span>
               </div>
            </div>
          </div>

          {/* Fish Rendering */}
          <AnimatePresence>
            {fishList.map(fish => (
              <motion.div
                key={fish.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.8, filter: 'brightness(2)' }}
                style={{ left: `${fish.x}%`, top: `${fish.y}%` }}
                className="absolute pointer-events-none z-10"
              >
                <div className={cn(
                  "relative transition-transform duration-500",
                  fish.type === 'boss' ? 'scale-[3.5] drop-shadow-[0_0_20px_rgba(225,185,55,0.6)]' : 
                  fish.type === 'rare' ? 'scale-[2] drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]' :
                  fish.type === 'large' ? 'scale-150' : 'scale-100'
                )}>
                  <span className="text-5xl sm:text-6xl select-none">{fish.emoji}</span>
                  <div className={cn(
                    "absolute -top-8 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-black border backdrop-blur-md shadow-xl whitespace-nowrap",
                    fish.type === 'boss' ? 'bg-primary text-background border-primary-foreground' : 'bg-black/60 text-primary border-primary/30'
                  )}>
                    {fish.multiplier}X
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Rotating Cannon */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30 pointer-events-none h-32">
             <motion.div 
               animate={{ rotate: rotation }}
               transition={{ type: 'spring', stiffness: 300, damping: 30 }}
               className="relative origin-bottom"
             >
                <div className="w-16 h-40 bg-gradient-to-t from-primary via-primary/80 to-primary-foreground rounded-t-full border-x-4 border-primary shadow-[0_0_40px_rgba(225,185,55,0.5)]">
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-black/40 rounded-full border border-white/10" />
                </div>
                <Zap className="absolute -top-8 left-1/2 -translate-x-1/2 w-10 h-10 text-primary animate-pulse" />
             </motion.div>
             <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-16 bg-primary rounded-full blur-xl opacity-20" />
          </div>

          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
        </div>

        <div className="px-4 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 frosted-glass p-6 sm:p-8 rounded-[2.5rem] border-white/10 space-y-6 bg-black/40">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
               <div className="space-y-1 text-center sm:text-left">
                 <h3 className="text-xs font-black text-primary uppercase tracking-[0.3em]">CANNON AMMO</h3>
                 <p className="text-[10px] text-muted-foreground font-bold uppercase">Ammo power: 0.1 - 20 Limit</p>
               </div>
               <div className="flex flex-wrap justify-center items-center gap-3">
                 {[0.1, 0.5, 1, 2, 5, 10, 20].map(amt => (
                   <Button 
                    key={amt} 
                    variant="ghost" 
                    className={cn(
                      "rounded-2xl font-black h-14 px-6 transition-all border-2",
                      betAmount === amt ? 'bg-primary text-background border-primary gold-glow scale-105' : 'border-white/5 text-muted-foreground hover:border-primary/50'
                    )}
                    onClick={(e) => { e.stopPropagation(); setBetAmount(amt); play('bet'); }}
                   >
                     ₹{amt}
                   </Button>
                 ))}
               </div>
            </div>

            <div className="relative group">
              <Button 
                className="w-full h-20 rounded-3xl bg-primary text-background text-2xl font-black gold-glow border-b-8 border-primary-foreground/20 hover:translate-y-1 transition-all uppercase tracking-[0.2em]"
              >
                🔫 CLICK ON WATER TO SHOOT
              </Button>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-accent rounded-full animate-ping" />
            </div>
          </div>

          <div className="frosted-glass p-8 rounded-[2.5rem] border-white/10 flex flex-col justify-between bg-black/40">
            <div>
              <h3 className="text-xs font-black text-primary mb-6 flex items-center gap-2 uppercase tracking-[0.3em]">
                <Waves className="w-5 h-5" /> ROYAL STRATEGY
              </h3>
              <div className="space-y-3">
                {tips.slice(0, 3).map((tip, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 text-[11px] font-medium text-muted-foreground leading-relaxed"
                  >
                    <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0 shadow-[0_0_5px_rgba(225,185,55,0.8)]" />
                    <p>{tip}</p>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.8)]" />
                 <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Aura Fleet Active</span>
               </div>
               <Anchor className="w-5 h-5 text-primary/30" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
