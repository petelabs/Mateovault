"use client";

import { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Wind, Droplets, Sunrise, Sunset, RefreshCcw, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { WeatherIcon } from './WeatherIcon';
import { BannerAd, InterstitialAd } from './AdPlaceholder';
import { fetchWeather, searchCities, WeatherData, getWeatherCodeLabel } from '@/lib/weather-api';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { getWeatherSummary } from '@/ai/flows/weather-summary-flow';

export default function WeatherDashboard() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isCelsius, setIsCelsius] = useState(true);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const { toast } = useToast();

  const handleFetch = useCallback(async (lat: number, lon: number, name: string) => {
    setLoading(true);
    setAiInsight(null);
    try {
      const weather = await fetchWeather(lat, lon, name);
      setData(weather);
      localStorage.setItem('lastWeather', JSON.stringify({ lat, lon, name }));
      
      // Fetch AI Insight
      setInsightLoading(true);
      const summary = await getWeatherSummary({
        temp: weather.current.temp,
        condition: getWeatherCodeLabel(weather.current.weatherCode),
        location: name,
        humidity: weather.current.humidity,
        windSpeed: weather.current.windSpeed
      });
      setAiInsight(summary);
      
      if (Math.random() > 0.98) setShowInterstitial(true);
    } catch (err) {
      toast({ title: "Sync Error", description: "Meteovault could not reach the atmosphere sensors.", variant: "destructive" });
    } finally {
      setLoading(false);
      setInsightLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const saved = localStorage.getItem('lastWeather');
    if (saved) {
      const { lat, lon, name } = JSON.parse(saved);
      handleFetch(lat, lon, name);
    } else {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => handleFetch(pos.coords.latitude, pos.coords.longitude, "Local Forecast"),
          () => handleFetch(40.7128, -74.0060, "New York")
        );
      } else {
        handleFetch(40.7128, -74.0060, "New York");
      }
    }
  }, [handleFetch]);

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
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <RefreshCcw className="text-primary-foreground w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold font-headline text-primary tracking-tight">Meteovault</h1>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Detecting patterns... (search city)" 
              className="pl-9 rounded-full bg-white dark:bg-card border-none shadow-sm focus-visible:ring-accent"
              value={searchQuery}
              onChange={handleSearchInput}
            />
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-white dark:bg-card rounded-xl shadow-xl overflow-hidden border border-border">
                {suggestions.map((s: any) => (
                  <button
                    key={s.id}
                    className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors text-sm border-b last:border-0"
                    onClick={() => {
                      handleFetch(s.latitude, s.longitude, `${s.name}, ${s.country_code}`);
                      setSuggestions([]);
                      setSearchQuery('');
                    }}
                  >
                    <span className="font-bold">{s.name}</span>, {s.admin1}, {s.country}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button 
            variant="secondary" 
            size="sm" 
            className="rounded-full shadow-sm font-bold min-w-[3rem]"
            onClick={() => setIsCelsius(!isCelsius)}
          >
            {isCelsius ? '°C' : '°F'}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full"
            onClick={() => {
              const saved = localStorage.getItem('lastWeather');
              if (saved) {
                const { lat, lon, name } = JSON.parse(saved);
                handleFetch(lat, lon, name);
              }
            }}
          >
            <RefreshCcw className={cn("w-4 h-4", loading && "animate-spin")} />
          </Button>
        </div>
      </header>

      <main className="space-y-6">
        {loading && !data ? (
          <div className="space-y-6 animate-pulse">
            <Skeleton className="h-[450px] w-full rounded-3xl" />
            <div className="flex gap-4 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-24 flex-shrink-0 rounded-xl" />
              ))}
            </div>
          </div>
        ) : data && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* AI Insight Banner */}
            { (aiInsight || insightLoading) && (
              <Card className="bg-primary/5 border-primary/20 border-dashed mb-6 overflow-hidden">
                <CardContent className="p-4 flex items-start gap-3">
                  <div className="bg-primary/20 p-2 rounded-lg mt-1">
                    <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] uppercase tracking-widest text-primary font-bold mb-1">Intelligence Insight</p>
                    {insightLoading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ) : (
                      <p className="text-sm font-medium leading-relaxed">{aiInsight}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Main Weather Card */}
            <Card className="overflow-hidden border-none shadow-2xl relative bg-card/80 backdrop-blur-sm">
              <div className={cn(
                "absolute inset-0 opacity-20 pointer-events-none transition-all duration-1000",
                data.current.weatherCode === 0 ? "weather-gradient-clear" : 
                data.current.weatherCode >= 61 ? "weather-gradient-rain" : "weather-gradient-cloudy"
              )} />
              <CardContent className="p-8 md:p-12 flex flex-col items-center text-center relative z-10">
                <div className="flex items-center gap-2 text-muted-foreground mb-4 bg-muted/30 px-3 py-1 rounded-full backdrop-blur-md">
                  <MapPin className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-widest">{data.locationName}</span>
                </div>
                
                <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                  <div className="p-8 bg-white/50 dark:bg-black/20 rounded-full shadow-inner">
                    <WeatherIcon code={data.current.weatherCode} className="w-24 h-24 text-primary drop-shadow-lg" />
                  </div>
                  <div>
                    <h2 className="text-8xl font-bold font-headline mb-2 leading-none tracking-tighter">
                      {convertTemp(data.current.temp)}
                    </h2>
                    <p className="text-2xl text-muted-foreground capitalize font-medium">
                      {getWeatherCodeLabel(data.current.weatherCode)}
                    </p>
                    <div className="flex gap-4 justify-center mt-3">
                      <span className="text-sm text-muted-foreground">Feels: <span className="text-foreground font-bold">{convertTemp(data.current.feelsLike)}</span></span>
                      <span className="text-sm text-muted-foreground">|</span>
                      <span className="text-sm text-muted-foreground">Wind: <span className="text-foreground font-bold">{data.current.windSpeed} km/h</span></span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full pt-8 border-t border-muted/30">
                  <div className="flex flex-col items-center gap-1 group">
                    <Droplets className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">Humidity</span>
                    <span className="font-bold text-lg">{data.current.humidity}%</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 group">
                    <Wind className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">Velocity</span>
                    <span className="font-bold text-lg">{data.current.windSpeed} km/h</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 group">
                    <Sunrise className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">Sunrise</span>
                    <span className="font-bold text-lg">{new Date(data.current.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 group">
                    <Sunset className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest font-bold">Sunset</span>
                    <span className="font-bold text-lg">{new Date(data.current.sunset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Hourly Forecast */}
            <section className="mt-12">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold font-headline flex items-center gap-2">
                  <RefreshCcw className="w-5 h-5 text-primary" />
                  Hourly Projection
                </h3>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-3 py-1 bg-muted/50 rounded-full">Next 24H</span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
                {data.hourly.time.map((time, idx) => (
                  <Card key={time} className="min-w-[110px] flex-shrink-0 snap-center border-none shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                    <CardContent className="p-5 flex flex-col items-center gap-3">
                      <span className="text-xs font-bold text-muted-foreground uppercase">
                        {new Date(time).toLocaleTimeString([], { hour: 'numeric', hour12: true })}
                      </span>
                      <WeatherIcon code={data.hourly.weatherCode[idx]} className="w-10 h-10 text-primary" />
                      <span className="font-bold text-xl">{convertTemp(data.hourly.temp[idx])}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* 7-Day Forecast */}
            <section className="mt-12">
              <h3 className="text-xl font-bold font-headline mb-6 flex items-center gap-2">
                <RefreshCcw className="w-5 h-5 text-primary" />
                Extended Outlook
              </h3>
              <div className="grid gap-4">
                {data.daily.time.map((day, idx) => (
                  <Card key={day} className="border-none shadow-sm hover:bg-muted/5 transition-all duration-300 group">
                    <CardContent className="p-5 flex items-center justify-between">
                      <div className="flex items-center gap-6 w-1/3">
                        <span className="font-bold w-16 text-sm uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                          {idx === 0 ? 'Today' : new Date(day).toLocaleDateString([], { weekday: 'short' })}
                        </span>
                        <div className="p-2 bg-muted/30 rounded-lg">
                          <WeatherIcon code={data.daily.weatherCode[idx]} className="text-primary w-6 h-6" />
                        </div>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex-1 text-center hidden md:block opacity-60">
                        {getWeatherCodeLabel(data.daily.weatherCode[idx])}
                      </span>
                      <div className="flex items-center gap-6 justify-end w-1/3">
                        <span className="font-bold text-lg">{convertTemp(data.daily.tempMax[idx])}</span>
                        <span className="text-muted-foreground font-medium">{convertTemp(data.daily.tempMin[idx])}</span>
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

      <footer className="pt-16 pb-8 text-center text-muted-foreground">
        <div className="w-12 h-1 bg-primary/20 mx-auto mb-6 rounded-full" />
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">Meteovault Secure Intelligence Node</p>
      </footer>
    </div>
  );
}
