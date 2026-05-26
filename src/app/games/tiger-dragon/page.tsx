"use client"

import React, { useState, useEffect } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Info, Swords, Trophy, Timer, Volume2, VolumeX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { playerGameStrategyTips } from '@/ai/flows/player-game-strategy-tips-flow';
import { useAudio } from '@/hooks/use-audio';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type Card = {
  value: number;
  suit: string;
  label: string;
};

const SUITS = ['♠', '♣', '♥', '♦'];
const VALUES = [
  { v: 1, l: 'A' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4' }, 
  { v: 5, l: '5' }, { v: 6, l: '6' }, { v: 7, l: '7' }, { v: 8, l: '8' }, 
  { v: 9, l: '9' }, { v: 10, l: '10' }, { v: 11, l: 'J' }, { v: 12, l: 'Q' }, { v: 13, l: 'K' }
];

export default function TigerDragonPage() {
  const { mainBalance, deductFunds, addFunds } = useWallet();
  const { toast } = useToast();
  const { play, stop, isMuted, toggleMute } = useAudio();
  
  const [gameState, setGameState] = useState<'idle' | 'betting' | 'dealing' | 'result'>('idle');
  const [timeLeft, setTimeLeft] = useState(15);
  const [betAmount, setBetAmount] = useState(10);
  const [selectedSide, setSelectedSide] = useState<'tiger' | 'dragon' | 'tie' | null>(null);
  const [tigerCard, setTigerCard] = useState<Card | null>(null);
  const [dragonCard, setDragonCard] = useState<Card | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [tips, setTips] = useState<string[]>([]);

  const heroImage = PlaceHolderImages.find(img => img.id === 'tiger-dragon-hero');

  useEffect(() => {
    playerGameStrategyTips({ gameName: 'Tiger vs Dragon' }).then(res => setTips(res.tips));
    
    play('bgm', true);
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (gameState === 'idle' || gameState === 'result') {
            startNewRound();
            return 15;
          }
          if (gameState === 'betting') {
            handleDraw();
            return 5;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      stop('bgm');
    };
  }, [gameState, play, stop]);

  const startNewRound = () => {
    setGameState('betting');
    setTigerCard(null);
    setDragonCard(null);
    setSelectedSide(null);
  };

  const getRandomCard = (): Card => {
    const valObj = VALUES[Math.floor(Math.random() * VALUES.length)];
    const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
    return { value: valObj.v, label: valObj.l, suit };
  };

  const handleDraw = () => {
    setGameState('dealing');
    play('deal');
    
    setTimeout(() => {
      const tCard = getRandomCard();
      const dCard = getRandomCard();
      
      setTigerCard(tCard);
      setDragonCard(dCard);
      setGameState('result');

      let result: string;
      if (tCard.value > dCard.value) {
        result = 'T';
        play('tiger_win');
      } else if (dCard.value > tCard.value) {
        result = 'D';
        play('dragon_win');
      } else {
        result = 'Tie';
        play('win'); // Generic win for tie
      }

      if (selectedSide) {
        const isWin = (selectedSide === 'tiger' && result === 'T') || 
                      (selectedSide === 'dragon' && result === 'D') || 
                      (selectedSide === 'tie' && result === 'Tie');

        if (isWin) {
          const multiplier = selectedSide === 'tie' ? 9 : 2;
          const winAmount = betAmount * multiplier;
          addFunds(winAmount, 'win', 'Tiger vs Dragon');
          // General winning chime
          setTimeout(() => play('win'), 500);
          toast({ title: "VICTORY!", description: `₹${winAmount} won on ${selectedSide.toUpperCase()}!` });
        } else {
          play('loss');
          toast({ title: "LOST", variant: "destructive" });
        }
      }

      setHistory(prev => [result, ...prev].slice(0, 12));
    }, 1500);
  };

  const placeBet = (side: 'tiger' | 'dragon' | 'tie') => {
    if (gameState !== 'betting' || timeLeft <= 2) {
      toast({ title: "Betting Locked", variant: "destructive" });
      return;
    }
    
    if (deductFunds(betAmount, 'bet', 'Tiger vs Dragon')) {
      setSelectedSide(side);
      play('bet');
      toast({ title: "Bet Placed", description: `₹${betAmount} on ${side.toUpperCase()}` });
    } else {
      toast({ title: "Insufficient Balance", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-4 max-w-4xl mx-auto space-y-6">
        {/* Game Arena */}
        <div className="relative h-[300px] sm:h-[450px] rounded-3xl bg-[#0A0A0A] border border-white/5 overflow-hidden flex flex-col items-center justify-between p-8">
          {/* Thematic Background */}
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt="Tiger vs Dragon Battle"
              fill
              className="object-cover opacity-20 pointer-events-none"
              data-ai-hint={heroImage.imageHint}
            />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/80 z-0 pointer-events-none" />

          <div className="relative z-10 w-full flex justify-between items-start">
            <Button variant="ghost" size="icon" onClick={toggleMute} className="text-white/40 hover:text-primary backdrop-blur-md bg-white/5 rounded-full">
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </Button>
            
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full">
              <Timer className={`w-4 h-4 ${timeLeft <= 3 ? 'text-destructive animate-pulse' : 'text-primary'}`} />
              <span className={`font-bold text-sm ${timeLeft <= 3 ? 'text-destructive' : 'text-white'}`}>
                {gameState === 'betting' ? `Betting: ${timeLeft}s` : 'Dealing...'}
              </span>
            </div>
          </div>

          {/* Table Surface */}
          <div className="relative z-10 w-full flex justify-between items-center flex-1 max-w-2xl">
            {/* Tiger Side */}
            <div className="flex flex-col items-center gap-4">
              <motion.div 
                animate={tigerCard && tigerCard.value > (dragonCard?.value || 0) ? { scale: [1, 1.2, 1] } : {}}
                className={`text-3xl font-black italic tracking-tighter transition-all duration-300 ${tigerCard && tigerCard.value > (dragonCard?.value || 0) ? 'text-primary drop-shadow-[0_0_20px_rgba(225,185,55,0.8)]' : 'text-muted-foreground'}`}
              >
                TIGER 🐯
              </motion.div>
              <CardDisplay card={tigerCard} side="tiger" />
            </div>

            <div className="flex flex-col items-center gap-2">
              <motion.div
                animate={gameState === 'dealing' ? { rotate: 360 } : {}}
                transition={{ duration: 1, repeat: gameState === 'dealing' ? Infinity : 0 }}
              >
                <Swords className="w-16 h-16 text-primary opacity-30" />
              </motion.div>
              <div className="text-5xl font-black text-white/5 tracking-widest uppercase">BATTLE</div>
            </div>

            {/* Dragon Side */}
            <div className="flex flex-col items-center gap-4">
              <motion.div 
                animate={dragonCard && dragonCard.value > (tigerCard?.value || 0) ? { scale: [1, 1.2, 1] } : {}}
                className={`text-3xl font-black italic tracking-tighter transition-all duration-300 ${dragonCard && dragonCard.value > (tigerCard?.value || 0) ? 'text-accent drop-shadow-[0_0_20px_rgba(244,117,62,0.8)]' : 'text-muted-foreground'}`}
              >
                🐉 DRAGON
              </motion.div>
              <CardDisplay card={dragonCard} side="dragon" />
            </div>
          </div>

          {/* History Strip */}
          <div className="relative z-10 w-full flex gap-2 justify-center mt-4">
            {history.map((h, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${h === 'T' ? 'bg-primary/20 border-primary text-primary shadow-[0_0_5px_rgba(225,185,55,0.4)]' : h === 'D' ? 'bg-accent/20 border-accent text-accent shadow-[0_0_5px_rgba(244,117,62,0.4)]' : 'bg-white/10 border-white/20 text-white'}`}
              >
                {h}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Betting Zones */}
        <div className="grid grid-cols-3 gap-4">
          <BetZone 
            side="tiger" 
            label="TIGER" 
            multiplier="2x" 
            color="bg-primary/10 border-primary/40 text-primary" 
            isActive={selectedSide === 'tiger'}
            onClick={() => placeBet('tiger')}
            disabled={gameState !== 'betting'}
          />
          <BetZone 
            side="tie" 
            label="TIE" 
            multiplier="9x" 
            color="bg-white/5 border-white/10 text-white" 
            isActive={selectedSide === 'tie'}
            onClick={() => placeBet('tie')}
            disabled={gameState !== 'betting'}
          />
          <BetZone 
            side="dragon" 
            label="DRAGON" 
            multiplier="2x" 
            color="bg-accent/10 border-accent/40 text-accent" 
            isActive={selectedSide === 'dragon'}
            onClick={() => placeBet('dragon')}
            disabled={gameState !== 'betting'}
          />
        </div>

        {/* Amount Selection */}
        <div className="frosted-glass p-6 rounded-3xl border-white/10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Select Bet Amount</span>
            <span className="text-primary font-bold text-lg">₹{betAmount}</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[10, 50, 100, 500, 1000, 5000].map(amt => (
              <Button 
                key={amt} 
                variant={betAmount === amt ? 'default' : 'outline'}
                className={`rounded-xl h-12 font-bold transition-all ${betAmount === amt ? 'bg-primary text-background scale-105 gold-glow' : 'border-white/5 hover:border-primary/50'}`}
                onClick={() => setBetAmount(amt)}
              >
                ₹{amt}
              </Button>
            ))}
          </div>
        </div>

        {/* AI Tips */}
        <div className="frosted-glass p-6 rounded-3xl border-white/10">
          <h3 className="text-sm font-bold text-primary mb-4 flex items-center gap-2">
            <Info className="w-4 h-4" /> MASTER STRATEGY
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tips.length > 0 ? tips.map((tip, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-3 items-start p-4 rounded-2xl bg-white/5 border border-white/5"
              >
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">{tip}</p>
              </motion.div>
            )) : (
              <div className="col-span-2 text-center text-xs text-muted-foreground animate-pulse py-8">
                Consulting the Royal Strategy Oracle...
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function CardDisplay({ card, side }: { card: Card | null, side: 'tiger' | 'dragon' }) {
  return (
    <div className="relative w-24 h-36 sm:w-36 sm:h-52 perspective-1000">
      <AnimatePresence mode="wait">
        {!card ? (
          <motion.div 
            key="back"
            initial={{ rotateY: -180, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 180, opacity: 0 }}
            className="absolute inset-0 rounded-xl border-2 border-primary/30 bg-gradient-to-br from-primary/20 via-background to-background flex items-center justify-center shadow-2xl backdrop-blur-sm"
          >
            <div className="w-16 h-16 rounded-full border-2 border-primary/30 flex items-center justify-center bg-black/40">
              <span className="text-primary font-headline font-black text-3xl">R</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="front"
            initial={{ rotateY: 180, scale: 0.8 }}
            animate={{ rotateY: 0, scale: 1 }}
            className={`absolute inset-0 rounded-xl bg-white flex flex-col justify-between p-4 shadow-2xl border-4 ${side === 'tiger' ? 'border-primary' : 'border-accent'}`}
          >
            <div className={`text-2xl sm:text-3xl font-bold flex flex-col items-start ${['♥', '♦'].includes(card.suit) ? 'text-destructive' : 'text-black'}`}>
              {card.label}
              <div className="text-xl -mt-1">{card.suit}</div>
            </div>
            <div className={`text-5xl sm:text-7xl self-center ${['♥', '♦'].includes(card.suit) ? 'text-destructive' : 'text-black opacity-10'}`}>
              {card.suit}
            </div>
            <div className={`text-2xl sm:text-3xl font-bold self-end rotate-180 flex flex-col items-end ${['♥', '♦'].includes(card.suit) ? 'text-destructive' : 'text-black'}`}>
              {card.label}
              <div className="text-xl -mt-1">{card.suit}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BetZone({ side, label, multiplier, color, isActive, onClick, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative h-32 sm:h-44 rounded-3xl border-2 flex flex-col items-center justify-center gap-1 transition-all group overflow-hidden ${color} ${isActive ? 'ring-4 ring-primary/40 border-primary scale-105 shadow-2xl' : 'opacity-60 hover:opacity-100 hover:scale-[1.02]'} ${disabled ? 'cursor-not-allowed grayscale opacity-30' : 'cursor-pointer'}`}
    >
      {isActive && (
        <motion.div 
          layoutId="active-bet" 
          className="absolute inset-0 bg-primary/20 -z-10" 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
        />
      )}
      <div className="text-3xl sm:text-4xl font-black italic tracking-tighter group-hover:scale-110 transition-transform uppercase">{label}</div>
      <div className="text-[10px] font-bold tracking-widest opacity-60 uppercase">{multiplier} PAYOUT</div>
      {isActive && (
        <Badge className="mt-2 bg-primary text-background font-black animate-bounce shadow-lg">BET PLACED</Badge>
      )}
    </button>
  );
}
