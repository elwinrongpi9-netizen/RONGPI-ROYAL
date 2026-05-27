
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { GameGrid } from '@/components/game-grid';
import { Button } from '@/components/ui/button';
import { useWallet } from '@/lib/wallet-context';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/Dialog"; // Assuming this was meant to be from "@/components/ui/dialog" but standard study apps use separate paths
import {
  Dialog as ShadDialog,
  DialogContent as ShadDialogContent,
  DialogHeader as ShadDialogHeader,
  DialogTitle as ShadDialogTitle,
  DialogDescription as ShadDialogDescription,
} from "@/components/ui/dialog";
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { TrendingUp, ShieldCheck, Zap, Gift, User, Trophy, MessageSquare, Send, MessageCircle, Copy, Users, CheckCircle2 } from 'lucide-react';
import { JackpotTimer } from '@/components/jackpot-timer';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function Home() {
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [isRedeeming, setIsRedeeming] = useState(false);
  
  const { inviteCode, referralHistory, processReferral } = useWallet();
  const banners = PlaceHolderImages.filter(img => img.id === 'casino-banner-1');

  const shareUrl = "https://rongpi-betting.web.app";
  const shareMessage = `Join me on RONGPI ROYAL casino! Use my exclusive invite code: ${inviteCode} to get a ₹500 bonus on your first deposit. Play Aviator, Wingo, and more. Register here: ${shareUrl}`;

  const shareLinks = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(shareMessage)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareMessage)}`,
    sms: `sms:?body=${encodeURIComponent(shareMessage)}`
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareMessage);
    toast({
      title: "Invitation Copied!",
      description: "You can now paste it to your friends.",
    });
  };

  const handleRedeem = async () => {
    setIsRedeeming(true);
    const result = await processReferral(referralCodeInput);
    if (result.success) {
      toast({ title: "Success!", description: result.message });
      setReferralCodeInput('');
    } else {
      toast({ title: "Error", description: result.message, variant: "destructive" });
    }
    setIsRedeeming(false);
  };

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
            <Button 
              onClick={() => setShowInviteDialog(true)}
              className="bg-accent text-background rounded-full px-8 font-bold hover:bg-accent/90"
            >
              INVITE NOW
            </Button>
          </div>
        </section>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 frosted-glass border-t border-white/5 flex items-center justify-around z-50">
        <Link href="/" className="flex flex-col items-center gap-1 text-primary">
          <Zap className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Games</span>
        </Link>
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <Gift className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Bonus</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <TrendingUp className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Activity</span>
        </div>
        <Link href="/profile" className="flex flex-col items-center gap-1 text-muted-foreground">
          <User className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase">Account</span>
        </Link>
      </nav>

      {/* Invite Dialog */}
      <ShadDialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <ShadDialogContent className="frosted-glass border-primary/20 bg-background/95 max-w-md rounded-[2rem] overflow-y-auto max-h-[90vh]">
          <ShadDialogHeader className="text-center">
            <ShadDialogTitle className="text-2xl font-headline font-bold text-primary uppercase">Royal Referrals</ShadDialogTitle>
            <ShadDialogDescription className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
              Earn ₹500 for every friend who joins
            </ShadDialogDescription>
          </ShadDialogHeader>

          {/* User's Own Code */}
          <div className="bg-black/20 p-4 rounded-2xl border border-white/5 text-center mt-4">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Your Unique Invite Code</span>
            <div className="text-3xl font-black text-primary tracking-[0.2em]">{inviteCode}</div>
            <Button variant="link" size="sm" onClick={copyToClipboard} className="text-[10px] font-bold text-primary/60 uppercase">
              <Copy size={12} className="mr-1" /> Copy Link
            </Button>
          </div>

          {/* Redeem Code Section */}
          <div className="mt-6 p-4 rounded-2xl bg-primary/5 border border-primary/10">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest block mb-2">Have a code? Redeem Now</span>
            <div className="flex gap-2">
              <Input 
                placeholder="ENTER CODE" 
                value={referralCodeInput}
                onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                className="bg-black/20 border-white/10 text-center font-bold tracking-widest"
              />
              <Button onClick={handleRedeem} disabled={isRedeeming} className="bg-primary text-background font-bold">
                {isRedeeming ? '...' : 'JOIN'}
              </Button>
            </div>
          </div>

          {/* Share Links */}
          <div className="grid grid-cols-3 gap-4 py-6 border-y border-white/5 my-4">
            <a href={shareLinks.whatsapp} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center text-green-500 border border-green-500/20 group-hover:scale-110 transition-all">
                <MessageCircle size={24} />
              </div>
              <span className="text-[9px] font-bold uppercase">WhatsApp</span>
            </a>
            <a href={shareLinks.telegram} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-500 border border-blue-500/20 group-hover:scale-110 transition-all">
                <Send size={24} />
              </div>
              <span className="text-[9px] font-bold uppercase">Telegram</span>
            </a>
            <a href={shareLinks.sms} className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/20 group-hover:scale-110 transition-all">
                <MessageSquare size={24} />
              </div>
              <span className="text-[9px] font-bold uppercase">SMS</span>
            </a>
          </div>

          {/* Referral History */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Users size={14} className="text-primary" /> Referral History
              </h4>
              <Badge variant="outline" className="text-[9px] border-primary/20 text-primary">
                Total Earned: ₹{referralHistory.reduce((acc: number, curr: any) => acc + curr.bonus, 0)}
              </Badge>
            </div>
            
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {referralHistory.length > 0 ? referralHistory.map((ref: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white">{ref.userName}</span>
                    <span className="text-[9px] text-muted-foreground uppercase">Joined Successfully</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-green-500">+₹{ref.bonus}</span>
                    <CheckCircle2 size={12} className="text-green-500" />
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-[10px] text-muted-foreground uppercase font-bold tracking-widest opacity-40">
                  No referrals yet. Start sharing!
                </div>
              )}
            </div>
          </div>
        </ShadDialogContent>
      </ShadDialog>
    </div>
  );
}
