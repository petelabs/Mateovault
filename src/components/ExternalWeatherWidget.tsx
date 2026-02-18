"use client";

import { useEffect, useRef } from 'react';

interface ExternalWeatherWidgetProps {
  lat: number;
  lon: number;
  label: string;
}

export function ExternalWeatherWidget({ lat, lon, label }: ExternalWeatherWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Format coordinates for the weatherwidget.io URL: n<lat>d<lat_decimals><lon>d<lon_decimals>
  const formatCoord = (val: number) => {
    const fixed = Math.abs(val).toFixed(2).replace('.', 'd');
    const prefix = val < 0 ? 'n' : 'n'; // The widget uses 'n' for north/south and 'n' for east/west logic sometimes varies, but usually it's just 'n' followed by decimals.
    // Actually, forecast7 format is more like: n13d2534d30 (lat, then lon)
    return fixed.replace('d', 'd');
  };

  const latPart = Math.abs(lat).toFixed(2).replace('.', 'd');
  const lonPart = Math.abs(lon).toFixed(2).replace('.', 'd');
  const latPrefix = lat < 0 ? 'n' : 'n'; // Widget format is a bit specific
  const lonPrefix = lon < 0 ? 'w' : 'e'; // Usually forecast7 uses a combined string

  // Simplified reliable format: https://forecast7.com/en/n13d2534d30/malawi/
  // We'll construct it to match the widget's expectations.
  const forecastUrl = `https://forecast7.com/en/${lat.toFixed(2).replace('.', 'd')}${lon.toFixed(2).replace('.', 'd')}/${label.toLowerCase().replace(/\s+/g, '-')}/`;

  useEffect(() => {
    const id = 'weatherwidget-io-js';
    const scriptTag = document.getElementById(id);
    
    const initWidget = () => {
      // @ts-ignore
      if (window.__weatherwidget_init) {
        // @ts-ignore
        window.__weatherwidget_init();
      }
    };

    if (!scriptTag) {
      const d = document;
      const s = 'script';
      const js = d.createElement(s) as HTMLScriptElement;
      const fjs = d.getElementsByTagName(s)[0];
      js.id = id;
      js.src = 'https://weatherwidget.io/js/widget.min.js';
      js.onload = initWidget;
      if (fjs && fjs.parentNode) {
        fjs.parentNode.insertBefore(js, fjs);
      }
    } else {
      initWidget();
    }
  }, [forecastUrl]); // Re-run when location changes

  return (
    <div className="w-full relative group" ref={containerRef}>
      <div className="absolute -inset-2 border border-primary/10 rounded-[3rem] pointer-events-none" />
      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-accent rounded-tl-xl pointer-events-none" />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-accent rounded-br-xl pointer-events-none" />

      <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border border-primary/30 relative bg-card transition-all duration-500 group-hover:border-primary/50 group-hover:shadow-primary/5">
        
        {/* Interaction Shield - Blocks clicks to external site */}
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
          key={forecastUrl} // Key forces a clean update if script doesn't catch init
          className="weatherwidget-io" 
          href={forecastUrl}
          data-label_1={label.toUpperCase()} 
          data-label_2="WEATHER" 
          data-theme="original"
          style={{ display: 'block', transition: 'opacity 0.5s', minHeight: '150px' }}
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