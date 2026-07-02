import React, { useState } from 'react';
import { GlassCard, Badge, GradientButton } from '@/components/ui/shared';
import { useGetMemoryItems, useDeleteMemoryItem } from '@workspace/api-client-react';
import { Search, Plus, Trash2, Tag, Play, Type, LayoutTemplate, Palette, Settings, BarChart, ExternalLink } from 'lucide-react';
type MemoryItemType = 'template' | 'style' | 'caption' | 'hook' | 'transition' | 'color' | 'platform_pref' | 'performance';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { getGetMemoryItemsQueryKey } from '@workspace/api-client-react';

const TYPE_ICONS: Record<MemoryItemType, React.ReactNode> = {
  template: <LayoutTemplate className="w-4 h-4" />,
  style: <Palette className="w-4 h-4" />,
  caption: <Type className="w-4 h-4" />,
  hook: <Play className="w-4 h-4" />,
  transition: <ExternalLink className="w-4 h-4" />,
  color: <Palette className="w-4 h-4" />,
  platform_pref: <Settings className="w-4 h-4" />,
  performance: <BarChart className="w-4 h-4" />
};

const TABS: { id: MemoryItemType | 'all', label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'template', label: 'Templates' },
  { id: 'hook', label: 'Hooks' },
  { id: 'caption', label: 'Captions' },
  { id: 'style', label: 'Styles' },
  { id: 'platform_pref', label: 'Platform Prefs' },
];

export default function CreatorMemory() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<MemoryItemType | 'all'>('all');
  
  const { data: items, isLoading } = useGetMemoryItems({ 
    query: query || undefined, 
    type: activeTab !== 'all' ? activeTab : undefined 
  });
  
  const deleteItem = useDeleteMemoryItem();
  const queryClient = useQueryClient();

  const handleDelete = (id: number) => {
    if (confirm('Delete this memory item?')) {
      deleteItem.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMemoryItemsQueryKey() });
        }
      });
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Creator Memory</h1>
          <p className="text-white/60">Your AI remembers your style, templates, and what works.</p>
        </div>
        <GradientButton className="shrink-0">
          <Plus className="w-4 h-4" /> Add to Memory
        </GradientButton>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask AI: 'Find my blue internship template...' or 'Best hooks from last month'"
          className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all text-lg"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 rounded bg-white/10 text-xs font-bold text-white/60">
          AI SEARCH
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
              activeTab === tab.id 
                ? "bg-primary text-white" 
                : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-48 rounded-2xl bg-white/5 animate-pulse"></div>
          ))}
        </div>
      ) : items && items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <GlassCard key={item.id} className="flex flex-col group">
              <div className="flex justify-between items-start mb-4">
                <Badge variant="outline" className="flex items-center gap-1.5 capitalize">
                  {TYPE_ICONS[item.type]} {item.type.replace('_', ' ')}
                </Badge>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-md hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-white/70 text-sm line-clamp-3 mb-4 flex-1">
                {item.content}
              </p>
              
              <div className="mt-auto space-y-4">
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map(tag => (
                      <span key={tag} className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded-md flex items-center gap-1">
                        <Tag className="w-3 h-3" /> {tag}
                      </span>
                    ))}
                  </div>
                )}
                
                <div className="flex justify-between items-center text-xs text-white/40 pt-4 border-t border-white/10">
                  <span>Used {item.timesUsed} times</span>
                  {item.lastUsedAt && <span>Last: {format(parseISO(item.lastUsedAt), 'MMM d, yyyy')}</span>}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-white/20" />
          </div>
          <h3 className="text-xl font-bold mb-2">No memory items found</h3>
          <p className="text-white/60 mb-6">Try a different search term or add a new item to your memory.</p>
          <GradientButton>Add First Memory</GradientButton>
        </div>
      )}
    </div>
  );
}
