
"use client"

import React, { useState, useEffect } from 'react';
import { Timer, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

export function JackpotTimer() {
  const [timeLeft, setTimeLeft] = useState({
    hours: 71,
    minutes: 59,
    seconds: 59
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { hours, minutes, seconds } = prev;
        
        if (seconds > 0) {
          seconds--;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes--;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours--;
            } else {
              // Reset to 72 for demo purposes
              hours = 71;
            }
          }
        }
        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-4 bg-primary/10 border border-primary/20 p-4 rounded-2xl">
      <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center gold-glow shrink-0">
        <Trophy className="text-background w-6 h-6" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">72-Hour Mega Jackpot</p>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <span className="text-xl font-black text-white leading-none">{timeLeft.hours.toString().padStart(2, '0')}</span>
            <span className="text-[8px] uppercase text-muted-foreground">Hrs</span>
          </div>
          <span className="text-xl font-black text-primary mb-2">:</span>
          <div className="flex flex-col items-center">
            <span className="text-xl font-black text-white leading-none">{timeLeft.minutes.toString().padStart(2, '0')}</span>
            <span className="text-[8px] uppercase text-muted-foreground">Min</span>
          </div>
          <span className="text-xl font-black text-primary mb-2">:</span>
          <div className="flex flex-col items-center">
            <span className="text-xl font-black text-white leading-none">{timeLeft.seconds.toString().padStart(2, '0')}</span>
            <span className="text-[8px] uppercase text-muted-foreground">Sec</span>
          </div>
        </div>
      </div>
    </div>
  );
}
