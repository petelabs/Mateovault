"use client";

import { useEffect, useRef } from 'react';

interface ExternalWeatherWidgetProps {
  lat: number;
  lon: number;
  label: string;
}

export function ExternalWeatherWidget({ lat, lon, label }: ExternalWeatherWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate robust URL for the external widget service
  // Pattern: [n/s][lat]d[lat][e/w][lon]d[lon]
  const latPrefix = lat < 0 ? 's' : 'n';
  const lonPrefix = lon < 0 ? 'w' : 'e';
  const latVal = Math.abs(lat).toFixed(2).replace('.', 'd');
  const lonVal = Math.abs(lon).toFixed(2).replace('.', 'd');
  
  // Use the verified format that matches your working Malawi example
  const forecastUrl = `https://forecast7.com/en/${latPrefix}${latVal}${lonPrefix}${lonVal}/${label.toLowerCase().replace(/\s+/g, '-')}/`;

  useEffect(() => {
    const scriptId = 'weatherwidget-io-js';
    
    const initWidget = () => {
      // @ts-ignore
      if (window.__weatherwidget_init) {
        // @ts-ignore
        window.__weatherwidget_init();
      }
    };

    const loadScript = () => {
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://weatherwidget.io/js/widget.min.js';
        script.onload = initWidget;
        document.body.appendChild(script);
      } else {
        initWidget();
      }
    };

    // Slight delay to ensure React has updated the <a> tag attributes in the DOM
    const timer = setTimeout(loadScript, 150);
    return () => clearTimeout(timer);
  }, [forecastUrl, label]);

  return (
    <div className="w-full relative group min-h-[150px]" ref={containerRef}>
      {/* Visual Frame Decorators */}
      <div className="absolute -inset-2 border border-primary/10 rounded-[3rem] pointer-events-none" />
      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-accent rounded-tl-xl pointer-events-none" />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-accent rounded-br-xl pointer-events-none" />

      <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border border-primary/30 relative bg-white transition-all duration-500 group-hover:border-primary/50 group-hover:shadow-primary/5">
        
        {/* Interaction Shield - Transparent layer that captures all clicks */}
        <div 
          className="absolute inset-0 z-[60] cursor-default bg-transparent" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        />

        {/* Scan Line Effect - Visual layer below the shield */}
        <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden opacity-30">
          <div className="w-full h-1/2 bg-gradient-to-b from-transparent via-primary/20 to-transparent scan-line" />
        </div>

        <a 
          className="weatherwidget-io" 
          href={forecastUrl}
          data-label_1={label.toUpperCase()} 
          data-label_2="WEATHER" 
          data-theme="original"
          style={{ 
            display: 'block', 
            minHeight: '150px',
            backgroundColor: 'white' // Prevents visual artifacts while loading
          }}
        >
          {label.toUpperCase()} WEATHER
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
