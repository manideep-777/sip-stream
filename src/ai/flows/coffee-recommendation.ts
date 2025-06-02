// src/ai/flows/coffee-recommendation.ts
'use server';

/**
 * @fileOverview A personalized coffee recommendation AI agent.
 *
 * - recommendCoffee - A function that handles the coffee recommendation process.
 * - CoffeeRecommendationInput - The input type for the recommendCoffee function.
 * - CoffeeRecommendationOutput - The return type for the recommendCoffee function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CoffeeRecommendationInputSchema = z.object({
  tastePreferences: z
    .string()
    .describe(
      'A description of the user coffee taste preferences, including preferred flavor profiles (e.g., nutty, fruity, chocolatey), roast levels (light, medium, dark), and brewing methods (e.g., espresso, drip, French press).'
    ),
});

export type CoffeeRecommendationInput = z.infer<typeof CoffeeRecommendationInputSchema>;

const CoffeeRecommendationOutputSchema = z.object({
  recommendedCoffee: z
    .string()
    .describe('The name of the recommended coffee and a brief description.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the coffee recommendation based on the provided taste preferences.'),
});

export type CoffeeRecommendationOutput = z.infer<typeof CoffeeRecommendationOutputSchema>;

export async function recommendCoffee(input: CoffeeRecommendationInput): Promise<CoffeeRecommendationOutput> {
  return coffeeRecommendationFlow(input);
}

const coffeeRecommendationPrompt = ai.definePrompt({
  name: 'coffeeRecommendationPrompt',
  model: 'googleai/gemini-2.0-flash', // Explicitly set the model for this prompt
  input: {schema: CoffeeRecommendationInputSchema},
  output: {schema: CoffeeRecommendationOutputSchema},
  prompt: `You are a coffee expert recommending coffees based on user taste preferences.

  Based on the following taste preferences:
  {{tastePreferences}}

  Recommend a specific coffee, and explain the reasoning for your recommendation.
  Be conversational and friendly.
  The 'recommendedCoffee' field should contain the name of the coffee and a brief description.
  The 'reasoning' field should contain the explanation for the recommendation.
  `,
});

const coffeeRecommendationFlow = ai.defineFlow(
  {
    name: 'coffeeRecommendationFlow',
    inputSchema: CoffeeRecommendationInputSchema,
    outputSchema: CoffeeRecommendationOutputSchema,
  },
  async input => {
    const {output} = await coffeeRecommendationPrompt(input);
    return output!;
  }
);
