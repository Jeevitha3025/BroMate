import React, { useState } from 'react';
import { GlassCard, AnimatedCounter, Badge } from '@/components/ui/shared';
import { useGetAnalyticsOverview, useGetGrowthChart } from '@workspace/api-client-react';
import { LineChart, TrendingUp, Users, Eye, Heart, BarChart3, ChevronRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
type GetGrowthChartPeriod = '7d' | '30d' | '90d';
import { cn } from '@/lib/utils';

export default function Analytics() {
  const [period, setPeriod] = useState<GetGrowthChartPeriod>('30d');
  const { data: overview, isLoading: loadingOverview } = useGetAnalyticsOverview();
  const { data: chartData, isLoading: loadingChart } = useGetGrowthChart({ period, platform: 'all' });

  if (loadingOverview) {
    return <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-4 gap-4"><div className="h-32 bg-white/5 rounded-2xl col-span-1"></div></div>
      <div className="h-96 bg-white/5 rounded-2xl"></div>
    </div>;
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Analytics Coach</h1>
          <p className="text-white/60">Understand what's working and why.</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-xl">
          {(['7d', '30d', '90d'] as GetGrowthChartPeriod[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                period === p ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-white/60">
              <Users className="w-4 h-4" />
              <span className="text-sm font-medium">Total Followers</span>
            </div>
            <Badge variant="success">+{overview?.followersGainedThisMonth}</Badge>
          </div>
          <div className="text-3xl font-bold"><AnimatedCounter value={overview?.totalFollowers || 0} /></div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-white/60">
              <Eye className="w-4 h-4" />
              <span className="text-sm font-medium">Total Views</span>
            </div>
            <Badge variant="success">+{overview?.viewsThisWeek} this week</Badge>
          </div>
          <div className="text-3xl font-bold"><AnimatedCounter value={overview?.totalViews || 0} /></div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-white/60">
              <Heart className="w-4 h-4" />
              <span className="text-sm font-medium">Total Likes</span>
            </div>
          </div>
          <div className="text-3xl font-bold"><AnimatedCounter value={overview?.totalLikes || 0} /></div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-primary font-medium">
                <BarChart3 className="w-4 h-4" />
                <span className="text-sm font-medium">Avg Engagement</span>
              </div>
            </div>
            <div className="text-3xl font-bold text-white"><AnimatedCounter value={overview?.avgEngagement || 0} suffix="%" /></div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <GlassCard className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-6">Growth Trajectory</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E91E8C" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#E91E8C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="value" stroke="#E91E8C" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* AI Insight */}
        <div className="space-y-6">
          <GlassCard className="border-primary-gradient bg-black/60 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 blur-3xl rounded-full"></div>
            <div className="relative z-10">
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                <LineChart className="w-5 h-5 text-primary" /> AI Coach Insight
              </h2>
              <p className="text-white/80 leading-relaxed font-medium">
                {overview?.aiCoachInsight}
              </p>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-lg font-bold mb-4">Platform Breakdown</h2>
            <div className="space-y-4">
              {overview?.platformBreakdown.map((platform, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                  <div>
                    <p className="font-bold capitalize">{platform.platform}</p>
                    <p className="text-xs text-white/50">{platform.followers.toLocaleString()} followers</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={platform.growth > 0 ? "success" : "destructive"}>
                      {platform.growth > 0 ? "+" : ""}{platform.growth}%
                    </Badge>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
