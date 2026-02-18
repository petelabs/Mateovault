'use server';
/**
 * @fileOverview AI flow to generate meteorological insights for the Meteovault dashboard.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WeatherSummaryInputSchema = z.object({
  temp: z.number(),
  condition: z.string(),
  location: z.string(),
  humidity: z.number(),
  windSpeed: z.number(),
  uvIndex: z.number().optional(),
  visibility: z.number().optional(),
});

export type WeatherSummaryInput = z.infer<typeof WeatherSummaryInputSchema>;

const prompt = ai.definePrompt({
  name: 'weatherSummaryPrompt',
  input: { schema: WeatherSummaryInputSchema },
  prompt: `You are an expert meteorologist for Meteovault, a high-tech atmospheric intelligence agency.
  
  Provide a professional, authoritative, and concise 2-sentence "Intelligence Insight" for the user in {{{location}}}.
  
  Current Parameters:
  - Temperature: {{{temp}}}°C
  - Condition: {{{condition}}}
  - Humidity: {{{humidity}}}%
  - Wind Speed: {{{windSpeed}}} km/h
  {{#if uvIndex}}- UV Index: {{{uvIndex}}}{{/if}}
  {{#if visibility}}- Visibility: {{{visibility}}} km{{/if}}
  
  Instructions:
  1. Use terminology like "atmospheric pressure," "visibility thresholds," or "thermal comfort."
  2. Provide one actionable advice based on the high-tech persona (e.g., "Recommend high-UV protection" or "Atmospheric stability suggests optimal travel conditions").
  3. Stay strictly within 2 sentences.`,
});

export async function getWeatherSummary(input: WeatherSummaryInput): Promise<string> {
  try {
    const { text } = await prompt(input);
    return text || "Atmospheric patterns are stable. Monitor the vault for real-time updates.";
  } catch (error) {
    console.error("AI Insight Error:", error);
    return "Intelligence feed temporarily offline. Sensor data remains accurate.";
  }
}
