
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
  Dialog as ShadDialog,
  DialogContent as ShadDialogContent,
  DialogHeader as ShadDialogHeader,
  DialogTitle as ShadDialogTitle,
  DialogDescription as ShadDialogDescription,
} from "@/components/ui/dialog";
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { TrendingUp, ShieldCheck, Zap, Gift, User, Trophy, MessageSquare, Send, MessageCircle, Copy, Users, CheckCircle2, Crown, Sparkles } from 'lucide-react';
import { JackpotTimer } from '@/components/jackpot-timer';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';
import { motion } from 'framer-motion';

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
        {/* Premium Brand Greeting */}
        <section className="px-4 py-8 max-w-7xl mx-auto text-center space-y-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.5em] mb-2"
          >
            <Sparkles className="w-3 h-3" /> MASTER SELECTION <Sparkles className="w-3 h-3" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="font-headline text-5xl sm:text-7xl font-black bg-gradient-to-b from-white via-primary to-primary bg-clip-text text-transparent tracking-tighter"
          >
            RONGPI ROYAL
          </motion.h1>
          <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-[0.3em]">
            Where Elite Players Become Legends
          </p>
        </section>

        {/* Banner Section */}
        <section className="px-4 py-2 max-w-7xl mx-auto">
          <Carousel className="w-full">
            <CarouselContent>
              {[1, 2, 3].map((i) => (
                <CarouselItem key={i}>
                  <div className="relative h-56 sm:h-80 rounded-[2.5rem] overflow-hidden border border-white/5 gold-glow shadow-2xl">
                    <Image
                      src={banners[0]?.imageUrl || 'https://picsum.photos/seed/bonus/1200/400'}
                      alt="Promotional Banner"
                      fill
                      className="object-cover opacity-80"
                      data-ai-hint="casino bonus"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent flex flex-col justify-center p-8 sm:p-16">
                      <span className="text-primary font-black text-xs sm:text-sm tracking-[0.4em] uppercase mb-4 flex items-center gap-3">
                        <Crown className="w-5 h-5 drop-shadow-lg" /> 72-Hour Royal Event
                      </span>
                      <h2 className="font-headline text-4xl sm:text-6xl font-black text-white mb-6 leading-none">
                        WIN ₹10,00,000 <br /> <span className="bg-gradient-to-r from-primary to-yellow-200 bg-clip-text text-transparent">GRAND PRIZE</span>
                      </h2>
                      <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                        <Button className="bg-primary text-background hover:bg-primary/90 rounded-2xl px-12 h-14 font-black shadow-xl shadow-primary/20 text-lg transition-transform hover:scale-105 border-b-4 border-primary-foreground/20">
                          JOIN THE BATTLE
                        </Button>
                        <JackpotTimer />
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </section>

        {/* Features Row */}
        <section className="px-4 mt-12 max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Royal Withdraw', icon: Zap, sub: 'Instant Bank Server' },
            { label: 'Encrypted Security', icon: ShieldCheck, sub: 'SSL Level Protection' },
            { label: 'VIP Support', icon: TrendingUp, sub: '24/7 Priority Desk' },
            { label: 'Crown Rewards', icon: Gift, sub: 'Daily Loyalty Bonus' },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center justify-center p-6 rounded-[2rem] frosted-glass text-center border-white/5 hover:border-primary/30 transition-all hover:bg-white/5 group">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xs font-black text-white uppercase tracking-widest mb-1">{item.label}</span>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-tight">{item.sub}</span>
            </div>
          ))}
        </section>

        {/* Game Title Section */}
        <div className="px-4 mt-16 max-w-7xl mx-auto flex items-end justify-between border-b border-white/5 pb-4">
          <div className="space-y-1">
            <h2 className="font-headline text-3xl font-black tracking-tight text-white">ROYAL LOBBY</h2>
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.4em]">Curated High-Stakes Games</p>
          </div>
          <Button variant="link" className="text-primary text-xs font-black uppercase tracking-widest hover:no-underline hover:text-white transition-colors">View All Archive</Button>
        </div>

        <GameGrid />

        {/* Referral & Promo */}
        <section className="px-4 max-w-7xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-10 rounded-[3rem] bg-gradient-to-br from-primary/10 via-background to-background border border-primary/20 flex flex-col items-center sm:items-start justify-between gap-6 overflow-hidden relative shadow-2xl">
            <div className="relative z-10 text-center sm:text-left space-y-3">
              <h3 className="font-headline text-3xl font-black text-primary uppercase tracking-tighter">72H NON-STOP BATTLE</h3>
              <p className="text-muted-foreground text-sm max-w-md leading-relaxed">
                Rise through the ranks of the RONGPI ROYAL global leaderboard. The top champions win bespoke luxury rewards every 72 hours.
              </p>
            </div>
            <Button variant="outline" className="border-primary/40 text-primary rounded-2xl px-12 h-14 font-black hover:bg-primary hover:text-background transition-all shadow-lg text-sm border-b-4">
              VIEW LEADERBOARD
            </Button>
          </div>

          <div className="p-10 rounded-[3rem] bg-gradient-to-br from-accent/10 via-background to-background border border-accent/20 flex flex-col items-center sm:items-start justify-between gap-6 overflow-hidden relative shadow-2xl">
            <div className="relative z-10 text-center sm:text-left space-y-3">
              <h3 className="font-headline text-3xl font-black text-accent uppercase tracking-tighter">REFER & EARN ₹500</h3>
              <p className="text-muted-foreground text-sm max-w-md leading-relaxed">
                Extend the royal invitation. Receive instant credits for every ally who joins and completes their first deposit.
              </p>
            </div>
            <Button 
              onClick={() => setShowInviteDialog(true)}
              className="bg-accent text-background rounded-2xl px-12 h-14 font-black hover:bg-accent/90 shadow-xl shadow-accent/20 text-sm border-b-4 border-accent-foreground/20"
            >
              INVITE NOW
            </Button>
          </div>
        </section>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 frosted-glass border-t border-white/10 flex items-center justify-around z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] px-6">
        <Link href="/" className="flex flex-col items-center gap-1.5 text-primary">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest">Lobby</span>
        </Link>
        <button 
          onClick={() => setShowInviteDialog(true)}
          className="flex flex-col items-center gap-1.5 text-muted-foreground group"
        >
          <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
            <Gift className="w-6 h-6" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest">Bonus</span>
        </button>
        <div className="flex flex-col items-center gap-1.5 text-muted-foreground group">
          <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
            <TrendingUp className="w-6 h-6" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest">History</span>
        </div>
        <Link href="/profile" className="flex flex-col items-center gap-1.5 text-muted-foreground group">
          <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
            <User className="w-6 h-6" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest">Account</span>
        </Link>
      </nav>

      {/* Invite Dialog */}
      <ShadDialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <ShadDialogContent className="frosted-glass border-primary/20 bg-background/95 max-w-md rounded-[3rem] overflow-y-auto max-h-[90vh] p-8 shadow-2xl">
          <ShadDialogHeader className="text-center space-y-2">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-primary/20">
              <Crown className="w-8 h-8 text-primary" />
            </div>
            <ShadDialogTitle className="text-3xl font-headline font-black text-primary uppercase tracking-tighter">Royal Referrals</ShadDialogTitle>
            <ShadDialogDescription className="text-muted-foreground uppercase text-[10px] font-black tracking-[0.4em]">
              Reward: ₹500 Per Ally Joined
            </ShadDialogDescription>
          </ShadDialogHeader>

          {/* User's Own Code */}
          <div className="bg-black/40 p-6 rounded-[2rem] border border-white/5 text-center mt-6 shadow-inner">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] block mb-3">Your Royal Invite Code</span>
            <div className="text-4xl font-black text-primary tracking-[0.3em] drop-shadow-[0_0_15px_rgba(225,185,55,0.4)]">{inviteCode}</div>
            <Button variant="link" size="sm" onClick={copyToClipboard} className="text-[10px] font-black text-primary/60 uppercase tracking-widest mt-2 hover:text-primary">
              <Copy size={12} className="mr-2" /> Copy Invitation Link
            </Button>
          </div>

          {/* Redeem Code Section */}
          <div className="mt-8 p-6 rounded-[2rem] bg-primary/5 border border-primary/10">
            <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] block mb-4 text-center">Received an Invitation?</span>
            <div className="flex gap-3">
              <Input 
                placeholder="ENTER CODE" 
                value={referralCodeInput}
                onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                className="bg-black/40 border-white/10 h-14 text-center font-black tracking-[0.3em] rounded-2xl text-lg focus-visible:ring-primary"
              />
              <Button onClick={handleRedeem} disabled={isRedeeming} className="bg-primary text-background font-black h-14 px-8 rounded-2xl shadow-lg border-b-4 border-primary-foreground/20">
                {isRedeeming ? '...' : 'JOIN'}
              </Button>
            </div>
          </div>

          {/* Share Links */}
          <div className="grid grid-cols-3 gap-4 py-8 border-y border-white/10 my-6">
            <a href={shareLinks.whatsapp} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 group">
              <div className="w-14 h-14 rounded-[1.25rem] bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 group-hover:scale-110 group-hover:bg-green-500/20 transition-all shadow-lg">
                <MessageCircle size={28} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest">WhatsApp</span>
            </a>
            <a href={shareLinks.telegram} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 group">
              <div className="w-14 h-14 rounded-[1.25rem] bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all shadow-lg">
                <Send size={28} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest">Telegram</span>
            </a>
            <a href={shareLinks.sms} className="flex flex-col items-center gap-3 group">
              <div className="w-14 h-14 rounded-[1.25rem] bg-primary/10 flex items-center justify-center text-primary border border-primary/20 group-hover:scale-110 group-hover:bg-primary/20 transition-all shadow-lg">
                <MessageSquare size={28} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest">SMS</span>
            </a>
          </div>

          {/* Referral History */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                <Users size={16} className="text-primary" /> Royal Lineage
              </h4>
              <Badge variant="outline" className="text-[10px] font-black border-primary/30 text-primary px-3 py-1 rounded-full">
                Total Earned: ₹{referralHistory.reduce((acc: number, curr: any) => acc + curr.bonus, 0)}
              </Badge>
            </div>
            
            <div className="space-y-3 max-h-56 overflow-y-auto pr-3 no-scrollbar">
              {referralHistory.length > 0 ? referralHistory.map((ref: any, idx: number) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={idx} 
                  className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-black text-white">{ref.userName}</span>
                    <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Allied Successfully</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-green-500 tracking-tight">+₹{ref.bonus}</span>
                    <CheckCircle2 size={16} className="text-green-500 drop-shadow-sm" />
                  </div>
                </motion.div>
              )) : (
                <div className="text-center py-12 text-[10px] text-muted-foreground uppercase font-black tracking-[0.4em] opacity-30 italic">
                  No allies joined yet
                </div>
              )}
            </div>
          </div>
        </ShadDialogContent>
      </ShadDialog>
    </div>
  );
}
