import React from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { GameGrid } from '@/components/game-grid';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { TrendingUp, ShieldCheck, Zap, Gift, User } from 'lucide-react';

export default function Home() {
  const banners = PlaceHolderImages.filter(img => img.id === 'casino-banner-1');

  return (
    <div className="min-h-screen bg-background">
      <WalletHeader />
      
      <main className="pb-20">
        {/* Banner Section */}
        <section className="px-4 py-6 max-w-7xl mx-auto">
          <Carousel className="w-full">
            <CarouselContent>
              {[1, 2, 3].map((i) => (
                <CarouselItem key={i}>
                  <div className="relative h-40 sm:h-64 rounded-2xl overflow-hidden border border-white/5 gold-glow">
                    <Image
                      src={banners[0]?.imageUrl || ''}
                      alt="Promotional Banner"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent flex flex-col justify-center p-6 sm:p-10">
                      <span className="text-primary font-bold text-xs sm:text-sm tracking-widest uppercase mb-2">Exclusive Offer</span>
                      <h2 className="font-headline text-2xl sm:text-5xl font-bold text-white mb-4">
                        GET 200% <br /> <span className="text-primary">WELCOME BONUS</span>
                      </h2>
                      <Button className="w-fit bg-primary text-background hover:bg-primary/90 rounded-full px-8 py-6 font-bold shadow-lg shadow-primary/20">
                        DEPOSIT NOW
                      </Button>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </section>

        {/* Features Row */}
        <section className="px-4 max-w-7xl mx-auto grid grid-cols-4 gap-2 mb-8">
          {[
            { label: 'Instant Withdraw', icon: Zap },
            { label: 'Safe & Secure', icon: ShieldCheck },
            { label: '24/7 Support', icon: TrendingUp },
            { label: 'Daily Bonus', icon: Gift },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center justify-center p-3 rounded-xl frosted-glass text-center">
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

        {/* Referral Preview */}
        <section className="px-4 max-w-7xl mx-auto mt-8">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-6 overflow-hidden relative">
            <div className="absolute -right-10 -bottom-10 opacity-10">
              <Gift size={200} className="text-primary rotate-12" />
            </div>
            <div className="relative z-10 text-center sm:text-left">
              <h3 className="font-headline text-2xl font-bold text-primary mb-2">REFER & EARN ₹500</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                Invite your friends to Rongpi Royal and get instant bonus for every referral deposit.
              </p>
            </div>
            <Button variant="default" className="bg-primary text-background rounded-full px-8 font-bold hover:bg-primary/90">
              INVITE NOW
            </Button>
          </div>
        </section>
      </main>

      {/* Bottom Nav Placeholder for mobile feel */}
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