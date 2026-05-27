
"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Info, Trophy, Timer, Volume2, VolumeX, Swords, Spade, Heart, Club, Diamond } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

type Card = {
  value: number;
  suit: string;
  label: string;
};

const SUITS = ['♠', '♥', '♣', '♦'];
const VALUES = [
  { v: 14, l: 'A' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4' }, 
  { v: 5, l: '5' }, { v: 6, l: '6' }, { v: 7, l: '7' }, { v: 8, l: '8' }, 
  { v: 9, l: '9' }, { v: 10, l: '10' }, { v: 11, l: 'J' }, { v: 12, l: 'Q' }, { v: 13, l: 'K' }
];

const HAND_RANKS = {
  TRAIL: 6,
  PURE_SEQUENCE: 5,
  SEQUENCE: 4,
  COLOR: 3,
  PAIR: 2,
  HIGH_CARD: 1
};

export default function TeenPattiPage() {
  const { deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [gameState, setGameState] = useState<'idle' | 'dealing' | 'result'>('idle');
  const [betAmount, setBetAmount] = useState(10);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [history, setHistory] = useState<('W' | 'L' | 'T')[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  const heroImage = PlaceHolderImages.find(img => img.id === 'teen-patti-hero');

  useEffect(() => {
    setIsMounted(true);
    playerGameStrategyTips({ gameName: 'Teen Patti' }).then(res => setTips(res.tips));
    play('bgm', true);
    return () => {
      stop('bgm');
    };
  }, [play, stop]);

  const getRandomCard = (exclude: Card[] = []): Card => {
    let card: Card;
    do {
      const valObj = VALUES[Math.floor(Math.random() * VALUES.length)];
      const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
      card = { value: valObj.v, label: valObj.l, suit };
    } while (exclude.some(c => c.value === card.value && c.suit === card.suit));
    return card;
  };

  const getHandRank = (hand: Card[]) => {
    const values = hand.map(c => c.value).sort((a, b) => a - b);
    const suits = hand.map(c => c.suit);
    
    // Trail
    if (values[0] === values[2]) return { rank: HAND_RANKS.TRAIL, name: 'TRAIL' };
    
    // Check sequences
    const isSequence = (values[2] - values[0] === 2 && values[1] - values[0] === 1) || 
                       (values[0] === 2 && values[1] === 3 && values[2] === 14); // A-2-3
    const isPure = isSequence && suits[0] === suits[1] && suits[1] === suits[2];
    
    if (isPure) return { rank: HAND_RANKS.PURE_SEQUENCE, name: 'PURE SEQUENCE' };
    if (isSequence) return { rank: HAND_RANKS.SEQUENCE, name: 'SEQUENCE' };
    
    // Color
    if (suits[0] === suits[1] && suits[1] === suits[2]) return { rank: HAND_RANKS.COLOR, name: 'COLOR' };
    
    // Pair
    if (values[0] === values[1] || values[1] === values[2]) return { rank: HAND_RANKS.PAIR, name: 'PAIR' };
    
    return { rank: HAND_RANKS.HIGH_CARD, name: 'HIGH CARD' };
  };

  const compareHands = (pHand: Card[], dHand: Card[]) => {
    const pInfo = getHandRank(pHand);
    const dInfo = getHandRank(dHand);
    
    if (pInfo.rank > dInfo.rank) return 'W';
    if (dInfo.rank > pInfo.rank) return 'L';
    
    // Tie breaker (high card)
    const pVals = pHand.map(c => c.value).sort((a, b) => b - a);
    const dVals = dHand.map(c => c.value).sort((a, b) => b - a);
    
    for (let i = 0; i < 3; i++) {
      if (pVals[i] > dVals[i]) return 'W';
      if (dVals[i] > pVals[i]) return 'L';
    }
    
    return 'T';
  };

  const startGame = () => {
    if (gameState === 'dealing') return;
    
    if (deductFunds(betAmount, 'bet', 'Teen Patti')) {
      setGameState('dealing');
      setPlayerHand([]);
      setDealerHand([]);
      play('bet');
      play('deal');
      
      const p1 = getRandomCard();
      const p2 = getRandomCard([p1]);
      const p3 = getRandomCard([p1, p2]);
      const d1 = getRandomCard([p1, p2, p3]);
      const d2 = getRandomCard([p1, p2, p3, d1]);
      const d3 = getRandomCard([p1, p2, p3, d1, d2]);

      setTimeout(() => {
        setPlayerHand([p1, p2, p3]);
        setDealerHand([d1, d2, d3]);
        setGameState('result');
        
        const res = compareHands([p1, p2, p3], [d1, d2, d3]);
        setHistory(prev => [res, ...prev].slice(0, 10));

        if (res === 'W') {
          const win = betAmount * 1.95;
          addFunds(win, 'win', 'Teen Patti');
          play('win');
          toast({ title: "ROYAL VICTORY!", description: `Won ₹${win.toFixed(2)} with ${getHandRank([p1, p2, p3]).name}` });
        } else if (res === 'T') {
          addFunds(betAmount, 'win', 'Teen Patti');
          toast({ title: "TIE", description: "Wager returned." });
        } else {
          play('loss');
          toast({ title: "DEALER WINS", variant: "destructive" });
        }
      }, 1500);
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-4 max-w-5xl mx-auto space-y-6">
        <div className="relative h-[400px] sm:h-[500px] rounded-[3rem] bg-[#0A1F0A] border-4 border-[#3D2B1F] overflow-hidden flex flex-col items-center justify-between p-8 shadow-[0_0_100px_rgba(0,0,0,0.8)_inset]">
          {/* Table Background */}
          <div className="absolute inset-0 z-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-400/20 via-transparent to-transparent" />
          {heroImage && (
             <Image src={heroImage.imageUrl} alt="Teen Patti Table" fill className="object-cover opacity-10 pointer-events-none" />
          )}

          <div className="relative z-10 w-full flex justify-between items-start">
             <Button variant="ghost" size="icon" onClick={toggleMute} className="text-white/40 hover:text-primary backdrop-blur-md bg-white/5 rounded-full">
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </Button>
            <div className="flex gap-2">
              {history.map((h, i) => (
                <div key={i} className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border",
                  h === 'W' ? 'bg-primary/20 border-primary text-primary' : h === 'L' ? 'bg-destructive/20 border-destructive text-destructive' : 'bg-white/10 border-white/20 text-white'
                )}>
                  {h}
                </div>
              ))}
            </div>
          </div>

          {/* Dealer Hand */}
          <div className="relative z-10 flex flex-col items-center gap-4">
             <div className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">ROYAL DEALER</div>
             <div className="flex gap-4">
                <HandDisplay cards={dealerHand} isHidden={gameState === 'dealing'} />
             </div>
             {dealerHand.length > 0 && gameState === 'result' && (
               <Badge className="bg-destructive text-white border-destructive shadow-lg uppercase font-black text-[10px]">
                 {getHandRank(dealerHand).name}
               </Badge>
             )}
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
             <Swords className="w-64 h-64 text-primary" />
          </div>

          {/* Player Hand */}
          <div className="relative z-10 flex flex-col items-center gap-4">
             {playerHand.length > 0 && gameState === 'result' && (
               <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                 <Badge className="bg-primary text-background border-primary gold-glow uppercase font-black text-xs py-1 px-4 mb-2">
                   {getHandRank(playerHand).name}
                 </Badge>
               </motion.div>
             )}
             <div className="flex gap-4 scale-110">
                <HandDisplay cards={playerHand} isHidden={gameState === 'dealing'} />
             </div>
             <div className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">YOUR HAND</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="lg:col-span-2 frosted-glass p-8 rounded-[3rem] border-white/10 space-y-8 bg-black/40">
              <div className="flex items-center justify-between">
                 <div className="space-y-1">
                    <h3 className="text-xs font-black text-primary uppercase tracking-[0.3em]">ANTE WAGER</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Select your entry amount</p>
                 </div>
                 <div className="flex flex-wrap gap-2 justify-end">
                    {[10, 50, 100, 500, 1000, 5000].map(amt => (
                      <Button 
                        key={amt} 
                        variant="ghost" 
                        onClick={() => { setBetAmount(amt); play('bet'); }}
                        className={cn(
                          "rounded-xl font-black transition-all border-2",
                          betAmount === amt ? 'bg-primary text-background border-primary scale-105 gold-glow' : 'border-white/5 text-muted-foreground hover:border-primary/40'
                        )}
                      >
                        ₹{amt}
                      </Button>
                    ))}
                 </div>
              </div>
              
              <Button 
                onClick={startGame} 
                disabled={gameState === 'dealing'}
                className="w-full h-20 rounded-[2rem] bg-primary text-background text-2xl font-black gold-glow border-b-8 border-primary-foreground/20 hover:scale-[1.01] active:translate-y-1 transition-all uppercase tracking-[0.2em]"
              >
                {gameState === 'dealing' ? 'DEALING...' : 'PLAY HAND'}
              </Button>
           </div>

           <div className="frosted-glass p-8 rounded-[3rem] border-white/10 bg-black/40">
              <h3 className="text-xs font-black text-primary mb-6 flex items-center gap-2 uppercase tracking-[0.3em]">
                <Info className="w-4 h-4" /> STRATEGY GUIDE
              </h3>
              <div className="space-y-4">
                {tips.slice(0, 3).map((tip, i) => (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} key={i} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 text-[11px] font-medium text-muted-foreground leading-relaxed">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0" />
                    <p>{tip}</p>
                  </motion.div>
                ))}
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}

function HandDisplay({ cards, isHidden }: { cards: Card[], isHidden: boolean }) {
  if (cards.length === 0) {
    return (
      <div className="flex gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="w-20 h-28 sm:w-28 sm:h-40 rounded-xl border-2 border-white/5 bg-black/20 backdrop-blur-sm animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={`${card.value}-${card.suit}`}
          initial={{ y: 50, opacity: 0, rotateY: 180 }}
          animate={{ y: 0, opacity: 1, rotateY: isHidden ? 180 : 0 }}
          transition={{ delay: i * 0.2 }}
          className="w-20 h-28 sm:w-28 sm:h-40 relative perspective-1000"
        >
          <AnimatePresence mode="wait">
            {isHidden ? (
              <motion.div key="back" className="absolute inset-0 rounded-xl border-2 border-primary/30 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] flex items-center justify-center shadow-2xl overflow-hidden">
                <div className="w-12 h-12 rounded-full border border-primary/20 flex items-center justify-center opacity-20">
                  <Swords className="w-6 h-6 text-primary" />
                </div>
                <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(225,185,55,0.05)_10px,rgba(225,185,55,0.05)_20px)]" />
              </motion.div>
            ) : (
              <motion.div 
                key="front"
                className="absolute inset-0 rounded-xl bg-white flex flex-col justify-between p-3 shadow-2xl"
              >
                <div className={cn("text-xl font-bold flex flex-col items-start leading-none", ['♥', '♦'].includes(card.suit) ? 'text-destructive' : 'text-black')}>
                  {card.label}
                  <span className="text-sm mt-0.5">{card.suit}</span>
                </div>
                <div className={cn("text-4xl self-center", ['♥', '♦'].includes(card.suit) ? 'text-destructive' : 'text-black opacity-10')}>
                  {card.suit}
                </div>
                <div className={cn("text-xl font-bold self-end rotate-180 flex flex-col items-end leading-none", ['♥', '♦'].includes(card.suit) ? 'text-destructive' : 'text-black')}>
                  {card.label}
                  <span className="text-sm mt-0.5">{card.suit}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
