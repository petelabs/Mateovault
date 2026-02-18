"use client";

import { ShieldCheck, Activity, Wifi, Cpu, Database, ChevronRight } from 'lucide-react';
import { SettingsDialog } from './SettingsDialog';
import { ExternalWeatherWidget } from './ExternalWeatherWidget';
import { SocialBarAd } from './SocialBarAd';

export default function WeatherDashboard() {
  return (
    <div className="h-full flex flex-col p-4 md:p-8 relative">
      {/* System Status Bar */}
      <div className="flex items-center justify-between mb-6 px-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3 h-3 text-primary" />
            <span className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase">Linked</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3 h-3 text-accent" />
            <span className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase">Optimal</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Database className="w-3 h-3 text-primary" />
            <span className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase">Synced</span>
          </div>
        </div>
        <div className="text-[9px] font-bold text-primary uppercase tracking-tighter tabular-nums">
          Node ID: MV-MALAWI-01
        </div>
      </div>

      <header className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <ShieldCheck className="text-primary-foreground w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-headline text-primary tracking-tight leading-none">Meteovault</h1>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-1">
              <Activity className="w-2.5 h-2.5 text-accent animate-pulse" />
              Atmospheric Node
            </span>
          </div>
        </div>
        <SettingsDialog />
      </header>

      <main className="flex-1 flex flex-col justify-center gap-12 max-w-2xl mx-auto w-full animate-in fade-in zoom-in-95 duration-700">
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Station: Malawi Central</h2>
            <span className="text-[8px] font-mono opacity-40">UTC +02:00</span>
          </div>
          <ExternalWeatherWidget />
        </div>

        {/* Intelligence Logs */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <ChevronRight className="w-3 h-3 text-primary" />
            <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">System Log Feed</span>
          </div>
          <div className="p-4 rounded-2xl bg-card/40 border border-primary/10 backdrop-blur-sm space-y-2 font-mono text-[8px] text-muted-foreground/70 uppercase">
            <p className="flex justify-between"><span>[INIT] Sensor Array Calibration</span><span className="text-primary">OK</span></p>
            <p className="flex justify-between"><span>[SYNC] Node: MALAWI</span><span className="text-primary">ESTABLISHED</span></p>
            <p className="flex justify-between"><span>[PROT] Interaction Shield Active</span><span className="text-accent">READY</span></p>
          </div>
        </div>
      </main>

      {/* Ad Section Spacer */}
      <div className="mt-auto h-24" /> 
      <SocialBarAd />

      <footer className="mt-4 pb-2 text-center opacity-30 select-none">
        <p className="text-[8px] font-bold uppercase tracking-[0.5em]">Meteovault Intelligence | Session Secure</p>
      </footer>
    </div>
  );
}
