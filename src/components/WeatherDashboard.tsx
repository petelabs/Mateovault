"use client";

import { Search, ShieldCheck, Activity, Navigation, RefreshCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BannerAd } from './AdPlaceholder';
import { SettingsDialog } from './SettingsDialog';
import { ExternalWeatherWidget } from './ExternalWeatherWidget';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export default function WeatherDashboard() {
  const [loading, setLoading] = useState(false);

  const handleManualSync = () => {
    setLoading(true);
    // Reload the widget script/iframe by triggering a state toggle or re-init
    // For external widgets, a simple page refresh or re-mount of the component works best
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 rotate-3 transition-transform hover:rotate-0 cursor-pointer">
            <ShieldCheck className="text-primary-foreground w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-headline text-primary tracking-tight leading-none">Meteovault</h1>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
              <Activity className="w-3 h-3 text-accent animate-pulse" />
              Verified Intelligence
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input 
              placeholder="Search local nodes..." 
              className="pl-9 pr-10 rounded-full bg-white dark:bg-card border-none shadow-sm focus-visible:ring-accent h-11"
              disabled
            />
            <button 
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-primary hover:bg-primary/10 rounded-full transition-colors opacity-50 cursor-not-allowed"
              title="Geolocation Disabled"
            >
              <Navigation className="w-4 h-4" />
            </button>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full hover:bg-primary/10 h-11 w-11"
            onClick={handleManualSync}
          >
            <RefreshCcw className={cn("w-5 h-5 text-primary", loading && "animate-spin")} />
          </Button>
          <SettingsDialog />
        </div>
      </header>

      <main className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Primary Data Source */}
        <div className="relative">
          <ExternalWeatherWidget />
        </div>

        {/* Informational Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
          <div className="p-8 rounded-[2rem] bg-card/50 border border-primary/10 backdrop-blur-sm">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-2">Node Status</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Meteovault is currently connected to the verified Malawi Atmospheric Node. Sensor data is relayed via the Forecast7 global grid.
            </p>
          </div>
          <div className="p-8 rounded-[2rem] bg-card/50 border border-accent/10 backdrop-blur-sm">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-accent mb-2">Sync Intelligence</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Data transmissions are secured using AES-256 protocols. Your local intelligence node is protected by the Meteovault interaction shield.
            </p>
          </div>
        </section>

        <BannerAd />
      </main>

      <footer className="pt-20 pb-10 text-center text-muted-foreground">
        <div className="w-16 h-1.5 bg-primary/20 mx-auto mb-8 rounded-full" />
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.4em] text-primary/60">Meteovault Secure Intelligence Node</p>
          <p className="text-[9px] font-medium opacity-40">Encryption: Enabled | Source: Verified External Node</p>
        </div>
      </footer>
    </div>
  );
}
