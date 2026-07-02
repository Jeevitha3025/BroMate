import React from 'react';
import { GlassCard, CircularProgress, Badge, GradientButton } from '@/components/ui/shared';
import { useGetBurnoutStatus } from '@workspace/api-client-react';
import { HeartPulse, AlertTriangle, Coffee, CalendarOff, RotateCcw, Activity } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';
type BurnoutRecommendationAction = 'batch_content' | 'reuse_template' | 'take_break' | 'shift_schedule' | 'reduce_posting';

const getActionIcon = (action: BurnoutRecommendationAction) => {
  switch (action) {
    case 'take_break': return <Coffee className="w-5 h-5 text-orange-400" />;
    case 'shift_schedule': return <CalendarOff className="w-5 h-5 text-blue-400" />;
    case 'reuse_template': return <RotateCcw className="w-5 h-5 text-green-400" />;
    default: return <Activity className="w-5 h-5 text-primary" />;
  }
};

export default function Burnout() {
  const { data: status, isLoading } = useGetBurnoutStatus();

  if (isLoading) {
    return <div className="animate-pulse space-y-6"><div className="h-96 bg-white/5 rounded-2xl"></div></div>;
  }

  const isHighRisk = status?.riskLevel === 'critical' || status?.riskLevel === 'high';

  return (
    <div className="space-y-8 pb-12 relative">
      {/* Dynamic Background Tint based on risk */}
      <div className={cn(
        "absolute inset-0 -z-10 blur-[150px] opacity-20 pointer-events-none transition-colors duration-1000",
        isHighRisk ? "bg-red-500" : "bg-green-500"
      )} />

      <div className="text-center max-w-2xl mx-auto pt-4 mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center justify-center gap-2">
          <HeartPulse className={cn("w-8 h-8", isHighRisk ? "text-red-500" : "text-primary")} /> 
          Burnout Monitor
        </h1>
        <p className="text-white/60">Creator burnout is real. We track your load so you don't crash.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left: Score & Factors */}
        <div className="md:col-span-5 space-y-6">
          <GlassCard className="flex flex-col items-center justify-center py-10 text-center relative overflow-hidden">
            {isHighRisk && (
              <div className="absolute top-4 right-4 animate-pulse">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
            )}
            
            <CircularProgress 
              value={status?.riskPercent || 0} 
              size={200} 
              strokeWidth={16}
              colorClass={
                (status?.riskPercent || 0) < 30 ? "text-green-400" :
                (status?.riskPercent || 0) < 60 ? "text-yellow-400" :
                (status?.riskPercent || 0) < 80 ? "text-orange-500" : "text-red-500"
              }
            >
              <div className="flex flex-col items-center">
                <span className="text-4xl font-bold">{status?.riskPercent}%</span>
                <span className="text-xs uppercase tracking-wider text-white/60 mt-1">Risk Level</span>
              </div>
            </CircularProgress>

            <Badge 
              className="mt-6 text-base px-4 py-1"
              variant={isHighRisk ? 'destructive' : 'success'}
            >
              {status?.riskLevel.toUpperCase()}
            </Badge>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold mb-4 uppercase tracking-wider text-sm text-white/60">Contributing Factors</h3>
            <div className="space-y-4">
              {status?.factors.map((factor, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-medium">{factor.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm">{factor.value}</span>
                    <Badge variant={
                      factor.severity === 'high' ? 'destructive' : 
                      factor.severity === 'medium' ? 'warning' : 'default'
                    }>
                      {factor.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right: Trend & Interventions */}
        <div className="md:col-span-7 space-y-6">
          <GlassCard>
            <h2 className="text-xl font-bold mb-2">Stress Trend (7 Days)</h2>
            <div className="h-40 w-full mt-4 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={status?.weeklyTrend || []}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isHighRisk ? "#EF4444" : "#E91E8C"} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={isHighRisk ? "#EF4444" : "#E91E8C"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke={isHighRisk ? "#EF4444" : "#E91E8C"} 
                    strokeWidth={3} 
                    fill="url(#colorRisk)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <div className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Recommended Interventions
            </h2>
            
            {status?.recommendations.map((rec, i) => (
              <GlassCard key={i} className={cn(
                "relative overflow-hidden group transition-all hover:border-white/20",
                rec.urgency === 'immediate' ? "border-red-500/30 bg-red-500/5" : "border-white/10 bg-white/5"
              )}>
                <div className="flex gap-4 items-start">
                  <div className="p-3 rounded-xl bg-white/10 shrink-0">
                    {getActionIcon(rec.action)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-lg">{rec.title}</h3>
                      <Badge variant={rec.urgency === 'immediate' ? 'destructive' : 'outline'}>
                        {rec.urgency.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="text-white/70 text-sm mb-4">{rec.description}</p>
                    <GradientButton className="py-2 px-4 text-sm w-auto">Apply Action</GradientButton>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
