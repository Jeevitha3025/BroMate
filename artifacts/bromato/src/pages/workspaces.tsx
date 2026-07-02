import React, { useState } from 'react';
import { GlassCard, GradientButton, Badge } from '@/components/ui/shared';
import { useGetWorkspaces, useGetWorkspaceStats } from '@workspace/api-client-react';
import { Instagram, Youtube, Linkedin, TrendingUp, Users, Eye, FileVideo, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
type WorkspacePlatform = 'instagram' | 'youtube' | 'linkedin';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const PLATFORM_CONFIG = {
  instagram: {
    icon: Instagram,
    color: 'text-pink-500',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
    gradient: 'from-pink-500 to-purple-500'
  },
  youtube: {
    icon: Youtube,
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    gradient: 'from-red-500 to-red-600'
  },
  linkedin: {
    icon: Linkedin,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    gradient: 'from-blue-400 to-blue-600'
  }
};

export default function Workspaces() {
  const { data: workspaces, isLoading } = useGetWorkspaces();
  const [selectedPlatform, setSelectedPlatform] = useState<WorkspacePlatform>('instagram');
  const { data: stats } = useGetWorkspaceStats(selectedPlatform);

  if (isLoading) {
    return <div className="p-8 space-y-6 animate-pulse">
      <div className="grid grid-cols-3 gap-4"><div className="h-32 bg-white/5 rounded-2xl col-span-1"></div></div>
      <div className="h-96 bg-white/5 rounded-2xl"></div>
    </div>;
  }

  const activeConfig = PLATFORM_CONFIG[selectedPlatform as keyof typeof PLATFORM_CONFIG] ?? PLATFORM_CONFIG.instagram;
  const activeWorkspace = workspaces?.find(w => w.platform === selectedPlatform);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Platform Workspaces</h1>
        <p className="text-white/60">Manage your presence across all networks.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {workspaces?.map((workspace) => {
          const config = PLATFORM_CONFIG[workspace.platform];
          const isSelected = selectedPlatform === workspace.platform;
          return (
            <GlassCard 
              key={workspace.platform}
              className={cn(
                "cursor-pointer transition-all border-2",
                isSelected ? `border-${config.color.split('-')[1]}-500/50 bg-white/10` : "border-transparent hover:border-white/10 hover:bg-white/5"
              )}
              onClick={() => setSelectedPlatform(workspace.platform)}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={cn("p-2 rounded-lg", config.bg)}>
                  <config.icon className={cn("w-6 h-6", config.color)} />
                </div>
                <div>
                  <h3 className="font-bold capitalize">{workspace.platform}</h3>
                  <p className="text-xs text-white/50">{workspace.handle || 'Not connected'}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-white/50 mb-1">Followers</p>
                  <p className="font-bold text-lg">{(workspace.followers / 1000).toFixed(1)}k</p>
                </div>
                <div>
                  <p className="text-xs text-white/50 mb-1">Engagement</p>
                  <p className="font-bold text-lg text-green-400">{workspace.avgEngagementRate}%</p>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {activeWorkspace ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <GlassCard>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Content Pipeline</h2>
                <button className="text-sm px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg font-medium transition-colors">
                  View All
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-white/60 mb-1">Drafts</p>
                  <p className="text-2xl font-bold">{activeWorkspace.draftsCount}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-white/60 mb-1">Scheduled</p>
                  <p className="text-2xl font-bold">{activeWorkspace.scheduledCount}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-white/60 mb-1">Published</p>
                  <p className="text-2xl font-bold">{activeWorkspace.publishedCount}</p>
                </div>
              </div>

              {stats?.topContent && stats.topContent.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-white/60 mb-4 uppercase tracking-wider">Top Performing</h3>
                  <div className="space-y-3">
                    {stats.topContent.slice(0, 3).map(content => (
                      <div key={content.id} className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                        <div className="w-16 h-20 bg-white/10 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                          {content.thumbnailUrl ? (
                            <img src={content.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <FileVideo className="w-6 h-6 text-white/40" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 py-1">
                          <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">{content.title}</h4>
                          <div className="flex gap-3 mt-2 text-xs text-white/60">
                            <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {content.views?.toLocaleString()}</span>
                            <span className="flex items-center gap-1 text-primary"><TrendingUp className="w-3 h-3" /> {(content.likes || 0).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>

            <GlassCard>
              <h2 className="text-xl font-bold mb-6">Weekly Growth</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.weeklyViews || []}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={selectedPlatform === 'instagram' ? '#E91E8C' : selectedPlatform === 'youtube' ? '#EF4444' : '#3B82F6'} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={selectedPlatform === 'instagram' ? '#E91E8C' : selectedPlatform === 'youtube' ? '#EF4444' : '#3B82F6'} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Area type="monotone" dataKey="value" stroke={selectedPlatform === 'instagram' ? '#E91E8C' : selectedPlatform === 'youtube' ? '#EF4444' : '#3B82F6'} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          <div className="space-y-6">
            <GlassCard className={cn("border-t-4", `border-t-${activeConfig.color.split('-')[1]}-500`)}>
              <h2 className="text-lg font-bold mb-4">Audience Insights</h2>
              {stats?.audienceInsights ? (
                <div className="space-y-6">
                  <div>
                    <p className="text-sm text-white/60 mb-2">Top Age Group</p>
                    <p className="text-xl font-bold">{stats.audienceInsights.ageGroup}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-white/60 mb-2">Gender Split</p>
                    <div className="flex h-2 rounded-full overflow-hidden bg-white/10">
                      <div className="bg-blue-500 h-full" style={{ width: `${stats.audienceInsights.genderSplit.male}%` }}></div>
                      <div className="bg-pink-500 h-full" style={{ width: `${stats.audienceInsights.genderSplit.female}%` }}></div>
                      <div className="bg-gray-400 h-full" style={{ width: `${stats.audienceInsights.genderSplit.other}%` }}></div>
                    </div>
                    <div className="flex justify-between text-xs mt-2 text-white/60">
                      <span>M {stats.audienceInsights.genderSplit.male}%</span>
                      <span>F {stats.audienceInsights.genderSplit.female}%</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-white/60 mb-2">Best Times to Post</p>
                    <div className="flex flex-wrap gap-2">
                      {stats.bestPostingTimes.map((time, i) => (
                        <Badge key={i} variant="outline" className={cn(i === 0 && `border-${activeConfig.color.split('-')[1]}-500/50 text-${activeConfig.color.split('-')[1]}-400`)}>
                          {time}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-white/40">Insights generating...</p>
              )}
            </GlassCard>

            <GradientButton className="w-full">
              <Plus className="w-4 h-4" /> Create {selectedPlatform} Draft
            </GradientButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}
