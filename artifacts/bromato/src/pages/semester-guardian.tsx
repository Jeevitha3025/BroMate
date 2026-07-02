import React, { useState } from 'react';
import { GlassCard, Badge, GradientButton } from '@/components/ui/shared';
import { useGetAcademicEvents, useGetBusyWeeks } from '@workspace/api-client-react';
import { Calendar, AlertTriangle, Briefcase, GraduationCap, CheckCircle, Clock } from 'lucide-react';
import { format, parseISO, addDays } from 'date-fns';
import { cn } from '@/lib/utils';
type AcademicEventType = 'class' | 'exam' | 'assignment' | 'internship' | 'club' | 'other';

export default function SemesterGuardian() {
  const { data: events, isLoading: loadingEvents } = useGetAcademicEvents();
  const { data: busyWeeks, isLoading: loadingWeeks } = useGetBusyWeeks();
  const [selectedView, setSelectedView] = useState<'upcoming' | 'calendar'>('upcoming');

  const getEventColor = (type: AcademicEventType) => {
    switch (type) {
      case 'exam': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'assignment': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'class': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'internship': return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
      case 'club': return 'text-green-400 bg-green-400/10 border-green-400/20';
      default: return 'text-white/60 bg-white/5 border-white/10';
    }
  };

  const getEventIcon = (type: AcademicEventType) => {
    switch (type) {
      case 'exam': return <AlertTriangle className="w-4 h-4" />;
      case 'assignment': return <CheckCircle className="w-4 h-4" />;
      case 'class': return <GraduationCap className="w-4 h-4" />;
      case 'internship': return <Briefcase className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  if (loadingEvents || loadingWeeks) {
    return <div className="animate-pulse space-y-6">
      <div className="h-48 bg-white/5 rounded-2xl"></div>
      <div className="h-64 bg-white/5 rounded-2xl"></div>
    </div>;
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">AI Semester Guardian</h1>
        <p className="text-white/60">Balance your academic load with your creator goals.</p>
      </div>

      {/* Sync Integrations (Mock) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['Google Calendar', 'Canvas / Blackboard', 'College Timetable', 'Club Schedule'].map((integration, i) => (
          <GlassCard key={i} className="flex flex-col items-center text-center p-4 cursor-pointer hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium">{integration}</span>
            <span className="text-xs text-green-400 mt-1">Synced</span>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Busy Weeks Detection */}
        <div className="lg:col-span-1 space-y-6">
          <GlassCard className="border-primary/30">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-primary" />
              AI Load Detection
            </h2>
            <div className="space-y-4">
              {busyWeeks?.map((week, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-bold text-sm">
                      {format(parseISO(week.weekStart), 'MMM d')} - {format(parseISO(week.weekEnd), 'MMM d')}
                    </p>
                    <Badge variant={week.loadLevel === 'critical' || week.loadLevel === 'heavy' ? 'destructive' : 'warning'}>
                      {week.loadLevel}
                    </Badge>
                  </div>
                  
                  <div className="w-full h-1.5 bg-white/10 rounded-full mb-3 overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all",
                        week.loadScore > 80 ? "bg-red-500" : "bg-orange-500"
                      )} 
                      style={{ width: `${week.loadScore}%` }}
                    />
                  </div>

                  <ul className="text-xs text-white/60 space-y-1 mb-3">
                    {week.reasons.map((reason, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-primary">•</span> {reason}
                      </li>
                    ))}
                  </ul>

                  <div className="text-xs font-medium text-primary bg-primary/10 p-2 rounded-lg">
                    💡 {week.aiSuggestion}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right Col: Events Calendar/List */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Upcoming Events</h2>
              <div className="flex bg-white/5 rounded-lg p-1">
                <button 
                  onClick={() => setSelectedView('upcoming')}
                  className={cn("px-3 py-1 text-sm rounded-md transition-colors", selectedView === 'upcoming' ? "bg-white/10 text-white font-medium" : "text-white/60")}
                >List</button>
                <button 
                  onClick={() => setSelectedView('calendar')}
                  className={cn("px-3 py-1 text-sm rounded-md transition-colors", selectedView === 'calendar' ? "bg-white/10 text-white font-medium" : "text-white/60")}
                >Grid</button>
              </div>
            </div>

            <div className="space-y-3">
              {events?.map(event => (
                <div key={event.id} className="flex gap-4 p-4 rounded-xl border border-white/5 hover:border-white/10 bg-white/5/50 transition-colors group">
                  <div className={cn("w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 border", getEventColor(event.type))}>
                    <span className="text-xs font-bold uppercase">{format(parseISO(event.date), 'MMM')}</span>
                    <span className="text-lg font-bold leading-none">{format(parseISO(event.date), 'd')}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">{event.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-white/60 mt-1">
                          <span className="flex items-center gap-1 capitalize">
                            {getEventIcon(event.type)}
                            {event.type}
                          </span>
                          {event.startTime && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {event.startTime} {event.endTime ? `- ${event.endTime}` : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      {event.isHighPriority && <Badge variant="destructive">High Priority</Badge>}
                    </div>
                    {event.notes && <p className="text-sm text-white/40 mt-2 truncate">{event.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard className="flex items-center justify-between p-6">
              <div>
                <h3 className="font-bold mb-1">Batch Content Days</h3>
                <p className="text-sm text-white/60">AI found 3 optimal days next week.</p>
              </div>
              <GradientButton className="px-4 py-2 text-sm">Schedule</GradientButton>
            </GlassCard>
            <GlassCard className="flex items-center justify-between p-6">
              <div>
                <h3 className="font-bold mb-1">Auto-Reschedule</h3>
                <p className="text-sm text-white/60">Resolve 2 conflicts automatically.</p>
              </div>
              <GradientButton className="px-4 py-2 text-sm">Review</GradientButton>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}
