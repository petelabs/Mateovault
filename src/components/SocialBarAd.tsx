"use client";

import { X, ExternalLink, Zap } from 'lucide-react';
import { useState } from 'react';

export const SocialBarAd = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[150] p-3 animate-in slide-in-from-bottom-full duration-500">
      <div className="max-w-md mx-auto relative group">
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 shadow-lg z-10 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-3 h-3" />
        </button>
        
        <div className="bg-white/90 dark:bg-card/90 backdrop-blur-md border border-primary/20 rounded-2xl shadow-2xl p-4 flex items-center gap-4 cursor-pointer hover:border-primary transition-all">
          <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center shrink-0">
            <Zap className="w-6 h-6 text-accent animate-bounce" />
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="font-bold text-sm truncate uppercase tracking-tight">Vault Upgrade Available</h5>
            <p className="text-[10px] text-muted-foreground truncate uppercase font-bold opacity-60">Unlock Hyper-Local Intelligence Nodes</p>
          </div>
          <div className="bg-primary/10 text-primary p-2 rounded-lg">
            <ExternalLink className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};