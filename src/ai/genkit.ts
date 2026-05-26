
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY || 'AIzaSyBvlQv5zIjwMHst_Z4bSZ25t7bOXm66e1o'
    }),
  ],
  model: 'googleai/gemini-1.5-flash',
});
