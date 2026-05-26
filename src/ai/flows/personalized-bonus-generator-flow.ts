'use server';
/**
 * @fileOverview A Genkit flow for generating personalized bonus offers based on user activity and preferences.
 *
 * - generatePersonalizedBonus - A function that handles the personalized bonus generation process.
 * - PersonalizedBonusGeneratorInput - The input type for the generatePersonalizedBonus function.
 * - PersonalizedBonusGeneratorOutput - The return type for the generatePersonalizedBonus function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const PersonalizedBonusGeneratorInputSchema = z.object({
  userId: z.string().describe('The ID of the user for whom the bonus is generated.'),
  gamingPreferences: z
    .string()
    .describe('A summary of the user\'s gaming preferences (e.g., "likes slot games, high stakes, strategy games").'),
  recentActivitySummary: z
    .string()
    .describe('A summary of the user\'s recent gaming activity (e.g., "played Aviator for 3 hours, made 2 deposits, won big on Wingo last week").'),
  currentVipLevel: z
    .string()
    .describe('The current VIP level of the user (e.g., "Bronze", "Silver", "Gold", "Platinum").'),
  daysSinceLastBonus: z
    .number()
    .describe('The number of days since the user last received a bonus offer.'),
});
export type PersonalizedBonusGeneratorInput = z.infer<typeof PersonalizedBonusGeneratorInputSchema>;

// Output Schema
const PersonalizedBonusGeneratorOutputSchema = z.object({
  bonusTitle: z
    .string()
    .describe('A catchy and personalized title for the bonus offer.'),
  bonusDescription: z
    .string()
    .describe('A detailed description of the bonus, explaining its benefits and how to use it.'),
  bonusCode: z
    .string()
    .describe('A unique code that the user can use to claim the bonus.'),
  eligibleGames: z
    .array(z.string())
    .describe('A list of game names (e.g., "Aviator", "Wingo") for which this bonus is applicable.'),
  bonusAmountDescription: z
    .string()
    .describe('A concise description of the bonus amount or percentage (e.g., "150% deposit match up to $500").'),
  validUntil: z
    .string()
    .datetime()
    .describe('The ISO 8601 formatted datetime string when the bonus offer expires.'),
  callToAction: z
    .string()
    .describe('A short, encouraging call to action for the user to claim the bonus.'),
});
export type PersonalizedBonusGeneratorOutput = z.infer<typeof PersonalizedBonusGeneratorOutputSchema>;

export async function generatePersonalizedBonus(
  input: PersonalizedBonusGeneratorInput
): Promise<PersonalizedBonusGeneratorOutput> {
  return personalizedBonusGeneratorFlow(input);
}

const personalizedBonusPrompt = ai.definePrompt({
  name: 'personalizedBonusGeneratorPrompt',
  input: {schema: PersonalizedBonusGeneratorInputSchema},
  output: {schema: PersonalizedBonusGeneratorOutputSchema},
  prompt: `You are an expert marketing agent for a premium online casino, RONGPI BETTING. Your goal is to create highly personalized and enticing bonus offers for players based on their gaming preferences and activity.\n\nConsider the following user data to craft an irresistible offer:\n\nUser ID: {{{userId}}}\nGaming Preferences: {{{gamingPreferences}}}\nRecent Activity Summary: {{{recentActivitySummary}}}\nCurrent VIP Level: {{{currentVipLevel}}}\nDays Since Last Bonus: {{{daysSinceLastBonus}}}\n\nBased on this information, generate a personalized bonus offer. The bonus should feel exclusive and be relevant to their play style and recent actions. Make sure the 'validUntil' date is in the near future (e.g., 7 days from now) to encourage quick action.\n\nExample of a good bonus:\nTitle: "Your Exclusive High-Roller Aviator Flight Boost!"\nDescription: "As a valued Platinum member who loves high-stakes action, we're offering you a 200% deposit match bonus up to $1000! Use it to conquer new heights in Aviator or try your luck on our exclusive VIP Wingo tables. This bonus is our way of saying thank you for your loyalty."\nCode: "VIPFLIGHT200"\nEligible Games: ["Aviator", "Wingo (VIP Tables)"]\nBonus Amount Description: "200% deposit match up to $1000"\nValid Until: "2024-07-25T23:59:59Z"\nCall To Action: "Claim your VIP bonus now and elevate your gaming experience!"\n\nEnsure the output is a valid JSON object matching the output schema.\n`,
});

const personalizedBonusGeneratorFlow = ai.defineFlow(
  {
    name: 'personalizedBonusGeneratorFlow',
    inputSchema: PersonalizedBonusGeneratorInputSchema,
    outputSchema: PersonalizedBonusGeneratorOutputSchema,
  },
  async input => {
    const {output} = await personalizedBonusPrompt(input);
    return output!;
  }
);
