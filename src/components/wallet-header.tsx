
"use client"

import React from 'react';
import { useWallet } from '@/lib/wallet-context';
import { Button } from '@/components/ui/button';
import { 
  Wallet, 
  Plus, 
  ArrowDownToLine,
  Bell, 
  Crown, 
  User 
} from 'lucide-react';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function WalletHeader() {
  const { mainBalance, vipLevel } = useWallet();

  return (
    <header className="sticky top-0 z-50 w-full frosted-glass border-b border-white/5 py-3 px-4 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 bg-gradient-to-br from-primary via-yellow-200 to-primary rounded-2xl flex items-center justify-center gold-glow transition-transform group-hover:scale-105">
            <span className="text-background font-headline font-black text-2xl drop-shadow-sm">R</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="font-headline text-xl font-black bg-gradient-to-r from-primary via-yellow-100 to-primary bg-clip-text text-transparent leading-none tracking-tight">
              RONGPI ROYAL
            </h1>
            <p className="text-[9px] text-primary/60 font-black tracking-[0.4em] uppercase mt-1">
              EST. 2024
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4 flex-1 justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex items-center bg-black/40 backdrop-blur-3xl border border-white/10 rounded-full pl-4 pr-1.5 py-1.5 gap-4 cursor-pointer hover:border-primary/50 transition-all gold-glow">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-primary" />
                  <span className="font-black text-sm tracking-tight text-white">₹{mainBalance.toLocaleString()}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary text-background flex items-center justify-center shadow-lg">
                  <Plus className="w-5 h-5" />
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 frosted-glass border-primary/20 bg-background/95 mt-2 rounded-[2rem] overflow-hidden p-0 shadow-2xl">
              <DropdownMenuLabel className="p-5 text-[10px] font-black text-primary uppercase tracking-[0.3em] border-b border-white/5">Royal Treasury</DropdownMenuLabel>
              <Link href="/wallet/deposit">
                <DropdownMenuItem className="p-5 cursor-pointer hover:bg-primary/10 transition-colors focus:bg-primary/10 flex items-center gap-4">
                  <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Plus className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-white">Deposit Funds</span>
                </DropdownMenuItem>
              </Link>
              <Link href="/wallet/withdraw">
                <DropdownMenuItem className="p-5 cursor-pointer hover:bg-accent/10 transition-colors focus:bg-accent/10 flex items-center gap-4">
                  <div className="w-8 h-8 rounded-xl bg-accent/20 flex items-center justify-center">
                    <ArrowDownToLine className="h-4 w-4 text-accent" />
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-white">Withdraw Bank</span>
                </DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link href="/profile" className="flex flex-col items-center group">
              <Crown className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
              <span className="text-[8px] font-black text-primary uppercase tracking-tighter">VIP {vipLevel}</span>
            </Link>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary rounded-full hover:bg-white/5">
              <Bell className="w-5 h-5" />
            </Button>
            <Link href="/profile">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-secondary to-background border border-white/10 flex items-center justify-center overflow-hidden hover:border-primary/40 transition-all group">
                <User className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
