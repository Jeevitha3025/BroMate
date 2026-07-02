import React, { useState } from 'react';
import { GlassCard, GradientButton, Badge } from '@/components/ui/shared';
import { useGenerateReel } from '@workspace/api-client-react';
import { Sparkles, Video, Copy, BookmarkPlus, ArrowRight, Play, Type, Hash, ListVideo } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
type ReelPromptInputPlatform = 'instagram' | 'youtube' | 'linkedin';
type ReelPromptInputTone = 'funny' | 'serious' | 'motivational' | 'educational' | 'trending';
import { cn } from '@/lib/utils';

export default function PromptToReel() {
  const [prompt, setPrompt] = useState('A funny placement reel about being a computer science major applying to 100 companies and getting 0 replies.');
  const [platform, setPlatform] = useState<ReelPromptInputPlatform>('instagram');
  const [tone, setTone] = useState<ReelPromptInputTone>('funny');
  const [duration, setDuration] = useState(30);
  const [activeTab, setActiveTab] = useState<'script' | 'hook' | 'storyboard' | 'captions'>('script');
  
  const generateReel = useGenerateReel();
  
  // Use mutation data or default to null until generated
  const result = generateReel.data;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) return;
    generateReel.mutate({
      data: { prompt, platform, tone, duration }
    });
  };

  return (
    <div className="space-y-8 pb-12 max-w-5xl mx-auto">
      <div className="text-center max-w-2xl mx-auto pt-8 mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-medium mb-6">
          <Sparkles className="w-4 h-4" /> AI Magic Engine
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Idea to Reel in Seconds.</h1>
        <p className="text-lg text-white/60">Type a raw thought. Get a complete hook, script, and storyboard optimized for the algorithm.</p>
      </div>

      <GlassCard className="p-2 sm:p-2 border-primary/20 shadow-primary/10 shadow-2xl relative z-20">
        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-2 bg-black/40 rounded-xl p-2">
          <div className="flex-1 relative">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your reel idea..."
              className="w-full h-[60px] min-h-[60px] max-h-[120px] bg-transparent border-none resize-none px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-0"
            />
          </div>
          <div className="flex flex-wrap sm:flex-col gap-2 p-2 border-t sm:border-t-0 sm:border-l border-white/10 shrink-0 min-w-[200px]">
            <select 
              value={platform} 
              onChange={(e) => setPlatform(e.target.value as any)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none w-full"
            >
              <option value="instagram">Instagram Reel</option>
              <option value="youtube">YouTube Shorts</option>
              <option value="linkedin">LinkedIn Video</option>
            </select>
            <div className="flex gap-2 w-full">
              <select 
                value={tone} 
                onChange={(e) => setTone(e.target.value as any)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none flex-1"
              >
                <option value="funny">Funny</option>
                <option value="educational">Educational</option>
                <option value="motivational">Motivational</option>
                <option value="trending">Trending</option>
              </select>
            </div>
            <GradientButton type="submit" loading={generateReel.isPending} className="w-full py-2">
              Generate <ArrowRight className="w-4 h-4 ml-1" />
            </GradientButton>
          </div>
        </form>
      </GlassCard>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pt-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Generated Assets</h2>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium">
                  <BookmarkPlus className="w-4 h-4" /> Save to Memory
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors text-sm font-medium">
                  <Video className="w-4 h-4" /> Create Content
                </button>
              </div>
            </div>

            <GlassCard className="p-0 overflow-hidden">
              <div className="flex border-b border-white/10 overflow-x-auto hide-scrollbar">
                {[
                  { id: 'hook', icon: Play, label: 'The Hook' },
                  { id: 'script', icon: Type, label: 'Full Script' },
                  { id: 'storyboard', icon: ListVideo, label: 'Storyboard' },
                  { id: 'captions', icon: Hash, label: 'Captions & Tags' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap",
                      activeTab === tab.id 
                        ? "border-primary text-primary bg-primary/5" 
                        : "border-transparent text-white/60 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-6 md:p-8 min-h-[300px]">
                {activeTab === 'hook' && (
                  <div className="space-y-6">
                    <div>
                      <Badge variant="primary" className="mb-3">Opening Hook</Badge>
                      <p className="text-2xl font-bold leading-relaxed">{result.hook}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-sm font-medium text-white/60 mb-2">Why this works:</p>
                      <p className="text-sm">This hook targets a specific relatable pain point within the first 3 seconds, ensuring high retention from your target audience.</p>
                    </div>
                  </div>
                )}

                {activeTab === 'script' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center mb-4">
                      <Badge variant="outline">Estimated: {result.estimatedDurationSeconds}s</Badge>
                      <button className="text-white/40 hover:text-white"><Copy className="w-4 h-4" /></button>
                    </div>
                    <div className="prose prose-invert max-w-none text-lg leading-relaxed whitespace-pre-wrap font-medium text-white/90">
                      {result.script}
                    </div>
                  </div>
                )}

                {activeTab === 'storyboard' && (
                  <div className="space-y-4">
                    {result.storyboard.map((scene, i) => (
                      <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="w-12 h-12 rounded-lg bg-white/10 flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs text-white/60">Sc</span>
                          <span className="font-bold">{scene.sceneNumber}</span>
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex gap-2">
                            <Badge>{scene.duration}s</Badge>
                            <Badge variant="outline">{scene.cameraAngle}</Badge>
                            <Badge variant="outline">{scene.transition}</Badge>
                          </div>
                          <p className="font-medium">{scene.description}</p>
                          {scene.voiceover && (
                            <div className="flex gap-2 mt-2 pt-2 border-t border-white/10">
                              <Type className="w-4 h-4 shrink-0 text-primary mt-0.5" />
                              <p className="text-sm text-primary-100 italic">"{scene.voiceover}"</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    <div className="mt-6">
                      <h3 className="text-sm font-bold text-white/60 mb-3">Visual Suggestions</h3>
                      <div className="flex flex-wrap gap-2">
                        {result.visualSuggestions.map((s, i) => (
                          <span key={i} className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm border border-primary/20">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'captions' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-bold text-white/60 mb-3">Post Caption</h3>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10 relative group">
                        <p className="whitespace-pre-wrap">{result.captions}</p>
                        <button className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-white/40 hover:text-white transition-all">
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-bold text-white/60 mb-3">Call to Action</h3>
                      <p className="font-medium text-lg px-4 py-3 border-l-2 border-primary bg-primary/5">{result.cta}</p>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white/60 mb-3">Hashtags</h3>
                      <div className="flex flex-wrap gap-2">
                        {result.hashtags.map((tag, i) => (
                          <span key={i} className="text-primary-400 font-medium">#{tag.replace('#', '')}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
