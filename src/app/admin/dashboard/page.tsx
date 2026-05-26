
"use client"

import React, { useState } from 'react';
import { WalletHeader } from '@/components/wallet-header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  Users, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  ShieldAlert, 
  Zap,
  RefreshCw,
  Search
} from 'lucide-react';
import { adminFairPlayAnalysis, AdminFairPlayAnalysisOutput } from '@/ai/flows/admin-fair-play-analysis-flow';

const MOCK_LOGS = JSON.stringify([
  { userId: 'USR101', gameId: 'AVIATOR', bet: 100, win: 0, timestamp: '2024-03-20T10:00:00Z' },
  { userId: 'USR102', gameId: 'WINGO', bet: 50, win: 98, timestamp: '2024-03-20T10:05:00Z' },
  { userId: 'USR101', gameId: 'AVIATOR', bet: 500, win: 2500, timestamp: '2024-03-20T10:10:00Z' }
]);

const MOCK_OUTCOMES = JSON.stringify([
  { gameId: 'AVIATOR', result: '2.5x', timestamp: '2024-03-20T10:00:00Z' },
  { gameId: 'WINGO', result: 'Green', timestamp: '2024-03-20T10:05:00Z' }
]);

export default function AdminDashboard() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AdminFairPlayAnalysisOutput | null>(null);

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const result = await adminFairPlayAnalysis({
        bettingLogs: MOCK_LOGS,
        gameOutcomes: MOCK_OUTCOMES
      });
      setAnalysisResult(result);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <WalletHeader />
      
      <main className="p-6 max-w-7xl mx-auto space-y-6 pb-20">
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

        {/* AI Audit Section */}
        <div className="frosted-glass p-8 rounded-3xl border border-primary/20 bg-primary/5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-headline font-bold text-primary mb-2 flex items-center gap-3">
                <ShieldAlert className="w-8 h-8" /> AI FAIR-PLAY AUDITOR
              </h2>
              <p className="text-muted-foreground text-sm max-w-xl">
                Our generative AI monitors all betting patterns and game outcomes in real-time to detect bots, suspicious activities, and ensure a 100% fair gaming environment.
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
                  {analysisResult.suspiciousActivities.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <h4 className="text-xs font-bold text-destructive uppercase mb-2">Anomalies Detected</h4>
                      <ul className="space-y-1">
                        {analysisResult.suspiciousActivities.map((act, i) => (
                          <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                            <div className="w-1 h-1 bg-destructive rounded-full" /> {act}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Recent Transactions Table Preview */}
        <div className="frosted-glass rounded-3xl overflow-hidden border-white/5">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h3 className="font-headline font-bold text-xl">Recent Activity</h3>
            <Button variant="outline" size="sm" className="rounded-full">Full History</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">User</th>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">Game</th>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">Amount</th>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">Type</th>
                  <th className="px-6 py-4 font-bold text-muted-foreground uppercase text-[10px]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">USR827{i}</td>
                    <td className="px-6 py-4">AVIATOR</td>
                    <td className="px-6 py-4 font-bold text-primary">₹1,500</td>
                    <td className="px-6 py-4"><Badge variant="outline">BET</Badge></td>
                    <td className="px-6 py-4"><span className="text-green-500 font-bold">Completed</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
