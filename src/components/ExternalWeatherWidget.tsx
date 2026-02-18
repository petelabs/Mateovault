"use client";

import { useEffect } from 'react';

export function ExternalWeatherWidget() {
  useEffect(() => {
    const scriptId = 'weatherwidget-io-js';
    
    const loadScript = () => {
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://weatherwidget.io/js/widget.min.js';
        document.body.appendChild(script);
      } else {
        // @ts-ignore
        if (window.__weatherwidget_init) {
          // @ts-ignore
          window.__weatherwidget_init();
        }
      }
    };

    const timer = setTimeout(loadScript, 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full relative group">
      {/* Visual Frame Decorators */}
      <div className="absolute -inset-2 border border-primary/10 rounded-[3rem] pointer-events-none" />
      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-accent rounded-tl-xl pointer-events-none" />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-accent rounded-br-xl pointer-events-none" />

      <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border border-primary/30 relative bg-white min-h-[150px]">
        
        {/* Interaction Shield: Prevents clicks from reaching the anchor tag */}
        <div className="absolute inset-0 z-[100] cursor-default bg-transparent" />

        {/* Scan Line Effect - Visual only */}
        <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden opacity-20">
          <div className="w-full h-1/2 bg-gradient-to-b from-transparent via-primary/20 to-transparent scan-line" />
        </div>

        <a 
          className="weatherwidget-io" 
          href="https://forecast7.com/en/n13d2534d30/malawi/" 
          data-label_1="MALAWI" 
          data-label_2="WEATHER" 
          data-theme="original"
          style={{ 
            display: 'block', 
            minHeight: '150px',
            backgroundColor: 'white'
          }}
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
