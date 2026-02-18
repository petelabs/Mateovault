"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Settings, Shield, FileText, Megaphone, Lock } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function SettingsDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
          <Settings className="w-5 h-5 text-primary" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col rounded-[2rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline flex items-center gap-2">
            <Lock className="w-5 h-5 text-primary" />
            System Configuration
          </DialogTitle>
          <DialogDescription className="text-xs uppercase tracking-widest font-bold opacity-70">
            Node Identity & Legal Protocols
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="ads" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="ads" className="rounded-lg gap-2">
              <Megaphone className="w-4 h-4" /> Ads
            </TabsTrigger>
            <TabsTrigger value="privacy" className="rounded-lg gap-2">
              <Shield className="w-4 h-4" /> Privacy
            </TabsTrigger>
            <TabsTrigger value="terms" className="rounded-lg gap-2">
              <FileText className="w-4 h-4" /> Terms
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="flex-1 mt-4 pr-4">
            <TabsContent value="ads" className="space-y-6 mt-0">
              <div className="space-y-4">
                <h4 className="font-bold text-sm uppercase tracking-wider text-primary">Advertising Intelligence</h4>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-border/50">
                  <div className="space-y-0.5">
                    <Label className="text-base font-bold">Personalized Targeting</Label>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Allow Meteovault to use atmospheric query patterns to serve relevant intelligence nodes.
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-border/50">
                  <div className="space-y-0.5">
                    <Label className="text-base font-bold">Strict Frequency Caps</Label>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Limit the number of interstitial transmissions per session.
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="privacy" className="mt-0">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <h4 className="font-bold text-sm uppercase tracking-wider text-primary mb-4">Privacy Protocol</h4>
                <div className="space-y-4 text-xs leading-relaxed text-muted-foreground">
                  <p><strong>1. Data Collection:</strong> Meteovault collects precise geolocation data solely to provide hyper-local atmospheric intelligence. This data is processed locally and never stored on persistent centralized servers unless encrypted via vault protocols.</p>
                  <p><strong>2. Telemetry:</strong> Anonymized sensor telemetry is used to improve the accuracy of our global weather models. We do not correlate this telemetry with your personal node identity.</p>
                  <p><strong>3. Encryption:</strong> All transmissions between your device and the Open-Meteo network are secured via SSL/TLS encryption protocols.</p>
                  <p><strong>4. Third Parties:</strong> We partner with trusted advertising networks. These partners may collect cookies to serve targeted insights. You can disable this in the "Ads" configuration tab.</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="terms" className="mt-0">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <h4 className="font-bold text-sm uppercase tracking-wider text-primary mb-4">Terms of Engagement</h4>
                <div className="space-y-4 text-xs leading-relaxed text-muted-foreground">
                  <p><strong>1. Acceptance:</strong> By accessing the Meteovault interface, you agree to comply with these atmospheric protocols.</p>
                  <p><strong>2. Information Accuracy:</strong> While we strive for 99.9% atmospheric accuracy, Meteovault is not responsible for localized meteorological anomalies or sensor outages.</p>
                  <p><strong>3. Use Restrictions:</strong> This node is for personal intelligence only. Automated scraping of the Meteovault data feed is strictly prohibited and monitored by our security firewall.</p>
                  <p><strong>4. Disclaimer:</strong> All atmospheric insights are provided "as-is". Always verify with official governmental aviation or marine alerts during severe weather events.</p>
                </div>
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <div className="pt-4 border-t border-border/50 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground opacity-50">
            Meteovault Intelligence Version 2.5.0-Preview
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}