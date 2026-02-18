import WeatherDashboard from '@/components/WeatherDashboard';

export default function Home() {
  return (
    <div className="h-screen w-screen bg-background selection:bg-accent/30 overflow-hidden relative">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(41,171,226,0.05),transparent_50%)] pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,193,7,0.03),transparent_40%)] pointer-events-none" />
      
      {/* Subtle Scan Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
      
      <WeatherDashboard />
    </div>
  );
}