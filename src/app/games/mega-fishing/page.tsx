
"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Target, Info, Volume2, VolumeX, Zap, Coins, Waves, Anchor, Ship, Crosshair, Sparkles } from 'lucide-react';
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

type Bullet = {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
};

export default function MegaFishingPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  const cannonControls = useAnimation();
  
  const [betAmount, setBetAmount] = useState(0.1);
  const [fishList, setFishList] = useState<Fish[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [sessionWager, setSessionWager] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [muzzleFlash, setMuzzleFlash] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const isMouseDownRef = useRef(false);
  const fireIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const heroImage = PlaceHolderImages.find(img => img.id === 'mega-fishing-hero');

  useEffect(() => {
    setIsMounted(true);
    playerGameStrategyTips({ gameName: 'Mega Fishing' }).then(res => setTips(res.tips));
    play('bgm', true);
    return () => {
      stop('bgm');
      if (fireIntervalRef.current) clearInterval(fireIntervalRef.current);
    };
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
          speed: Math.random() * 0.08 + 0.03, // Slower fish speed for precision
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
        y: f.y + Math.sin(f.x / 50) * 0.4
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

    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    setRotation(angle + 90);
  };

  const executeShot = useCallback(() => {
    if (!isMounted) return;
    
    // We use the current mousePos state which is updated by handleMouseMove
    const targetX = mousePos.x;
    const targetY = mousePos.y;

    if (deductFunds(betAmount, 'bet', 'Mega Fishing')) {
      play('shoot');
      setSessionWager(s => s + betAmount);

      // Create bullet animation
      const bulletId = Date.now() + Math.random();
      const newBullet: Bullet = {
        id: bulletId,
        startX: 50,
        startY: 100,
        endX: targetX,
        endY: targetY
      };
      setBullets(prev => [...prev, newBullet]);
      setTimeout(() => {
        setBullets(prev => prev.filter(b => b.id !== bulletId));
      }, 300);

      // Recoil and Flash
      setMuzzleFlash(true);
      cannonControls.start({
        y: 20,
        transition: { duration: 0.05 }
      }).then(() => {
        cannonControls.start({
          y: 0,
          transition: { type: 'spring', stiffness: 300, damping: 15 }
        });
      });
      setTimeout(() => setMuzzleFlash(false), 80);

      // Check for hits
      setFishList(currentFish => {
        const hitIndex = currentFish.findIndex(f => {
          const dx = Math.abs(f.x - targetX);
          const dy = Math.abs(f.y - targetY);
          const radius = f.type === 'boss' ? 12 : f.type === 'large' ? 8 : 5;
          return dx < radius && dy < radius;
        });

        if (hitIndex !== -1) {
          const hitFish = currentFish[hitIndex];
          const baseFactor = hitFish.type === 'boss' ? 15 : 8;
          const successChance = Math.min(95, (betAmount / (hitFish.multiplier * baseFactor)) * 1500);
          
          if (Math.random() * 100 < successChance) {
            const win = betAmount * hitFish.multiplier;
            // Execute win logic outside of setFishList to avoid state update during render
            setTimeout(() => {
              addFunds(win, 'win', 'Mega Fishing');
              play('win');
              play('splash');
              toast({ 
                title: "ROYAL CATCH!", 
                description: `Captured ${hitFish.emoji} for ₹${win.toFixed(2)}!` 
              });
            }, 0);
            return currentFish.filter((_, i) => i !== hitIndex);
          }
        }
        return currentFish;
      });
    } else {
      if (isMouseDownRef.current) {
        isMouseDownRef.current = false;
        if (fireIntervalRef.current) clearInterval(fireIntervalRef.current);
      }
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  }, [isMounted, betAmount, mousePos, deductFunds, addFunds, play, cannonControls, toast]);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only fire if clicking the water area
    if (e.button !== 0) return; // Only left click
    
    isMouseDownRef.current = true;
    executeShot(); // Fire immediately on first click
    
    // Set up continuous firing
    if (fireIntervalRef.current) clearInterval(fireIntervalRef.current);
    fireIntervalRef.current = setInterval(() => {
      if (isMouseDownRef.current) {
        executeShot();
      }
    }, 200); // 5 shots per second
  };

  const handleMouseUp = () => {
    isMouseDownRef.current = false;
    if (fireIntervalRef.current) {
      clearInterval(fireIntervalRef.current);
      fireIntervalRef.current = null;
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-[#000814] pb-20 overflow-x-hidden select-none">
      <WalletHeader />
      
      <main className="p-0 sm:p-4 max-w-full mx-auto space-y-4">
        <div 
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="relative w-full h-[calc(100vh-320px)] min-h-[550px] bg-[#001D3D] overflow-hidden cursor-none shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] border-b-4 border-primary/20"
        >
          {/* Crosshair */}
          <div 
            className="absolute z-50 pointer-events-none transition-transform duration-75"
            style={{ left: `${mousePos.x}%`, top: `${mousePos.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="relative">
              <Crosshair className="w-10 h-10 text-primary animate-pulse" />
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl scale-150 animate-ping" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full" />
            </div>
          </div>

          <div className="absolute inset-0 z-0 pointer-events-none">
             <div className="absolute inset-0 bg-gradient-to-b from-[#003566]/60 via-transparent to-[#000814] z-10" />
             {heroImage && (
               <Image 
                src={heroImage.imageUrl} 
                alt="Ocean Depth" 
                fill 
                className="object-cover opacity-25 scale-110"
                priority
               />
             )}
          </div>

          {/* Bullet Animations */}
          <AnimatePresence>
            {bullets.map(bullet => (
              <motion.div
                key={bullet.id}
                initial={{ left: `${bullet.startX}%`, top: `${bullet.startY}%`, scale: 0.5 }}
                animate={{ left: `${bullet.endX}%`, top: `${bullet.endY}%`, scale: 1.2 }}
                exit={{ opacity: 0, scale: 2 }}
                transition={{ duration: 0.25, ease: "linear" }}
                className="absolute w-4 h-4 z-40 pointer-events-none"
              >
                <div className="w-full h-full bg-primary rounded-full shadow-[0_0_15px_rgba(225,185,55,1)] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
                <div className="absolute inset-0 bg-primary/40 blur-lg rounded-full animate-pulse" />
              </motion.div>
            ))}
          </AnimatePresence>

          <div className="absolute top-6 left-6 right-6 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-4 pointer-events-auto">
              <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleMute(); }} className="text-white/60 hover:text-primary backdrop-blur-3xl bg-black/40 rounded-full border border-white/10 w-12 h-12">
                {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
              </Button>
              <div className="frosted-glass border-primary/40 px-8 py-3 rounded-2xl flex items-center gap-4 shadow-2xl">
                <div className="relative">
                  <Coins className="w-6 h-6 text-primary animate-bounce" />
                  <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] leading-none mb-1">Session Wager</span>
                  <span className="text-xl font-black text-white tabular-nums">₹{sessionWager.toLocaleString(undefined, { minimumFractionDigits: 1 })}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Fish */}
          <AnimatePresence>
            {fishList.map(fish => (
              <motion.div
                key={fish.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 2.2, filter: 'brightness(2) blur(8px)' }}
                style={{ left: `${fish.x}%`, top: `${fish.y}%` }}
                className="absolute pointer-events-none z-10"
              >
                <div className={cn(
                  "relative transition-transform duration-500",
                  fish.type === 'boss' ? 'scale-[3.5] drop-shadow-[0_0_30px_rgba(225,185,55,0.7)]' : 
                  fish.type === 'rare' ? 'scale-[2] drop-shadow-[0_0_20px_rgba(168,85,247,0.6)]' :
                  fish.type === 'large' ? 'scale-150' : 'scale-100'
                )}>
                  <span className="text-6xl sm:text-7xl select-none filter drop-shadow-lg">{fish.emoji}</span>
                  <div className={cn(
                    "absolute -top-10 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-xl text-[10px] font-black border backdrop-blur-md shadow-2xl whitespace-nowrap",
                    fish.type === 'boss' ? 'bg-primary text-background border-primary-foreground scale-110' : 'bg-black/80 text-primary border-primary/40'
                  )}>
                    {fish.multiplier}X PAYOUT
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Cannon */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30 pointer-events-none h-40">
             <motion.div 
               animate={{ rotate: rotation }}
               transition={{ type: 'spring', stiffness: 350, damping: 25 }}
               className="relative origin-bottom"
             >
                <motion.div 
                  animate={cannonControls}
                  className="relative"
                >
                  <AnimatePresence>
                    {muzzleFlash && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1.5 }}
                        exit={{ opacity: 0 }}
                        className="absolute -top-16 left-1/2 -translate-x-1/2 z-40"
                      >
                        <Sparkles className="w-16 h-16 text-primary fill-current filter blur-[1px]" />
                        <div className="absolute inset-0 bg-primary/40 rounded-full blur-2xl scale-150" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="w-20 h-48 bg-gradient-to-t from-primary via-primary/90 to-primary-foreground rounded-t-[3rem] border-x-8 border-primary shadow-[0_0_60px_rgba(225,185,55,0.6)] flex items-start justify-center pt-8">
                    <div className="w-10 h-10 bg-black/50 rounded-full border-4 border-white/20 shadow-inner flex items-center justify-center">
                       <Zap className="w-5 h-5 text-primary animate-pulse" />
                    </div>
                  </div>
                </motion.div>
             </motion.div>
             <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-gradient-to-t from-primary to-transparent rounded-full blur-3xl opacity-20" />
          </div>

          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none" />
        </div>

        <div className="px-4 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 frosted-glass p-8 rounded-[3rem] border-white/10 space-y-8 bg-black/50 backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-8">
               <div className="space-y-2 text-center sm:text-left">
                 <h3 className="text-xs font-black text-primary uppercase tracking-[0.4em]">AMMO POWER</h3>
                 <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">MIN 0.1 - MAX 20.0</p>
               </div>
               <div className="flex flex-wrap justify-center items-center gap-3">
                 {[0.1, 0.5, 1, 5, 10, 20].map(amt => (
                   <Button 
                    key={amt} 
                    variant="ghost" 
                    className={cn(
                      "rounded-2xl font-black h-16 px-8 transition-all border-2 text-lg",
                      betAmount === amt ? 'bg-primary text-background border-primary gold-glow scale-105 shadow-[0_0_20px_rgba(225,185,55,0.4)]' : 'border-white/5 text-muted-foreground hover:border-primary/50'
                    )}
                    onClick={(e) => { e.stopPropagation(); setBetAmount(amt); play('bet'); }}
                   >
                     ₹{amt}
                   </Button>
                 ))}
               </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-0 bg-primary/20 rounded-[2.5rem] blur-2xl animate-pulse group-hover:bg-primary/30 transition-all" />
              <div 
                className="relative w-full h-24 rounded-[2.5rem] bg-primary text-background text-2xl font-black gold-glow border-b-8 border-primary-foreground/20 flex items-center justify-center transition-all uppercase tracking-[0.3em] overflow-hidden cursor-default"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full animate-[shimmer_2s_infinite]" />
                🔫 HOLD ON WATER TO SHOOT
              </div>
            </div>
          </div>

          <div className="frosted-glass p-8 rounded-[3rem] border-white/10 flex flex-col justify-between bg-black/50 backdrop-blur-xl">
            <div>
              <h3 className="text-xs font-black text-primary mb-8 flex items-center gap-3 uppercase tracking-[0.4em]">
                <Waves className="w-6 h-6 animate-pulse" /> MASTER COMMANDS
              </h3>
              <div className="space-y-4">
                {tips.slice(0, 3).map((tip, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex gap-4 p-5 rounded-2xl bg-white/5 border border-white/5 text-[11px] font-medium text-muted-foreground leading-relaxed hover:bg-white/10 transition-colors"
                  >
                    <div className="w-2 h-2 bg-primary rounded-full mt-1.5 shrink-0 shadow-[0_0_10px_rgba(225,185,55,1)]" />
                    <p>{tip}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

