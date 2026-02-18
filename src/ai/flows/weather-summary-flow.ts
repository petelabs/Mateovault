'use server';
/**
 * @fileOverview AI flow to generate meteorological insights for the weather dashboard.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WeatherSummaryInputSchema = z.object({
  temp: z.number(),
  condition: z.string(),
  location: z.string(),
  humidity: z.number(),
  windSpeed: z.number(),
});

export type WeatherSummaryInput = z.infer<typeof WeatherSummaryInputSchema>;

const prompt = ai.definePrompt({
  name: 'weatherSummaryPrompt',
  input: { schema: WeatherSummaryInputSchema },
  prompt: `You are an expert meteorologist for Meteovault. 
  Provide a concise, professional 2-sentence "Intelligence Insight" for the user in {{{location}}}.
  Current Stats: {{{temp}}}°C, {{{condition}}}, {{{humidity}}}% humidity, {{{windSpeed}}} km/h wind.
  Focus on how it "feels" and one practical advice (e.g., clothing or travel).`,
});

export async function getWeatherSummary(input: WeatherSummaryInput): Promise<string> {
  const { text } = await prompt(input);
  return text || "Weather patterns are stable. Stay updated with Meteovault.";
}
