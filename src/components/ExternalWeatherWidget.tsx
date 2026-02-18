"use client";

import { useEffect } from 'react';

export function ExternalWeatherWidget() {
  useEffect(() => {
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
    <div className="w-full relative group">
      {/* High-Tech Frame Decorator */}
      <div className="absolute -inset-2 border border-primary/10 rounded-[3rem] pointer-events-none" />
      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-accent rounded-tl-xl pointer-events-none" />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-accent rounded-br-xl pointer-events-none" />

      <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border border-primary/30 relative bg-card transition-all duration-500 group-hover:border-primary/50 group-hover:shadow-primary/5">
        
        {/* Interaction Shield */}
        <div 
          className="absolute inset-0 z-50 cursor-default bg-transparent" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        />

        {/* Scan Line Effect */}
        <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
          <div className="w-full h-1/2 bg-gradient-to-b from-transparent via-primary/5 to-transparent scan-line" />
        </div>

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
      
      <div className="mt-4 flex justify-between items-center px-4">
        <div className="flex gap-2">
          <div className="w-1 h-1 bg-primary rounded-full animate-ping" />
          <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Streaming Verified Node Data</span>
        </div>
        <span className="text-[8px] font-bold uppercase tracking-widest text-primary">Status: Secure</span>
      </div>
    </div>
  );
}