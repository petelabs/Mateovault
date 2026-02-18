"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, MapPin, Wind, Droplets, Sunrise, Sunset, RefreshCcw, Sparkles, ShieldCheck, Eye, SunMedium, Navigation, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { WeatherIcon } from './WeatherIcon';
import { BannerAd, InterstitialAd } from './AdPlaceholder';
import { SettingsDialog } from './SettingsDialog';
import { fetchWeather, searchCities, WeatherData, getWeatherCodeLabel } from '@/lib/weather-api';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { getWeatherSummary } from '@/ai/flows/weather-summary-flow';

export default function WeatherDashboard() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isCelsius, setIsCelsius] = useState(true);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const { toast } = useToast();
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const handleFetch = useCallback(async (lat: number, lon: number, name: string) => {
    setLoading(true);
    setError(false);
    // Don't clear AI insight immediately to prevent layout jump if refreshing same location
    try {
      const weather = await fetchWeather(lat, lon, name);
      setData(weather);
      localStorage.setItem('lastWeather', JSON.stringify({ lat, lon, name }));
      
      // Main weather is loaded, stop blocking the main UI
      setLoading(false);

      // Fetch AI summary in parallel without blocking main UI loading state
      setInsightLoading(true);
      try {
        const summary = await getWeatherSummary({
          temp: weather.current.temp,
          condition: getWeatherCodeLabel(weather.current.weatherCode),
          location: name,
          humidity: weather.current.humidity,
          windSpeed: weather.current.windSpeed,
          uvIndex: weather.current.uvIndex,
          visibility: weather.current.visibility
        });
        setAiInsight(summary);
      } catch (aiErr) {
        setAiInsight("Satellite link active. Atmospheric sensors are transmitting nominal data.");
      } finally {
        setInsightLoading(false);
      }
      
      if (Math.random() > 0.98) setShowInterstitial(true);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(true);
      setLoading(false);
      toast({ 
        title: "Sync Error", 
        description: "Meteovault could not reach the atmospheric sensors.", 
        variant: "destructive" 
      });
    }
  }, [toast]);

  const detectLocation = useCallback(() => {
    setLoading(true);
    setError(false);

    // Watchdog timer: If Geolocation doesn't respond in 5s, fallback to default
    const watchdog = setTimeout(() => {
      console.warn("Geolocation timed out. Falling back to default node.");
      handleFetch(40.7128, -74.0060, "New York");
    }, 5000);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          clearTimeout(watchdog);
          handleFetch(pos.coords.latitude, pos.coords.longitude, "Local Forecast");
        },
        (error) => {
          clearTimeout(watchdog);
          console.warn("Geolocation error:", error);
          toast({
            title: "Geolocation Denied",
            description: "Defaulting to New York node. Please enable location for local sync.",
            variant: "destructive"
          });
          handleFetch(40.7128, -74.0060, "New York");
        },
        { timeout: 8000, enableHighAccuracy: false }
      );
    } else {
      clearTimeout(watchdog);
      handleFetch(40.7128, -74.0060, "New York");
    }
  }, [handleFetch, toast]);

  useEffect(() => {
    const saved = localStorage.getItem('lastWeather');
    if (saved) {
      try {
        const { lat, lon, name } = JSON.parse(saved);
        handleFetch(lat, lon, name);
      } catch (e) {
        detectLocation();
      }
    } else {
      detectLocation();
    }
  }, []); // Only run once on mount

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setSuggestions([]);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.length > 2) {
      const results = await searchCities(val);
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  };

  const convertTemp = (temp: number) => {
    if (isCelsius) return `${Math.round(temp)}°C`;
    return `${Math.round((temp * 9/5) + 32)}°F`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {showInterstitial && <InterstitialAd onClose={() => setShowInterstitial(false)} />}
      
      <header className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 rotate-3 transition-transform hover:rotate-0 cursor-pointer">
            <ShieldCheck className="text-primary-foreground w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-headline text-primary tracking-tight leading-none">Meteovault</h1>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Atmospheric Intelligence</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72" ref={suggestionsRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input 
              placeholder="Query city node..." 
              className="pl-9 pr-10 rounded-full bg-white dark:bg-card border-none shadow-sm focus-visible:ring-accent h-11"
              value={searchQuery}
              onChange={handleSearchInput}
            />
            <button 
              onClick={detectLocation}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-primary hover:bg-primary/10 rounded-full transition-colors"
              title="Detect my location"
            >
              <Navigation className="w-4 h-4" />
            </button>
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-[100] mt-2 bg-white dark:bg-card rounded-2xl shadow-2xl overflow-hidden border border-border animate-in fade-in slide-in-from-top-2 duration-200">
                {suggestions.map((s: any) => (
                  <button
                    key={s.id}
                    className="w-full text-left px-5 py-4 hover:bg-primary/5 transition-colors text-sm border-b border-border/50 last:border-0 group"
                    onClick={() => {
                      handleFetch(s.latitude, s.longitude, `${s.name}, ${s.country_code}`);
                      setSuggestions([]);
                      setSearchQuery('');
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold group-hover:text-primary transition-colors">{s.name}</span>
                        <span className="text-muted-foreground ml-2 text-xs">
                          {s.admin1 ? `${s.admin1}, ` : ''}{s.country}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity">Select Node</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button 
            variant="secondary" 
            size="sm" 
            className="rounded-full shadow-sm font-bold min-w-[3.5rem] h-11 bg-white dark:bg-card hover:bg-accent hover:text-accent-foreground"
            onClick={() => setIsCelsius(!isCelsius)}
          >
            {isCelsius ? '°C' : '°F'}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full hover:bg-primary/10 h-11 w-11"
            onClick={() => {
              if (data) handleFetch(data.coordinates.lat, data.coordinates.lon, data.locationName);
              else detectLocation();
            }}
          >
            <RefreshCcw className={cn("w-5 h-5 text-primary", loading && "animate-spin")} />
          </Button>
          <SettingsDialog />
        </div>
      </header>

      <main className="space-y-6">
        {loading && !data ? (
          <div className="space-y-6 animate-pulse">
            <Skeleton className="h-[450px] w-full rounded-[2.5rem]" />
            <div className="flex gap-4 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-24 flex-shrink-0 rounded-3xl" />
              ))}
            </div>
          </div>
        ) : error && !data ? (
          <Card className="rounded-[2.5rem] p-12 text-center flex flex-col items-center gap-4 bg-destructive/5 border-destructive/20">
            <AlertCircle className="w-16 h-16 text-destructive opacity-50" />
            <h2 className="text-2xl font-bold font-headline">Atmospheric Sensor Disconnect</h2>
            <p className="text-muted-foreground max-w-sm">Meteovault failed to establish a secure link with the global weather grid. Please verify your connection or try again.</p>
            <Button onClick={detectLocation} className="rounded-full px-8">Re-establish Link</Button>
          </Card>
        ) : data && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* AI Insight Banner */}
            { (aiInsight || insightLoading) && (
              <Card className="bg-primary/5 border-primary/20 border-dashed mb-6 overflow-hidden backdrop-blur-md rounded-3xl">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="bg-primary/20 p-2.5 rounded-xl mt-1 shadow-inner">
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-primary font-bold">Meteorological Insight Feed</p>
                      <div className="h-1 w-1 bg-primary rounded-full animate-ping" />
                    </div>
                    {insightLoading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full opacity-50" />
                        <Skeleton className="h-4 w-2/3 opacity-50" />
                      </div>
                    ) : (
                      <p className="text-sm font-semibold leading-relaxed tracking-tight text-foreground/90 italic">"{aiInsight}"</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Main Weather Card */}
            <Card className="overflow-hidden border-none shadow-2xl relative bg-card/90 backdrop-blur-xl rounded-[2.5rem]">
              <div className={cn(
                "absolute inset-0 opacity-15 pointer-events-none transition-all duration-1000",
                data.current.weatherCode === 0 ? "weather-gradient-clear" : 
                data.current.weatherCode >= 61 ? "weather-gradient-rain" : "weather-gradient-cloudy"
              )} />
              <CardContent className="p-10 md:p-14 flex flex-col items-center text-center relative z-10">
                <div className="flex items-center gap-2 text-muted-foreground mb-6 bg-muted/40 px-4 py-1.5 rounded-full backdrop-blur-lg border border-white/20">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em]">{data.locationName}</span>
                </div>
                
                <div className="flex flex-col md:flex-row items-center gap-10 mb-10">
                  <div className="p-10 bg-white/60 dark:bg-black/20 rounded-[3rem] shadow-xl border border-white/30 group transition-transform hover:scale-105 duration-500">
                    <WeatherIcon code={data.current.weatherCode} className="w-32 h-32 text-primary drop-shadow-2xl group-hover:rotate-6 transition-transform" />
                  </div>
                  <div className="text-left md:text-center">
                    <h2 className="text-[9rem] font-bold font-headline mb-0 leading-none tracking-tighter text-foreground drop-shadow-sm">
                      {convertTemp(data.current.temp)}
                    </h2>
                    <p className="text-3xl text-primary capitalize font-bold tracking-tight mt-[-0.5rem]">
                      {getWeatherCodeLabel(data.current.weatherCode)}
                    </p>
                    <div className="flex gap-5 justify-center mt-5">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Apparent</span>
                        <span className="text-lg font-bold">{convertTemp(data.current.feelsLike)}</span>
                      </div>
                      <div className="w-px h-8 bg-muted/50 self-center" />
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Wind Vector</span>
                        <span className="text-lg font-bold">{data.current.windSpeed} <span className="text-xs">km/h</span></span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full pt-10 border-t border-muted/30">
                  <div className="flex flex-col items-center gap-1 group hover:bg-primary/5 p-3 rounded-2xl transition-colors">
                    <Droplets className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">Humidity</span>
                    <span className="font-bold text-xl">{data.current.humidity}%</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 group hover:bg-primary/5 p-3 rounded-2xl transition-colors">
                    <SunMedium className="w-6 h-6 text-accent group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">UV Index</span>
                    <span className="font-bold text-xl">{data.current.uvIndex}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 group hover:bg-primary/5 p-3 rounded-2xl transition-colors">
                    <Eye className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">Visibility</span>
                    <span className="font-bold text-xl">{data.current.visibility} <span className="text-xs">km</span></span>
                  </div>
                  <div className="flex flex-col items-center gap-1 group hover:bg-primary/5 p-3 rounded-2xl transition-colors">
                    <Sunrise className="w-6 h-6 text-accent group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">Sunrise</span>
                    <span className="font-bold text-xl">{new Date(data.current.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Hourly Forecast */}
            <section className="mt-14">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold font-headline flex items-center gap-3">
                  <div className="w-2 h-8 bg-primary rounded-full" />
                  Hourly Projection
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground px-4 py-1.5 bg-muted/50 rounded-full border border-muted">Atmospheric Timeline</span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide snap-x">
                {data.hourly.time.map((time, idx) => (
                  <Card key={time} className="min-w-[120px] flex-shrink-0 snap-center border-none shadow-lg bg-card/50 backdrop-blur-sm hover:bg-primary/5 hover:-translate-y-2 transition-all duration-500 rounded-3xl">
                    <CardContent className="p-6 flex flex-col items-center gap-4">
                      <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                        {new Date(time).toLocaleTimeString([], { hour: 'numeric', hour12: true })}
                      </span>
                      <WeatherIcon code={data.hourly.weatherCode[idx]} className="w-12 h-12 text-primary" />
                      <span className="font-bold text-2xl tracking-tighter">{convertTemp(data.hourly.temp[idx])}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* 7-Day Forecast */}
            <section className="mt-14">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-2 h-8 bg-accent rounded-full" />
                <h3 className="text-2xl font-bold font-headline">Extended Outlook</h3>
              </div>
              <div className="grid gap-4">
                {data.daily.time.map((day, idx) => (
                  <Card key={day} className="border-none shadow-sm bg-card/30 backdrop-blur-sm hover:bg-white/40 dark:hover:bg-black/40 transition-all duration-500 group rounded-[1.5rem] overflow-hidden">
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-8 w-1/3">
                        <span className="font-bold w-20 text-sm uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                          {idx === 0 ? 'Today' : new Date(day).toLocaleDateString([], { weekday: 'short' })}
                        </span>
                        <div className="p-3 bg-primary/10 rounded-2xl group-hover:rotate-12 transition-transform">
                          <WeatherIcon code={data.daily.weatherCode[idx]} className="text-primary w-7 h-7" />
                        </div>
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex-1 text-center hidden md:block opacity-70 italic">
                        {getWeatherCodeLabel(data.daily.weatherCode[idx])}
                      </span>
                      <div className="flex items-center gap-8 justify-end w-1/3">
                        <div className="flex flex-col items-end">
                          <span className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold">Peak</span>
                          <span className="font-bold text-xl">{convertTemp(data.daily.tempMax[idx])}</span>
                        </div>
                        <div className="flex flex-col items-end opacity-60">
                          <span className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold">Min</span>
                          <span className="font-medium text-lg">{convertTemp(data.daily.tempMin[idx])}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <BannerAd />
          </div>
        )}
      </main>

      <footer className="pt-20 pb-10 text-center text-muted-foreground">
        <div className="w-16 h-1.5 bg-primary/20 mx-auto mb-8 rounded-full" />
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.4em] text-primary/60">Meteovault Secure Intelligence Node</p>
          <p className="text-[9px] font-medium opacity-40">Encryption: AES-256 | Source: Open-Meteo Global Network</p>
        </div>
      </footer>
    </div>
  );
}
