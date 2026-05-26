'use server';
/**
 * @fileOverview An AI agent for analyzing betting logs and game outcomes to generate fair-play reports.
 *
 * - adminFairPlayAnalysis - A function that handles the fair-play analysis process.
 * - AdminFairPlayAnalysisInput - The input type for the adminFairPlayAnalysis function.
 * - AdminFairPlayAnalysisOutput - The return type for the adminFairPlayAnalysis function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';

const AdminFairPlayAnalysisInputSchema = z.object({
  bettingLogs:
    z
      .string()
      .describe(
        'A JSON string representing betting logs. Each log entry should include user ID, game ID, bet amount, outcome (win/loss), timestamp, and any relevant game-specific details.'
      ),
  gameOutcomes:
    z
      .string()
      .describe(
        'A JSON string representing game outcomes. Each outcome entry should include game ID, actual result (e.g., winning color, number, crash point), and timestamp.'
      )
});
export type AdminFairPlayAnalysisInput = z.infer<typeof AdminFairPlayAnalysisInputSchema>;

const AdminFairPlayAnalysisOutputSchema = z.object({
  fairPlayReport:
    z
      .string()
      .describe(
        'A comprehensive report detailing the fairness analysis, summarizing findings, statistical patterns, and identifying any potential integrity issues.'
      ),
  trustScore:
    z
      .number()
      .min(0)
      .max(100)
      .describe(
        'A numerical trust score from 0 (very suspicious) to 100 (perfectly fair), indicating the overall integrity of the betting period analyzed.'
      ),
  suspiciousActivities:
    z
      .array(z.string())
      .describe(
        'A list of specific suspicious activities or anomalies detected, such as unusual betting patterns, result discrepancies, or potential bot activity.'
      )
});
export type AdminFairPlayAnalysisOutput = z.infer<typeof AdminFairPlayAnalysisOutputSchema>;

export async function adminFairPlayAnalysis(
  input: AdminFairPlayAnalysisInput
): Promise<AdminFairPlayAnalysisOutput> {
  return adminFairPlayAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adminFairPlayAnalysisPrompt',
  model: gemini15Flash,
  input: { schema: AdminFairPlayAnalysisInputSchema },
  output: { schema: AdminFairPlayAnalysisOutputSchema },
  prompt: `You are an AI Fair-Play Auditor for a betting platform. Your task is to analyze provided betting logs and game outcomes to assess game integrity and identify any suspicious activities or anomalies.

Analyze the following data:

Betting Logs (JSON):
\`\`\`json
{{{bettingLogs}}}
\`\`\`

Game Outcomes (JSON):
\`\`\`json
{{{gameOutcomes}}}
\`\`\`

Based on this data, provide a detailed fair play report, assign a trust score (0-100) reflecting the integrity, and list any specific suspicious activities or anomalies you detect. Consider patterns such as:
- Inconsistent win/loss ratios for specific users or games.
- Discrepancies between recorded bets and actual game outcomes.
- Unusual timing or frequency of bets.
- Suspiciously high win rates for certain users or periods.
- Any other statistical anomalies that might indicate manipulation or unfair play.

Focus on factual observations and statistical indicators.
`
});

const adminFairPlayAnalysisFlow = ai.defineFlow(
  {
    name: 'adminFairPlayAnalysisFlow',
    inputSchema: AdminFairPlayAnalysisInputSchema,
    outputSchema: AdminFairPlayAnalysisOutputSchema
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('AI failed to generate fair play analysis.');
    }
    return output;
  }
);
