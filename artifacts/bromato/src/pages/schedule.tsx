import React, { useState } from 'react';
import { GlassCard, GradientButton, Badge } from '@/components/ui/shared';
import { useGetScheduledPosts, useGetScheduleRecommendations } from '@workspace/api-client-react';
import { Calendar as CalendarIcon, Clock, AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths } from 'date-fns';
import { cn } from '@/lib/utils';
type ScheduledPostPlatform = 'instagram' | 'youtube' | 'linkedin';

export default function Schedule() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const from = startOfMonth(currentDate).toISOString();
  const to = endOfMonth(currentDate).toISOString();
  
  const { data: posts, isLoading } = useGetScheduledPosts({ from, to });
  const { data: recommendations } = useGetScheduleRecommendations();

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const getPlatformColor = (platform: ScheduledPostPlatform): string => {
    switch(platform) {
      case 'instagram': return 'bg-pink-500';
      case 'youtube': return 'bg-red-500';
      case 'linkedin': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Smart Schedule</h1>
          <p className="text-white/60">Publish content when your audience is active, without academic conflicts.</p>
        </div>
        <GradientButton>Schedule Post</GradientButton>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar View */}
        <GlassCard className="lg:col-span-8 p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold">{format(currentDate, 'MMMM yyyy')}</h2>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={nextMonth} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="bg-black/80 py-3 text-center text-xs font-bold text-white/60 uppercase tracking-wider">
                {day}
              </div>
            ))}
            
            {/* Empty slots for start of month offset */}
            {Array.from({ length: startOfMonth(currentDate).getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="bg-black/60 min-h-[100px] p-2"></div>
            ))}

            {days.map(day => {
              const dayPosts = posts?.filter(p => format(parseISO(p.scheduledAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'));
              
              return (
                <div 
                  key={day.toISOString()} 
                  className={cn(
                    "bg-black/80 min-h-[100px] p-2 hover:bg-white/5 transition-colors cursor-pointer group",
                    isToday(day) && "ring-1 ring-inset ring-primary z-10"
                  )}
                >
                  <span className={cn(
                    "w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium mb-1",
                    isToday(day) ? "bg-primary text-white" : "text-white/80 group-hover:text-white"
                  )}>
                    {format(day, 'd')}
                  </span>
                  
                  <div className="space-y-1">
                    {dayPosts?.map(post => (
                      <div key={post.id} className="flex items-center gap-1.5 px-1.5 py-1 rounded bg-white/5 text-[10px] truncate" title={post.contentTitle}>
                        <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", getPlatformColor(post.platform))} />
                        <span className="truncate">{format(parseISO(post.scheduledAt), 'h:mm a')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>

        {/* Right Sidebar: AI Recommendations & Upcoming */}
        <div className="lg:col-span-4 space-y-6">
          <GlassCard className="border-primary/20 bg-primary/5">
            <h3 className="font-bold flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-primary" />
              AI Best Times
            </h3>
            <div className="space-y-3">
              {recommendations?.map((rec, i) => (
                <div key={i} className="p-3 rounded-xl bg-black/40 border border-white/5 relative overflow-hidden">
                  {rec.academicConflict && (
                    <div className="absolute top-0 right-0 p-1.5 bg-red-500/20 text-red-400 rounded-bl-lg">
                      <AlertTriangle className="w-3 h-3" />
                    </div>
                  )}
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-sm">{rec.dayOfWeek}</p>
                      <p className="text-lg font-bold text-primary-gradient">{rec.timeSlot}</p>
                    </div>
                    <Badge variant="outline" className="capitalize">{rec.platform}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white/60 mb-2">
                    <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-green-400" style={{ width: `${rec.score}%` }}></div>
                    </div>
                    <span>{rec.score}% Match</span>
                  </div>
                  <p className="text-xs text-white/50">{rec.reason}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold mb-4">Upcoming Schedule</h3>
            <div className="space-y-4">
              {posts?.filter(p => new Date(p.scheduledAt) > new Date()).slice(0, 5).map(post => (
                <div key={post.id} className="flex gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex flex-col items-center justify-center shrink-0 border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-white/60">{format(parseISO(post.scheduledAt), 'MMM')}</span>
                    <span className="text-sm font-bold leading-none">{format(parseISO(post.scheduledAt), 'd')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{post.contentTitle}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className={cn("w-2 h-2 rounded-full", getPlatformColor(post.platform))} />
                      <span className="text-xs text-white/60 capitalize">{post.platform} • {format(parseISO(post.scheduledAt), 'h:mm a')}</span>
                    </div>
                  </div>
                </div>
              ))}
              {(!posts || posts.length === 0) && (
                <p className="text-sm text-white/40 text-center py-4">No upcoming posts scheduled.</p>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
