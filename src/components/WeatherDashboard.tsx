"use client";

import { useState, useEffect } from 'react';
import { ShieldCheck, Activity, Wifi, Cpu, Database, ChevronRight, Search, Navigation } from 'lucide-react';
import { SettingsDialog } from './SettingsDialog';
import { ExternalWeatherWidget } from './ExternalWeatherWidget';
import { SocialBarAd } from './SocialBarAd';
import { Input } from './ui/input';
import { searchCities } from '@/lib/weather-api';

export default function WeatherDashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [currentLocation, setCurrentLocation] = useState({
    lat: -13.25,
    lon: 34.30,
    name: 'Malawi'
  });
  const [isSearching, setIsSearching] = useState(false);

  // Auto-detect location on first load with fail-safe fallback
  useEffect(() => {
    handleDetectLocation();
  }, []);

  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            name: 'Local Node'
          });
        },
        (error) => {
          console.log('Geolocation error:', error);
          // Default to a verified hub if detection fails
          setCurrentLocation({
            lat: -13.25,
            lon: 34.30,
            name: 'Malawi'
          });
        },
        { timeout: 5000 }
      );
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      setIsSearching(true);
      try {
        const results = await searchCities(query);
        setSearchResults(results);
      } catch (err) {
        console.error("Search failed:", err);
      }
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  const selectLocation = (city: any) => {
    setCurrentLocation({
      lat: city.latitude,
      lon: city.longitude,
      name: city.name
    });
    setSearchQuery('');
    setSearchResults([]);
    setIsSearching(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchResults.length > 0) {
      selectLocation(searchResults[0]);
    }
  };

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
          Node ID: MV-{currentLocation.name.toUpperCase().slice(0, 6)}-01
        </div>
      </div>

      <header className="flex items-center justify-between mb-6">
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

      {/* Search Protocol */}
      <div className="relative mb-8 max-w-md mx-auto w-full z-[110]">
        <div className="relative group">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <Input 
            className="pl-10 pr-10 bg-card/50 border-primary/20 rounded-2xl h-12 text-sm focus:ring-primary/30 transition-all uppercase font-bold tracking-wider"
            placeholder="Initialize Search Protocol..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button 
            onClick={handleDetectLocation}
            className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-primary transition-colors"
            title="Locate Node"
          >
            <Navigation className="w-4 h-4" />
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-primary/20 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {searchResults.map((city) => (
              <button
                key={`${city.latitude}-${city.longitude}-${city.id || Math.random()}`}
                onClick={() => selectLocation(city)}
                className="w-full p-4 text-left hover:bg-primary/5 flex items-center justify-between group border-b border-primary/5 last:border-0"
              >
                <div>
                  <p className="font-bold text-xs uppercase tracking-wider">{city.name}</p>
                  <p className="text-[8px] text-muted-foreground uppercase">{city.admin1}, {city.country}</p>
                </div>
                <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      <main className="flex-1 flex flex-col justify-center gap-8 max-w-2xl mx-auto w-full animate-in fade-in zoom-in-95 duration-700">
        <ExternalWeatherWidget 
          lat={currentLocation.lat} 
          lon={currentLocation.lon} 
          label={currentLocation.name} 
        />

        {/* Intelligence Logs */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <ChevronRight className="w-3 h-3 text-primary" />
            <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">System Log Feed</span>
          </div>
          <div className="p-4 rounded-2xl bg-card/40 border border-primary/10 backdrop-blur-sm space-y-2 font-mono text-[8px] text-muted-foreground/70 uppercase">
            <p className="flex justify-between"><span>[INIT] Sensor Array Calibration</span><span className="text-primary">OK</span></p>
            <p className="flex justify-between"><span>[SYNC] Node: {currentLocation.name}</span><span className="text-primary">ESTABLISHED</span></p>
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
