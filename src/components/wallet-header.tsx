
"use client"

import React from 'react';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { Wallet, Plus, ArrowUpRight, Bell, Crown, User } from 'lucide-react';
import Link from 'next/link';

export function WalletHeader() {
  const { mainBalance, vipLevel } = useWallet();

  return (
    <header className="sticky top-0 z-50 w-full frosted-glass border-b border-white/5 py-3 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center gold-glow">
            <span className="text-background font-headline font-bold text-xl">R</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="font-headline text-lg font-bold text-primary leading-tight">RONGPI</h1>
            <p className="text-[10px] text-primary/60 tracking-widest uppercase">Royal Betting</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4 flex-1 justify-end">
          <div className="flex items-center bg-background/50 border border-white/5 rounded-full pl-3 pr-1 py-1 gap-3">
            <div className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-primary" />
              <span className="font-bold text-sm">₹{mainBalance.toLocaleString()}</span>
            </div>
            <Link href="/wallet/deposit">
              <Button size="icon" variant="default" className="w-7 h-7 rounded-full bg-primary text-background hover:bg-primary/90">
                <Plus className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/vip">
              <div className="flex flex-col items-center">
                <Crown className="w-5 h-5 text-primary" />
                <span className="text-[8px] font-bold text-primary">Lvl {vipLevel}</span>
              </div>
            </Link>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
              <Bell className="w-5 h-5" />
            </Button>
            <Link href="/profile">
              <div className="w-9 h-9 rounded-full bg-secondary border border-white/10 flex items-center justify-center overflow-hidden">
                <User className="w-5 h-5 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
