import React, { useState } from 'react';
import { GlassCard, GradientButton, CircularProgress, Badge } from '@/components/ui/shared';
import { usePredictContentPerformance } from '@workspace/api-client-react';
type SimulatorInputPlatform = 'instagram' | 'youtube' | 'linkedin';
type SimulatorInputType = 'reel' | 'post' | 'video' | 'article' | 'story';
import { Activity, Target, TrendingUp, CheckCircle, AlertCircle, Eye, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GrowthSimulator() {
  const [title, setTitle] = useState('Why CS degrees are useless in 2024');
  const [platform, setPlatform] = useState<SimulatorInputPlatform>('instagram');
  const [type, setType] = useState<SimulatorInputType>('reel');
  const [hook, setHook] = useState('If you are studying CS right now, you are wasting your time.');
  const [hashtags, setHashtags] = useState('tech,coding,career');

  const predict = usePredictContentPerformance();

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    predict.mutate({
      data: {
        title,
        platform,
        type,
        hook,
        hashtags: hashtags.split(',').map(h => h.trim())
      }
    });
  };

  const result = predict.data;

  return (
    <div className="space-y-8 pb-12 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Growth Simulator</h1>
        <p className="text-white/60">Predict content performance before you hit publish.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-5">
          <GlassCard>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" /> Content Details
            </h2>
            <form onSubmit={handlePredict} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/60 uppercase">Platform</label>
                  <select 
                    value={platform} onChange={(e) => setPlatform(e.target.value as any)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube</option>
                    <option value="linkedin">LinkedIn</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/60 uppercase">Format</label>
                  <select 
                    value={type} onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                  >
                    <option value="reel">Reel / Short</option>
                    <option value="post">Text Post</option>
                    <option value="video">Long Video</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/60 uppercase">Title / Caption</label>
                <input 
                  type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/60 uppercase">Opening Hook (First 3s)</label>
                <textarea 
                  value={hook} onChange={(e) => setHook(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 resize-none h-24"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/60 uppercase">Hashtags (comma separated)</label>
                <input 
                  type="text" value={hashtags} onChange={(e) => setHashtags(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                />
              </div>

              <GradientButton type="submit" loading={predict.isPending} className="w-full">
                <Activity className="w-4 h-4" /> Run Simulation
              </GradientButton>
            </form>
          </GlassCard>
        </div>

        {/* Results Dashboard */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!result && !predict.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="h-full min-h-[400px] border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-center p-8"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                  <Activity className="w-10 h-10 text-white/20" />
                </div>
                <h3 className="text-xl font-bold mb-2">Ready to simulate</h3>
                <p className="text-white/40 max-w-sm">Enter your content details and our AI will predict its performance against the current algorithm trends.</p>
              </motion.div>
            )}

            {result && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <GlassCard className="col-span-2 flex flex-col items-center justify-center py-8 relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/5"></div>
                    <CircularProgress 
                      value={result.viralityScore} 
                      size={160} 
                      strokeWidth={12}
                      colorClass={result.viralityScore > 80 ? "text-primary" : "text-yellow-400"}
                    />
                    <p className="mt-4 font-bold text-lg">Virality Score</p>
                  </GlassCard>

                  <GlassCard className="flex flex-col justify-center text-center">
                    <Eye className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                    <p className="text-xs text-white/60 mb-1 uppercase">Expected Reach</p>
                    <p className="text-2xl font-bold">{result.expectedReach.toLocaleString()}</p>
                  </GlassCard>

                  <GlassCard className="flex flex-col justify-center text-center">
                    <Clock className="w-6 h-6 text-green-400 mx-auto mb-2" />
                    <p className="text-xs text-white/60 mb-1 uppercase">Watch Time</p>
                    <p className="text-2xl font-bold">{result.watchTimePercent}%</p>
                  </GlassCard>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <GlassCard>
                    <h3 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">Strengths</h3>
                    <ul className="space-y-3">
                      {result.strengths.map((s, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                          <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                  
                  <GlassCard>
                    <h3 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">Improvements</h3>
                    <ul className="space-y-3">
                      {result.improvements.map((s, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                          <AlertCircle className="w-5 h-5 text-yellow-400 shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                </div>

                <GlassCard className="border-primary/20 bg-primary/5">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-gradient flex items-center justify-center shrink-0">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-1">Algorithm Context</h3>
                      <p className="text-sm text-white/80">{result.competitorBenchmark}</p>
                      <p className="text-sm font-bold text-primary mt-2">Best posting time: {result.bestPostingTime}</p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
