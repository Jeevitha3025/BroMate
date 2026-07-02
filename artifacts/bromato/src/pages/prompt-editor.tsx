import React, { useState } from 'react';
import { GlassCard, GradientButton, Badge } from '@/components/ui/shared';
import { useEditPrompt } from '@workspace/api-client-react';
import { Wand2, History, RotateCcw, FastForward, SplitSquareHorizontal, CheckCircle2, MessageSquare, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
type PromptEditInputContentType = 'script' | 'caption' | 'storyboard' | 'hooks';

const mockOriginalScript = `Here's why you're failing your coding interviews.
You spend 100 hours grinding LeetCode hards, but you can't explain your thought process out loud.
Interviewers don't care if you memorize the optimal solution. They care if you can collaborate.
Next time, try the "think out loud" method. Speak before you type.`;

export default function PromptEditor() {
  const [content, setContent] = useState(mockOriginalScript);
  const [instruction, setInstruction] = useState('');
  const editPrompt = useEditPrompt();

  const handleEdit = (quickInstruction?: string) => {
    const finalInstruction = quickInstruction || instruction;
    if (!finalInstruction) return;

    editPrompt.mutate({
      data: {
        originalContent: content,
        editInstruction: finalInstruction,
        contentType: 'script'
      }
    });
  };

  const applyChanges = () => {
    if (editPrompt.data?.edited) {
      setContent(editPrompt.data.edited);
      editPrompt.reset();
      setInstruction('');
    }
  };

  return (
    <div className="space-y-6 h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Prompt Editor</h1>
          <p className="text-white/60 text-sm">Refine your scripts with AI assistance.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm font-medium transition-colors flex items-center gap-2">
            <History className="w-4 h-4" /> History
          </button>
          <GradientButton className="py-2 px-6">Save Changes</GradientButton>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        {/* Left: Editor Area */}
        <GlassCard className="lg:col-span-7 flex flex-col p-0 overflow-hidden">
          <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center shrink-0">
            <div className="flex gap-2">
              <Badge variant="primary">Script</Badge>
              <Badge variant="outline">00:24s</Badge>
            </div>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto">
            {editPrompt.data && !editPrompt.isPending ? (
              <div className="space-y-6">
                <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 line-through opacity-60">
                  {editPrompt.data.original}
                </div>
                <div className="flex justify-center -my-2 relative z-10">
                  <div className="bg-primary px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                    <Wand2 className="w-3 h-3" /> AI Edited
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/10 font-medium">
                  {editPrompt.data.edited}
                </div>
                
                <div className="flex gap-2 justify-end mt-4">
                  <button 
                    onClick={() => editPrompt.reset()}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors"
                  >
                    Reject
                  </button>
                  <button 
                    onClick={applyChanges}
                    className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 font-medium text-sm transition-colors flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Accept Changes
                  </button>
                </div>
              </div>
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-full bg-transparent border-none resize-none text-lg leading-relaxed focus:outline-none text-white/90"
                placeholder="Write your script here..."
              />
            )}
          </div>
        </GlassCard>

        {/* Right: AI Co-pilot */}
        <div className="lg:col-span-5 flex flex-col gap-4 min-h-0">
          <GlassCard className="flex-1 flex flex-col shrink-0">
            <h3 className="font-bold flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-primary" /> AI Instructions
            </h3>
            
            <div className="space-y-2 mb-6">
              {[
                { label: 'Make it punchier', icon: FastForward },
                { label: 'Shorten by 20%', icon: SplitSquareHorizontal },
                { label: 'Change tone to motivational', icon: MessageSquare },
                { label: 'Add a stronger hook', icon: RotateCcw },
              ].map((btn, i) => (
                <button 
                  key={i}
                  onClick={() => handleEdit(btn.label)}
                  disabled={editPrompt.isPending}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all text-left disabled:opacity-50"
                >
                  <btn.icon className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">{btn.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-auto">
              <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Custom Instruction</label>
              <div className="relative">
                <textarea
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder="E.g., rewrite the ending to ask a question..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 pr-12 text-sm focus:outline-none focus:border-primary/50 resize-none h-24"
                />
                <button 
                  onClick={() => handleEdit()}
                  disabled={!instruction || editPrompt.isPending}
                  className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-primary text-white disabled:opacity-50 hover:bg-primary/80 transition-colors"
                >
                  {editPrompt.isPending ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                  ) : (
                    <Wand2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </GlassCard>

          {editPrompt.data?.changesSummary && (
            <GlassCard className="bg-primary/5 border-primary/20 shrink-0">
              <h4 className="text-sm font-bold text-primary mb-2">AI Summary</h4>
              <p className="text-sm text-white/80">{editPrompt.data.changesSummary}</p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
