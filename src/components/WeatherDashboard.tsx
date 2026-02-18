"use client";

import { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Wind, Droplets, Sunrise, Sunset, RefreshCcw, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { WeatherIcon } from './WeatherIcon';
import { BannerAd, InterstitialAd } from './AdPlaceholder';
import { fetchWeather, searchCities, WeatherData, getWeatherCodeLabel } from '@/lib/weather-api';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function WeatherDashboard() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isCelsius, setIsCelsius] = useState(true);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const { toast } = useToast();

  const handleFetch = useCallback(async (lat: number, lon: number, name: string) => {
    setLoading(true);
    try {
      const weather = await fetchWeather(lat, lon, name);
      setData(weather);
      localStorage.setItem('lastWeather', JSON.stringify({ lat, lon, name }));
      // Occasionally show interstitial on refresh or city change
      if (Math.random() > 0.95) setShowInterstitial(true);
    } catch (err) {
      toast({ title: "Error", description: "Could not fetch weather data.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const saved = localStorage.getItem('lastWeather');
    if (saved) {
      const { lat, lon, name } = JSON.parse(saved);
      handleFetch(lat, lon, name);
    } else {
      // Auto-detect location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => handleFetch(pos.coords.latitude, pos.coords.longitude, "Current Location"),
          () => handleFetch(51.5074, -0.1278, "London")
        );
      } else {
        handleFetch(51.5074, -0.1278, "London");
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
      
      {/* Header & Search - Always Visible */}
      <header className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <h1 className="text-3xl font-bold font-headline text-primary tracking-tight">Meteovault</h1>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search city..." 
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
            size="icon" 
            className="rounded-full shadow-sm"
            onClick={() => setIsCelsius(!isCelsius)}
          >
            <span className="font-bold text-xs">{isCelsius ? '°C' : '°F'}</span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full"
            onClick={() => {
              if (data) {
                const saved = localStorage.getItem('lastWeather');
                if (saved) {
                  const { lat, lon, name } = JSON.parse(saved);
                  handleFetch(lat, lon, name);
                }
              }
            }}
          >
            <RefreshCcw className={cn("w-4 h-4", loading && "animate-spin")} />
          </Button>
        </div>
      </header>

      <main className="space-y-6">
        {loading && !data ? (
          /* Skeleton Loading State for Content */
          <div className="space-y-6 animate-pulse">
            <Skeleton className="h-[400px] w-full rounded-3xl" />
            <div className="flex gap-4 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-24 flex-shrink-0 rounded-xl" />
              ))}
            </div>
            <div className="space-y-3">
              {[...Array(7)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          </div>
        ) : data && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Main Card */}
            <Card className="overflow-hidden border-none shadow-2xl relative">
              <div className={cn(
                "absolute inset-0 opacity-10 pointer-events-none transition-all duration-1000",
                data.current.weatherCode === 0 ? "weather-gradient-clear" : 
                data.current.weatherCode >= 61 ? "weather-gradient-rain" : "weather-gradient-cloudy"
              )} />
              <CardContent className="p-8 md:p-12 flex flex-col items-center text-center relative z-10">
                <div className="flex items-center gap-2 text-muted-foreground mb-4">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm font-medium">{data.locationName}</span>
                </div>
                
                <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                  <div className="p-6 bg-accent/20 rounded-full">
                    <WeatherIcon code={data.current.weatherCode} className="w-24 h-24 text-accent" />
                  </div>
                  <div>
                    <h2 className="text-7xl md:text-8xl font-bold font-headline mb-2 leading-none">
                      {convertTemp(data.current.temp)}
                    </h2>
                    <p className="text-xl md:text-2xl text-muted-foreground capitalize font-medium">
                      {getWeatherCodeLabel(data.current.weatherCode)}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Feels like {convertTemp(data.current.feelsLike)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full pt-8 border-t border-muted/30">
                  <div className="flex flex-col items-center gap-1">
                    <Droplets className="w-5 h-5 text-primary" />
                    <span className="text-xs text-muted-foreground">Humidity</span>
                    <span className="font-bold">{data.current.humidity}%</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Wind className="w-5 h-5 text-primary" />
                    <span className="text-xs text-muted-foreground">Wind</span>
                    <span className="font-bold">{data.current.windSpeed} km/h</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Sunrise className="w-5 h-5 text-accent" />
                    <span className="text-xs text-muted-foreground">Sunrise</span>
                    <span className="font-bold">{new Date(data.current.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Sunset className="w-5 h-5 text-primary" />
                    <span className="text-xs text-muted-foreground">Sunset</span>
                    <span className="font-bold">{new Date(data.current.sunset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Hourly Forecast */}
            <section className="mt-8">
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="font-bold font-headline flex items-center gap-2">
                  <RefreshCcw className="w-4 h-4 text-primary" />
                  Hourly Forecast
                </h3>
                <span className="text-xs text-muted-foreground">Next 24 Hours</span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
                {data.hourly.time.map((time, idx) => (
                  <Card key={time} className="min-w-[100px] flex-shrink-0 snap-center border-none shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex flex-col items-center gap-3">
                      <span className="text-xs font-medium text-muted-foreground">
                        {new Date(time).toLocaleTimeString([], { hour: 'numeric', hour12: true })}
                      </span>
                      <WeatherIcon code={data.hourly.weatherCode[idx]} className="w-8 h-8 text-primary" />
                      <span className="font-bold text-lg">{convertTemp(data.hourly.temp[idx])}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* 7-Day Forecast */}
            <section className="mt-8">
              <h3 className="font-bold font-headline mb-4 px-1 flex items-center gap-2">
                <RefreshCcw className="w-4 h-4 text-primary" />
                7-Day Forecast
              </h3>
              <div className="grid gap-3">
                {data.daily.time.map((day, idx) => (
                  <Card key={day} className="border-none shadow-sm hover:bg-muted/5 transition-colors">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4 w-1/3">
                        <span className="font-medium w-12 text-sm">
                          {idx === 0 ? 'Today' : new Date(day).toLocaleDateString([], { weekday: 'short' })}
                        </span>
                        <WeatherIcon code={data.daily.weatherCode[idx]} className="text-primary w-5 h-5" />
                      </div>
                      <span className="text-xs text-muted-foreground flex-1 text-center hidden md:block">
                        {getWeatherCodeLabel(data.daily.weatherCode[idx])}
                      </span>
                      <div className="flex items-center gap-4 justify-end w-1/3">
                        <span className="font-bold text-sm">{convertTemp(data.daily.tempMax[idx])}</span>
                        <span className="text-muted-foreground text-sm">{convertTemp(data.daily.tempMin[idx])}</span>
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

      <footer className="pt-12 pb-6 text-center text-muted-foreground">
        <p className="text-xs font-medium uppercase tracking-widest opacity-40">Meteovault Intelligence Dashboard</p>
      </footer>
    </div>
  );
}
