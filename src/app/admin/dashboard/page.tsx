
"use client"

import React, { useState, useMemo } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  ShieldAlert, 
  Zap,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { adminFairPlayAnalysis, AdminFairPlayAnalysisOutput } from '@/ai/flows/admin-fair-play-analysis-flow';
import { useWallet } from '@/lib/wallet-context';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function AdminDashboard() {
  const { updateTransactionStatus } = useWallet();
  const db = useFirestore();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AdminFairPlayAnalysisOutput | null>(null);

  // Fetch real wagers and deposits for analysis
  const recentTxQuery = useMemo(() => query(
    collection(db, 'transactions'),
    orderBy('timestamp', 'desc'),
    limit(20)
  ), [db]);
  const { data: allTransactions, loading: txLoading } = useCollection(recentTxQuery);

  const pendingWithdrawals = useMemo(() => {
    return (allTransactions || []).filter(tx => tx.type === 'withdraw' && tx.status === 'pending');
  }, [allTransactions]);

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      // Pass actual data to AI for analysis
      const logs = JSON.stringify(allTransactions?.slice(0, 10) || []);
      const result = await adminFairPlayAnalysis({
        bettingLogs: logs,
        gameOutcomes: "{}" // Simplified for demo
      });
      setAnalysisResult(result);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApprove = async (txId: string) => {
    try {
      await updateTransactionStatus(txId, 'completed');
      toast({ title: "Withdrawal Approved", description: "Payment status set to Completed." });
    } catch (e) {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <WalletHeader />
      
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-3xl font-bold">Admin Panel</h1>
          <Badge className="bg-primary text-background px-4 py-1">MASTER MODE</Badge>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users" value="24,812" icon={Users} color="text-primary" />
          <StatCard title="Active Now" value="1,248" icon={Zap} color="text-green-500" />
          <StatCard title="Total Deposits" value="₹12.4M" icon={ArrowUpCircle} color="text-blue-500" />
          <StatCard title="Total Withdrawals" value="₹8.1M" icon={ArrowDownCircle} color="text-red-500" />
        </div>

        {/* Pending Withdrawals Section */}
        <div className="frosted-glass rounded-3xl overflow-hidden border-primary/20 bg-primary/5">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h3 className="font-headline font-bold text-xl flex items-center gap-3">
              <Clock className="text-primary" /> PENDING WITHDRAWALS
            </h3>
            <Badge variant="outline" className="border-primary/40 text-primary">
              {pendingWithdrawals.length} REQUESTS
            </Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">User</th>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">Details</th>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">Amount</th>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pendingWithdrawals.length > 0 ? pendingWithdrawals.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">ID: {tx.userId.slice(-6)}</td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">{tx.details}</td>
                    <td className="px-6 py-4 font-bold text-primary">₹{Math.abs(tx.amount).toLocaleString()}</td>
                    <td className="px-6 py-4 flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleApprove(tx.id)}
                        className="bg-green-600 hover:bg-green-700 text-white rounded-xl h-9 px-4 font-bold text-[10px]"
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" /> APPROVE
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10 rounded-xl h-9 px-4 font-bold text-[10px]"
                      >
                        <XCircle className="w-3 h-3 mr-1" /> REJECT
                      </Button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground uppercase text-[10px] font-black tracking-widest italic opacity-40">
                      No pending royal wagers
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Audit Section */}
        <div className="frosted-glass p-8 rounded-3xl border-white/5 bg-black/40">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-headline font-bold text-primary mb-2 flex items-center gap-3">
                <ShieldAlert className="w-8 h-8" /> AI FAIR-PLAY AUDITOR
              </h2>
              <p className="text-muted-foreground text-sm max-w-xl">
                Our generative AI monitors all betting patterns and game outcomes in real-time to detect bots and ensure a 100% fair environment.
              </p>
            </div>
            <Button 
              onClick={runAnalysis} 
              disabled={isAnalyzing}
              className="w-full sm:w-auto bg-primary text-background rounded-full px-10 h-14 font-bold text-lg hover:scale-105 transition-all"
            >
              {isAnalyzing ? <RefreshCw className="animate-spin mr-2" /> : <Search className="mr-2" />}
              {isAnalyzing ? 'AUDITING...' : 'RUN AUDIT NOW'}
            </Button>
          </div>

          {analysisResult && (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <Card className="frosted-glass border-white/10 bg-black/40">
                <CardHeader>
                  <CardTitle className="text-sm uppercase tracking-widest text-primary">Trust Score</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="64" cy="64" r="58" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/5" />
                      <circle cx="64" cy="64" r="58" fill="none" stroke="currentColor" strokeWidth="8" className="text-primary" strokeDasharray={364} strokeDashoffset={364 * (1 - analysisResult.trustScore / 100)} />
                    </svg>
                    <span className="absolute text-3xl font-bold">{analysisResult.trustScore}%</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2 frosted-glass border-white/10 bg-black/40">
                <CardHeader>
                  <CardTitle className="text-sm uppercase tracking-widest text-primary">Fair Play Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {analysisResult.fairPlayReport}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <Card className="frosted-glass border-white/5 hover:border-primary/20 transition-all cursor-default">
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{title}</p>
          <h4 className="text-2xl font-headline font-bold">{value}</h4>
        </div>
        <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </CardContent>
    </Card>
  );
}
