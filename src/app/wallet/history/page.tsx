
"use client"

import React from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { useWallet } from '@/lib/wallet-context';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Gamepad2, 
  Gift, 
  Clock, 
  ChevronRight,
  TrendingUp,
  History
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function TransactionHistoryPage() {
  const { transactions, isLoading } = useWallet();

  const getIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <ArrowDownLeft className="text-green-500" />;
      case 'withdraw': return <ArrowUpRight className="text-destructive" />;
      case 'bet': return <Gamepad2 className="text-primary" />;
      case 'win': return <TrendingUp className="text-green-500" />;
      case 'referral': return <Gift className="text-accent" />;
      default: return <Clock className="text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      <WalletHeader />
      
      <main className="p-4 max-w-lg mx-auto space-y-6">
        <div className="flex flex-col items-center text-center py-6">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4 border border-primary/20">
            <History size={32} />
          </div>
          <h1 className="font-headline text-3xl font-black text-white uppercase tracking-tight">Financial Records</h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] mt-2">All deposits, withdrawals & wagers</p>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 w-full bg-white/5 animate-pulse rounded-2xl" />
            ))
          ) : transactions.length > 0 ? (
            transactions.map((tx, idx) => (
              <motion.div
                key={tx.id || idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="frosted-glass border-white/5 hover:border-primary/20 transition-all cursor-default overflow-hidden group">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-primary/10 transition-colors">
                        {getIcon(tx.type)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-white uppercase tracking-tight">
                          {tx.type === 'bet' ? `Wager: ${tx.game || 'Game'}` : tx.type.toUpperCase()}
                        </span>
                        <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">
                          {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleString() : new Date().toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span className={cn(
                        "text-sm font-black tracking-tight",
                        tx.amount > 0 ? "text-green-500" : "text-white"
                      )}>
                        {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString()}
                      </span>
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "text-[8px] font-black px-2 py-0 border-white/10",
                          tx.status === 'completed' ? "text-green-500 bg-green-500/5" : 
                          tx.status === 'pending' ? "text-primary bg-primary/5 animate-pulse" : 
                          "text-destructive bg-destructive/5"
                        )}
                      >
                        {tx.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-20">
               <Clock className="w-16 h-16 text-white/5 mx-auto mb-4" />
               <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">No transaction history found</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
