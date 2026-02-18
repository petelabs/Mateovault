"use client";

import { useEffect } from 'react';

export function ExternalWeatherWidget() {
  useEffect(() => {
    // Re-initialize the weatherwidget.io script if it's already on the page
    // or create it if it's not.
    const id = 'weatherwidget-io-js';
    const scriptTag = document.getElementById(id);
    
    if (scriptTag) {
      // @ts-ignore
      if (window.__weatherwidget_init) window.__weatherwidget_init();
    } else {
      const d = document;
      const s = 'script';
      const js = d.createElement(s) as HTMLScriptElement;
      const fjs = d.getElementsByTagName(s)[0];
      js.id = id;
      js.src = 'https://weatherwidget.io/js/widget.min.js';
      if (fjs && fjs.parentNode) {
        fjs.parentNode.insertBefore(js, fjs);
      }
    }
  }, []);

  return (
    <div className="w-full mb-10 group">
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">Verified Atmospheric Intelligence Node</span>
      </div>
      <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border border-primary/20 relative bg-card transition-all duration-500 group-hover:border-primary/40">
        {/* Interaction Shield: Prevents clicks from triggering the anchor link */}
        <div 
          className="absolute inset-0 z-50 cursor-default" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        />
        <a 
          className="weatherwidget-io" 
          href="https://forecast7.com/en/n13d2534d30/malawi/" 
          data-label_1="MALAWI" 
          data-label_2="WEATHER" 
          data-theme="original"
          style={{ display: 'block', transition: 'opacity 0.5s', minHeight: '150px' }}
        >
          MALAWI WEATHER
        </a>
      </div>
    </div>
  );
}
