
"use client";

import { Card } from "@/components/ui/card";

export const BannerAd = () => (
  <Card className="w-full h-24 flex items-center justify-center bg-muted/30 border-dashed border-2 mt-6 mb-2 text-muted-foreground text-xs uppercase tracking-widest overflow-hidden">
    <div className="text-center">
      <p>Advertisement</p>
      <p className="font-bold text-lg opacity-20">Your Ad Here</p>
    </div>
  </Card>
);

export const InterstitialAd = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-4">
    <Card className="max-w-md w-full p-8 flex flex-col items-center text-center gap-4 animate-in zoom-in-95 duration-300">
      <span className="text-[10px] uppercase text-muted-foreground">Premium Sponsor</span>
      <h3 className="text-2xl font-bold font-headline">WeatherWise Pro</h3>
      <p className="text-muted-foreground">Get ad-free weather updates and severe weather alerts.</p>
      <div className="w-full aspect-video bg-muted rounded-md flex items-center justify-center">
        <p className="text-sm font-bold opacity-30">Ad Content Preview</p>
      </div>
      <button 
        onClick={onClose}
        className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors"
      >
        Close & Continue
      </button>
    </Card>
  </div>
);
