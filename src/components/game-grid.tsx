
"use client"

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Play, TrendingUp, Zap, Target, SwatchBook, Swords, Crown } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const GAMES = [
  {
    id: 'aviator',
    title: 'AVIATOR',
    icon: Zap,
    color: '#FF4D4D',
    image: PlaceHolderImages.find(img => img.id === 'aviator-hero')?.imageUrl,
    hint: 'CRASH GAME',
    path: '/games/aviator'
  },
  {
    id: 'wingo',
    title: 'Win Go',
    subTitle: 'Guess the number',
    icon: TrendingUp,
    color: '#4ADE80',
    image: PlaceHolderImages.find(img => img.id === 'wingo-hero')?.imageUrl,
    hint: 'PREDICTION',
    path: '/games/wingo',
    isHot: true
  },
  {
    id: 'tiger-dragon',
    title: 'TIGER VS DRAGON',
    icon: Swords,
    color: '#FB923C',
    image: PlaceHolderImages.find(img => img.id === 'tiger-dragon-hero')?.imageUrl,
    hint: 'BATTLE',
    path: '/games/tiger-dragon'
  },
  {
    id: 'fortune-spin',
    title: 'FORTUNE SPIN',
    icon: Target,
    color: '#E1B937',
    image: PlaceHolderImages.find(img => img.id === 'fortune-spin-hero')?.imageUrl,
    hint: 'LUCKY WHEEL',
    path: '/games/fortune-spin'
  },
  {
    id: 'mega-fishing',
    title: 'MEGA FISHING',
    icon: Target,
    color: '#38BDF8',
    image: PlaceHolderImages.find(img => img.id === 'mega-fishing-hero')?.imageUrl,
    hint: 'SHOOTING',
    path: '/games/mega-fishing'
  },
  {
    id: 'teen-patti',
    title: 'TEEN PATTI',
    icon: SwatchBook,
    color: '#A855F7',
    image: PlaceHolderImages.find(img => img.id === 'teen-patti-hero')?.imageUrl,
    hint: 'MULTIPLAYER',
    path: '/games/teen-patti'
  }
];

export function GameGrid() {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-4 py-8 max-w-7xl mx-auto">
      {GAMES.map((game, idx) => (
        <motion.div
          key={game.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ y: -5 }}
        >
          <Link href={game.path}>
            <Card className="group relative overflow-hidden frosted-glass border-white/5 h-48 sm:h-64 cursor-pointer rounded-[2rem]">
              <div className="absolute inset-0 z-0">
                <Image
                  src={game.image || `https://picsum.photos/seed/${game.id}/600/400`}
                  alt={game.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110 opacity-40 group-hover:opacity-60"
                  data-ai-hint={game.id === 'wingo' ? 'lottery balls' : game.hint}
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent z-10" />
              
              {/* HOT Badge */}
              {game.isHot && (
                <div className="absolute top-0 right-0 z-30">
                  <div className="bg-gradient-to-l from-orange-600 to-orange-400 text-white text-[10px] font-black px-4 py-1 rounded-bl-2xl uppercase tracking-widest shadow-lg">
                    HOT
                  </div>
                </div>
              )}

              {/* Crown for Wingo */}
              {game.id === 'wingo' && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30">
                  <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.6)]" />
                </div>
              )}
              
              <CardContent className="relative z-20 h-full flex flex-col justify-end p-6">
                <div className={`flex flex-col ${game.id === 'wingo' ? 'items-center text-center' : 'items-start'}`}>
                  {game.id !== 'wingo' && (
                    <Badge variant="outline" className="mb-2 text-[10px] border-primary/20 bg-primary/5 text-primary">
                      {game.hint}
                    </Badge>
                  )}
                  
                  <h3 className={`font-headline font-bold transition-colors ${game.id === 'wingo' ? 'text-2xl text-yellow-500' : 'text-lg sm:text-2xl text-white group-hover:text-primary'}`}>
                    {game.title}
                  </h3>
                  
                  {game.subTitle && (
                    <p className="text-[11px] font-bold text-white/80 uppercase tracking-tight mt-1">
                      {game.subTitle}
                    </p>
                  )}
                </div>

                {game.id !== 'wingo' && (
                  <div className="absolute bottom-6 right-6 w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-background transition-all">
                    <Play className="w-5 h-5 fill-current" />
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      ))}
    </section>
  );
}
