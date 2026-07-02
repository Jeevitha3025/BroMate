import React, { useRef } from 'react';
import { GlassCard, AnimatedCounter, CircularProgress, Badge, GradientButton } from '@/components/ui/shared';
import { 
  useGetDashboardSummary, 
  useGetTasks, 
  useUpdateTask 
} from '@workspace/api-client-react';
import { 
  CheckCircle2, 
  Circle, 
  PlaySquare, 
  BrainCircuit, 
  TrendingUp, 
  Eye, 
  Users, 
  Calendar,
  Sparkles,
  Search,
  Plus
} from 'lucide-react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { Link } from 'wouter';
type TaskStatus = 'pending' | 'in_progress' | 'done' | 'skipped';
type TaskType = 'record' | 'edit' | 'script' | 'caption' | 'upload' | 'research' | 'collab' | 'other';
import { useQueryClient } from '@tanstack/react-query';
import { getGetTasksQueryKey, getGetDashboardSummaryQueryKey } from '@workspace/api-client-react';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: tasks, isLoading: loadingTasks } = useGetTasks({ date: new Date().toISOString().split('T')[0] });
  const updateTask = useUpdateTask();

  const handleToggleTask = (taskId: number, currentStatus: TaskStatus) => {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done';
    updateTask.mutate({ id: taskId, data: { status: newStatus } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  const getTaskIcon = (type: TaskType) => {
    switch (type) {
      case 'record': return <PlaySquare className="w-4 h-4 text-primary" />;
      case 'edit': return <Search className="w-4 h-4 text-blue-400" />;
      case 'script': return <BrainCircuit className="w-4 h-4 text-purple-400" />;
      default: return <Circle className="w-4 h-4 text-white/40" />;
    }
  };

  if (loadingSummary) {
    return <div className="animate-pulse space-y-6">
      <div className="h-32 bg-white/5 rounded-2xl"></div>
      <div className="grid grid-cols-4 gap-4"><div className="h-24 bg-white/5 rounded-2xl col-span-1"></div></div>
    </div>;
  }

  const {
    user,
    quickStats,
    productivityScore,
    burnoutRisk,
    upcomingEvents,
    weeklyCalendar,
    aiRecommendations,
    scheduledPostsToday
  } = summary || {};

  const greeting = "Let's crush this week.";

  return (
    <div className="space-y-8 pb-12">
      {/* Hero */}
      <GlassCard className="bg-primary-gradient border-none text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Hey {user?.name?.split(' ')[0] || 'Creator'}, {greeting}
          </h1>
          <p className="text-white/80 text-lg">You have {scheduledPostsToday || 0} posts ready and {tasks?.filter(t => t.status !== 'done').length || 0} tasks for today.</p>
        </div>
      </GlassCard>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <Users className="w-4 h-4" />
            <span className="text-sm font-medium">Total Followers</span>
          </div>
          <div className="text-3xl font-bold"><AnimatedCounter value={quickStats?.totalFollowers || 0} /></div>
        </GlassCard>
        
        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <Eye className="w-4 h-4" />
            <span className="text-sm font-medium">Weekly Views</span>
          </div>
          <div className="text-3xl font-bold"><AnimatedCounter value={quickStats?.totalViews || 0} /></div>
        </GlassCard>
        
        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">Content Streak</span>
          </div>
          <div className="text-3xl font-bold"><AnimatedCounter value={quickStats?.streakDays || 0} suffix=" days" /></div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <BrainCircuit className="w-4 h-4" />
            <span className="text-sm font-medium">AI Productivity</span>
          </div>
          <div className="text-3xl font-bold text-primary-gradient"><AnimatedCounter value={productivityScore || 0} suffix="/100" /></div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Tasks & Events */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                Today's Tasks
                <Badge variant="primary">{tasks?.length || 0}</Badge>
              </h2>
              <button className="text-sm text-primary hover:text-white transition-colors">View All</button>
            </div>
            
            <div className="space-y-3">
              {tasks?.map((task) => (
                <div key={task.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors group">
                  <button 
                    onClick={() => handleToggleTask(task.id, task.status)}
                    className="text-white/40 hover:text-primary transition-colors focus:outline-none"
                  >
                    {task.status === 'done' ? (
                      <CheckCircle2 className="w-6 h-6 text-primary" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={cn("font-medium truncate transition-all", task.status === 'done' && "text-white/40 line-through")}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {getTaskIcon(task.type)}
                      <span className="text-xs text-white/40 capitalize">{task.type}</span>
                      {task.platform && (
                        <Badge variant="outline" className="text-[10px] py-0">{task.platform}</Badge>
                      )}
                    </div>
                  </div>
                  {task.priority === 'high' && <Badge variant="destructive" className="ml-auto">High</Badge>}
                </div>
              ))}
              {(!tasks || tasks.length === 0) && (
                <div className="text-center py-8 text-white/40">No tasks for today. Enjoy the break!</div>
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-xl font-bold mb-6">Weekly Creator Calendar</h2>
            <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
              {weeklyCalendar?.map((day, i) => (
                <div key={i} className="flex-shrink-0 w-24 p-3 rounded-xl border border-white/5 bg-white/5 flex flex-col items-center snap-start">
                  <span className="text-xs text-white/60 mb-1">{day.dayName}</span>
                  <span className="text-lg font-bold mb-3">{format(parseISO(day.date), 'd')}</span>
                  
                  {/* Load indicator */}
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-3">
                    <div className={cn(
                      "h-full rounded-full",
                      day.load === 'light' ? "bg-green-400 w-1/4" :
                      day.load === 'medium' ? "bg-yellow-400 w-2/4" :
                      day.load === 'heavy' ? "bg-orange-500 w-3/4" :
                      "bg-red-500 w-full"
                    )} />
                  </div>
                  
                  <div className="flex gap-1">
                    {day.eventCount > 0 && <div className="w-1.5 h-1.5 rounded-full bg-blue-400" title={`${day.eventCount} events`} />}
                    {day.taskCount > 0 && <div className="w-1.5 h-1.5 rounded-full bg-primary" title={`${day.taskCount} tasks`} />}
                    {day.scheduledPosts > 0 && <div className="w-1.5 h-1.5 rounded-full bg-green-400" title={`${day.scheduledPosts} posts`} />}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Burnout & Events */}
        <div className="space-y-6">
          <GlassCard className="flex flex-col items-center text-center">
            <h2 className="text-lg font-bold mb-6 w-full text-left">Burnout Monitor</h2>
            <CircularProgress 
              value={burnoutRisk || 0} 
              colorClass={
                (burnoutRisk || 0) < 30 ? "text-green-400" :
                (burnoutRisk || 0) < 60 ? "text-yellow-400" :
                (burnoutRisk || 0) < 80 ? "text-orange-500" : "text-red-500"
              }
              size={140}
              strokeWidth={12}
            />
            <p className="mt-4 text-sm text-white/60">
              {(burnoutRisk || 0) > 75 
                ? "Critical load. Time to rest and reschedule." 
                : "Looking sustainable. Keep it up."}
            </p>
            <Link href="/burnout" className="mt-4 text-sm text-primary hover:underline">View Insights</Link>
          </GlassCard>

          <GlassCard>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-400" />
              Upcoming Academic
            </h2>
            <div className="space-y-4">
              {upcomingEvents?.slice(0, 3).map(event => (
                <div key={event.id} className="flex gap-3 items-start">
                  <div className="w-2 h-2 mt-2 rounded-full bg-blue-400 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">{event.title}</p>
                    <p className="text-xs text-white/40">{format(parseISO(event.date), 'MMM d, h:mm a')}</p>
                  </div>
                </div>
              ))}
              {(!upcomingEvents || upcomingEvents.length === 0) && (
                <p className="text-sm text-white/40">No upcoming events.</p>
              )}
            </div>
            <Link href="/semester-guardian" className="mt-4 inline-block text-sm text-blue-400 hover:underline">Open Guardian</Link>
          </GlassCard>
        </div>
      </div>

      {/* AI Recommendations */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          AI Buddy Insights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiRecommendations?.map(rec => (
            <GlassCard key={rec.id} className="border-primary-gradient relative overflow-hidden group">
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Badge variant={rec.priority === 'high' ? 'destructive' : 'primary'} className="mb-3 inline-block">
                {rec.type.replace('_', ' ')}
              </Badge>
              <h3 className="font-bold mb-2">{rec.title}</h3>
              <p className="text-sm text-white/60 mb-4">{rec.description}</p>
              {rec.actionLabel && (
                <button className="text-sm font-semibold text-primary group-hover:text-white transition-colors">
                  {rec.actionLabel} &rarr;
                </button>
              )}
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
        <Link href="/prompt-to-reel">
          <GradientButton className="snap-start whitespace-nowrap"><Plus className="w-4 h-4" /> New Content</GradientButton>
        </Link>
        <Link href="/schedule">
          <button className="snap-start whitespace-nowrap bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Schedule Post
          </button>
        </Link>
        <Link href="/creator-memory">
          <button className="snap-start whitespace-nowrap bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2">
            <Search className="w-4 h-4" /> Memory Search
          </button>
        </Link>
      </div>
    </div>
  );
}
