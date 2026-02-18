
import WeatherDashboard from '@/components/WeatherDashboard';

export default function Home() {
  return (
    <div className="min-h-screen bg-background selection:bg-accent/30">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(41,171,226,0.05),transparent_50%)] pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,193,7,0.03),transparent_40%)] pointer-events-none" />
      <WeatherDashboard />
    </div>
  );
}
