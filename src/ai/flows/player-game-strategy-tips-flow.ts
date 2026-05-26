'use server';
/**
 * @fileOverview This flow provides AI-generated, concise tips or common strategies for a given game.
 *
 * - playerGameStrategyTips - A function that generates game strategy tips.
 * - PlayerGameStrategyTipsInput - The input type for the playerGameStrategyTips function.
 * - PlayerGameStrategyTipsOutput - The return type for the playerGameStrategyTips function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';

const PlayerGameStrategyTipsInputSchema = z.object({
  gameName: z.string().describe('The name of the game for which to generate tips.'),
});
export type PlayerGameStrategyTipsInput = z.infer<typeof PlayerGameStrategyTipsInputSchema>;

const PlayerGameStrategyTipsOutputSchema = z.object({
  tips: z
    .array(z.string())
    .describe('A list of concise, actionable tips or strategies for the game.'),
});
export type PlayerGameStrategyTipsOutput = z.infer<typeof PlayerGameStrategyTipsOutputSchema>;

export async function playerGameStrategyTips(
  input: PlayerGameStrategyTipsInput
): Promise<PlayerGameStrategyTipsOutput> {
  return playerGameStrategyTipsFlow(input);
}

const playerGameStrategyTipsPrompt = ai.definePrompt({
  name: 'playerGameStrategyTipsPrompt',
  model: gemini15Flash,
  input: { schema: PlayerGameStrategyTipsInputSchema },
  output: { schema: PlayerGameStrategyTipsOutputSchema },
  prompt: `You are a helpful game strategy assistant. Provide concise and actionable tips or common strategies for the game: {{{gameName}}}.

Focus on core gameplay mechanics and simple strategies that a new player could easily understand and implement to improve quickly.

Return the tips as a JSON array of strings.`,
});

const playerGameStrategyTipsFlow = ai.defineFlow(
  {
    name: 'playerGameStrategyTipsFlow',
    inputSchema: PlayerGameStrategyTipsInputSchema,
    outputSchema: PlayerGameStrategyTipsOutputSchema,
  },
  async (input) => {
    const { output } = await playerGameStrategyTipsPrompt(input);
    if (!output) {
      throw new Error('AI failed to generate strategy tips.');
    }
    return output;
  }
);
