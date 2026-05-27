
"use client"

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  TrendingUp, 
  Target, 
  SwatchBook, 
  Swords, 
  Crown, 
  Flame, 
  Plane, 
  Star, 
  Anchor, 
  Sparkles 
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const GAMES = [
  {
    id: 'aviator',
    title: 'AVIATOR',
    subTitle: 'Royal Takeoff',
    icon: Plane,
    color: '#FF4D4D',
    image: PlaceHolderImages.find(img => img.id === 'aviator-hero')?.imageUrl,
    hint: 'FLIGHT',
    path: '/games/aviator',
    isNew: true
  },
  {
    id: 'wingo',
    title: 'Win Go',
    subTitle: 'Guess the number',
    icon: TrendingUp,
    color: '#EAB308',
    image: PlaceHolderImages.find(img => img.id === 'wingo-hero')?.imageUrl,
    hint: 'PREDICTION',
    path: '/games/wingo',
    isHot: true
  },
  {
    id: 'tiger-dragon',
    title: 'TIGER VS DRAGON',
    subTitle: 'Battle Royale',
    icon: Swords,
    color: '#F97316',
    image: PlaceHolderImages.find(img => img.id === 'tiger-dragon-hero')?.imageUrl,
    hint: 'BATTLE',
    path: '/games/tiger-dragon'
  },
  {
    id: 'fortune-spin',
    title: 'FORTUNE SPIN',
    subTitle: 'Jackpot Wheel',
    icon: Target,
    color: '#EAB308',
    image: PlaceHolderImages.find(img => img.id === 'fortune-spin-hero')?.imageUrl,
    hint: 'LUCKY WHEEL',
    path: '/games/fortune-spin'
  },
  {
    id: 'mega-fishing',
    title: 'MEGA FISHING',
    subTitle: 'Deep Sea Hunt',
    icon: Target,
    color: '#0EA5E9',
    image: PlaceHolderImages.find(img => img.id === 'mega-fishing-hero')?.imageUrl,
    hint: 'SHOOTING',
    path: '/games/mega-fishing',
    isRecommended: true
  },
  {
    id: 'teen-patti',
    title: 'TEEN PATTI',
    subTitle: 'Card Master',
    icon: SwatchBook,
    color: '#A855F7',
    image: PlaceHolderImages.find(img => img.id === 'teen-patti-hero')?.imageUrl,
    hint: 'MULTIPLAYER',
    path: '/games/teen-patti'
  }
];

export function GameGrid() {
  return (
    <section className="grid grid-cols-2 lg:grid-cols-3 gap-6 px-4 py-8 max-w-7xl mx-auto">
      {GAMES.map((game, idx) => (
        <motion.div
          key={game.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.05 }}
          whileHover={{ y: -8, scale: 1.02 }}
          className="relative"
        >
          <Link href={game.path}>
            <Card className="group relative overflow-hidden border-2 border-white/5 h-56 sm:h-72 cursor-pointer rounded-[2.5rem] bg-[#0A0A0A] shadow-2xl transition-all duration-500 hover:border-primary/40 hover:shadow-primary/10">
              
              {/* Background Image with optimized overlays */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={game.image || `https://picsum.photos/seed/${game.id}/600/400`}
                  alt={game.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-125 opacity-30 group-hover:opacity-50"
                  data-ai-hint={game.hint}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/20 to-transparent z-10" />
                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Badges and Royal Tags */}
              <div className="absolute top-0 left-0 right-0 p-5 flex justify-between items-start z-30">
                {game.isHot ? (
                   <div className="flex items-center gap-1.5 bg-gradient-to-r from-orange-600 to-red-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-[0_0_20px_rgba(234,88,12,0.5)] animate-pulse">
                     <Flame className="w-3 h-3 fill-current" /> HOT
                   </div>
                ) : game.isNew ? (
                   <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-[0_0_20px_rgba(6,182,212,0.5)]">
                     NEW
                   </div>
                ) : game.isRecommended ? (
                   <div className="bg-gradient-to-r from-purple-600 to-indigo-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
                     TOP
                   </div>
                ) : (
                  <Badge variant="outline" className="text-[9px] border-white/10 bg-black/40 text-muted-foreground font-black tracking-widest px-3 py-1">
                    {game.hint}
                  </Badge>
                )}
              </div>

              {/* Premium Game Flourishes */}
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 group-hover:-translate-y-2 transition-transform duration-500">
                {game.id === 'aviator' && (
                  <motion.div
                    animate={{ x: [0, 8, -8, 0], y: [0, -8, 8, 0], rotate: [-10, 10, -10] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  >
                    <Plane className="w-14 h-14 text-red-500 fill-red-500 drop-shadow-[0_0_25px_rgba(239,68,68,0.8)]" />
                  </motion.div>
                )}

                {game.id === 'wingo' && (
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  >
                    <Crown className="w-12 h-12 text-yellow-500 fill-yellow-500 drop-shadow-[0_0_20px_rgba(234,179,8,0.8)]" />
                  </motion.div>
                )}

                {game.id === 'tiger-dragon' && (
                  <motion.div
                    animate={{ y: [0, -5, 0], rotate: [-5, 5, -5] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  >
                    <Swords className="w-14 h-14 text-orange-500 drop-shadow-[0_0_20px_rgba(249,115,22,0.6)]" />
                  </motion.div>
                )}

                {game.id === 'fortune-spin' && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                  >
                    <Star className="w-14 h-14 text-yellow-400 fill-yellow-400 drop-shadow-[0_0_25px_rgba(234,179,8,0.8)]" />
                  </motion.div>
                )}

                {game.id === 'mega-fishing' && (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], y: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  >
                    <Anchor className="w-14 h-14 text-blue-400 drop-shadow-[0_0_20px_rgba(14,165,233,0.7)]" />
                  </motion.div>
                )}

                {game.id === 'teen-patti' && (
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  >
                    <div className="relative">
                      <SwatchBook className="w-14 h-14 text-purple-500 drop-shadow-[0_0_20px_rgba(168,85,247,0.6)]" />
                      <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-white animate-pulse" />
                    </div>
                  </motion.div>
                )}
              </div>
              
              <CardContent className="relative z-20 h-full flex flex-col justify-end p-8">
                <div className={`flex flex-col ${['wingo', 'aviator', 'fortune-spin', 'tiger-dragon', 'mega-fishing', 'teen-patti'].includes(game.id) ? 'items-center text-center' : 'items-start'}`}>
                  
                  <h3 className="font-headline font-black transition-all duration-300 tracking-tight leading-tight text-3xl text-white group-hover:scale-110">
                    {game.title}
                  </h3>
                  
                  {game.subTitle && (
                    <p className={`text-[10px] font-black uppercase tracking-[0.25em] mt-2 group-hover:text-white transition-colors text-white/50`}>
                      {game.subTitle}
                    </p>
                  )}
                </div>

                {/* Animated Play Button Icon */}
                <div className="absolute bottom-6 right-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-primary text-background flex items-center justify-center shadow-[0_0_30px_rgba(225,185,55,0.4)]">
                    <Play className="w-6 h-6 fill-current" />
                  </div>
                </div>
              </CardContent>

              {/* Premium Glass Reflection Sweep */}
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
            </Card>
          </Link>
        </motion.div>
      ))}
    </section>
  );
}
