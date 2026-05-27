
"use client"

import React from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  User, 
  Wallet, 
  ArrowDownToLine, 
  Plus, 
  Settings, 
  Shield, 
  History,
  LogOut,
  ChevronRight,
  Crown,
  Share2,
  Fingerprint,
  Zap,
  ShieldCheck,
  TrendingUp,
  Gift
} from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { mainBalance, vipLevel, inviteCode, numericId } = useWallet();

  return (
    <div className="min-h-screen bg-background pb-32">
      <WalletHeader />
      
      <main className="p-4 max-w-lg mx-auto space-y-6">
        {/* Profile Header */}
        <div className="flex flex-col items-center py-8">
          <div className="w-24 h-24 rounded-full bg-secondary border-4 border-primary/20 flex items-center justify-center mb-4 relative">
            <User size={48} className="text-muted-foreground" />
            <div className="absolute -bottom-1 -right-1 bg-primary text-background p-1.5 rounded-full gold-glow">
              <Crown size={16} />
            </div>
          </div>
          <h2 className="text-2xl font-headline font-bold text-white uppercase tracking-tight">Royal Player</h2>
          <div className="flex flex-col items-center gap-1 mt-1">
             <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">VIP Level {vipLevel}</p>
             {numericId && (
               <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                 <Fingerprint size={10} className="text-primary" />
                 <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">UID: {numericId}</span>
               </div>
             )}
          </div>
        </div>

        {/* Balance Card */}
        <Card className="frosted-glass border-primary/20 bg-primary/5 overflow-hidden rounded-[2rem]">
          <CardContent className="p-8">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Available Balance</span>
              <Wallet className="w-4 h-4 text-primary" />
            </div>
            <div className="text-5xl font-black text-white mb-8 tracking-tighter">₹{mainBalance.toLocaleString()}</div>
            <div className="grid grid-cols-2 gap-4">
              <Link href="/wallet/deposit" className="w-full">
                <Button className="w-full bg-primary text-background font-black h-14 rounded-2xl gold-glow border-b-4 border-primary-foreground/20">
                  <Plus className="mr-2 w-5 h-5" /> DEPOSIT
                </Button>
              </Link>
              <Link href="/wallet/withdraw" className="w-full">
                <Button variant="outline" className="w-full border-primary/40 text-primary font-black h-14 rounded-2xl hover:bg-primary/10 border-b-4">
                  <ArrowDownToLine className="mr-2 w-5 h-5" /> WITHDRAW
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Features Row - Moved from Home */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Royal Withdraw', icon: Zap, sub: 'Instant Bank Server' },
            { label: 'Encrypted Security', icon: ShieldCheck, sub: 'SSL Level Protection' },
            { label: 'VIP Support', icon: TrendingUp, sub: '24/7 Priority Desk' },
            { label: 'Crown Rewards', icon: Gift, sub: 'Daily Loyalty Bonus' },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center justify-center p-6 rounded-[2rem] frosted-glass text-center border-white/5 hover:border-primary/30 transition-all hover:bg-white/5 group">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <item.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-[10px] font-black text-white uppercase tracking-widest mb-1">{item.label}</span>
              <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">{item.sub}</span>
            </div>
          ))}
        </div>

        {/* Invite Code Quick Link */}
        <div className="p-6 rounded-2xl bg-secondary/30 border border-white/5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">My Invite Code</span>
            <span className="text-xl font-black text-primary tracking-[0.2em]">{inviteCode}</span>
          </div>
          <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/10">
            <Share2 size={20} />
          </Button>
        </div>

        {/* Account Options */}
        <div className="space-y-3">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] ml-2 block mb-2">Account Management</label>
          
          <ProfileAction 
            icon={ArrowDownToLine} 
            label="Withdrawal Records" 
            href="/wallet/withdraw" 
          />
          <ProfileAction 
            icon={History} 
            label="Transaction History" 
            href="/wallet/history" 
          />
          <ProfileAction 
            icon={Shield} 
            label="Security & Privacy" 
            href="/settings" 
          />
          <ProfileAction 
            icon={Settings} 
            label="App Preferences" 
            href="/settings" 
          />
        </div>

        {/* Logout */}
        <Button variant="ghost" className="w-full h-16 rounded-2xl text-destructive hover:bg-destructive/10 hover:text-destructive font-black uppercase tracking-widest text-xs mt-4">
          <LogOut className="mr-2 w-5 h-5" /> Logout Session
        </Button>
      </main>
    </div>
  );
}

function ProfileAction({ icon: Icon, label, href }: { icon: any, label: string, href: string }) {
  return (
    <Link href={href}>
      <div className="w-full flex items-center justify-between p-5 rounded-2xl frosted-glass border-white/5 hover:border-primary/40 transition-all active:scale-[0.98]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-primary border border-white/5">
            <Icon size={24} />
          </div>
          <span className="text-sm font-bold text-white uppercase tracking-tight">{label}</span>
        </div>
        <ChevronRight className="text-muted-foreground w-6 h-6" />
      </div>
    </Link>
  );
}
