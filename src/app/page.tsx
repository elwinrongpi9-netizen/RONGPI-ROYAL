
import React from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { GameGrid } from '@/components/game-grid';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { TrendingUp, ShieldCheck, Zap, Gift, User, Trophy } from 'lucide-react';
import { JackpotTimer } from '@/components/jackpot-timer';

export default function Home() {
  const banners = PlaceHolderImages.filter(img => img.id === 'casino-banner-1');

  return (
    <div className="min-h-screen bg-background">
      <WalletHeader />
      
      <main className="pb-24">
        {/* Banner Section */}
        <section className="px-4 py-6 max-w-7xl mx-auto">
          <Carousel className="w-full">
            <CarouselContent>
              {[1, 2, 3].map((i) => (
                <CarouselItem key={i}>
                  <div className="relative h-48 sm:h-72 rounded-2xl overflow-hidden border border-white/5 gold-glow">
                    <Image
                      src={banners[0]?.imageUrl || 'https://picsum.photos/seed/bonus/1200/400'}
                      alt="Promotional Banner"
                      fill
                      className="object-cover"
                      data-ai-hint="casino bonus"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent flex flex-col justify-center p-6 sm:p-12">
                      <span className="text-primary font-bold text-xs sm:text-sm tracking-widest uppercase mb-2 flex items-center gap-2">
                        <Trophy className="w-4 h-4" /> 72-Hour Mega Event
                      </span>
                      <h2 className="font-headline text-3xl sm:text-5xl font-bold text-white mb-4 leading-tight">
                        WIN ₹10,00,000 <br /> <span className="text-primary">GRAND PRIZE</span>
                      </h2>
                      <div className="flex gap-4">
                        <Button className="bg-primary text-background hover:bg-primary/90 rounded-full px-8 h-12 font-bold shadow-lg shadow-primary/20">
                          JOIN NOW
                        </Button>
                        <div className="hidden sm:block">
                          <JackpotTimer />
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </section>

        {/* Mobile Jackpot Timer */}
        <div className="sm:hidden px-4 mb-6">
          <JackpotTimer />
        </div>

        {/* Features Row */}
        <section className="px-4 max-w-7xl mx-auto grid grid-cols-4 gap-2 mb-8">
          {[
            { label: 'Instant Withdraw', icon: Zap },
            { label: 'Safe & Secure', icon: ShieldCheck },
            { label: '24/7 Support', icon: TrendingUp },
            { label: 'Daily Bonus', icon: Gift },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center justify-center p-3 rounded-xl frosted-glass text-center border-white/5 hover:border-primary/20 transition-colors">
              <item.icon className="w-5 h-5 text-primary mb-1" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase">{item.label}</span>
            </div>
          ))}
        </section>

        {/* Game Title Section */}
        <div className="px-4 max-w-7xl mx-auto flex items-center justify-between">
          <h2 className="font-headline text-2xl font-bold border-l-4 border-primary pl-3">POPULAR GAMES</h2>
          <Button variant="link" className="text-primary text-sm font-bold">View All</Button>
        </div>

        <GameGrid />

        {/* Referral & 72 Hour Running Promo */}
        <section className="px-4 max-w-7xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/20 flex flex-col items-center sm:items-start justify-between gap-4 overflow-hidden relative">
            <div className="relative z-10 text-center sm:text-left">
              <h3 className="font-headline text-2xl font-bold text-primary mb-2 uppercase tracking-tighter">72H Non-Stop Battle</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                Keep playing to climb the global leaderboard. The top 10 players every 72 hours win exclusive luxury rewards.
              </p>
            </div>
            <Button variant="outline" className="border-primary text-primary rounded-full px-8 font-bold hover:bg-primary hover:text-background transition-all">
              LEADERBOARD
            </Button>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-accent/10 via-background to-background border border-accent/20 flex flex-col items-center sm:items-start justify-between gap-4 overflow-hidden relative">
            <div className="relative z-10 text-center sm:text-left">
              <h3 className="font-headline text-2xl font-bold text-accent mb-2">REFER & EARN ₹500</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                Invite your friends to Rongpi Royal and get instant bonus for every referral deposit.
              </p>
            </div>
            <Button className="bg-accent text-background rounded-full px-8 font-bold hover:bg-accent/90">
              INVITE NOW
            </Button>
          </div>
        </section>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 frosted-glass border-t border-white/5 flex items-center justify-around z-50">
        <div className="flex flex-col items-center gap-1 text-primary">
          <Zap className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Games</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <Gift className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Bonus</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <TrendingUp className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Activity</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <User className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Account</span>
        </div>
      </nav>
    </div>
  );
}
