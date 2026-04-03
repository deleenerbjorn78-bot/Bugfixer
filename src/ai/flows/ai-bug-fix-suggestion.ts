'use server';
/**
 * @fileOverview An AI agent that analyzes bug descriptions and suggests potential code fixes or debugging steps.
 *
 * - aiBugFixSuggestion - A function that handles the bug fix suggestion process.
 * - AIBugFixSuggestionInput - The input type for the aiBugFixSuggestion function.
 * - AIBugFixSuggestionOutput - The return type for the aiBugFixSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIBugFixSuggestionInputSchema = z.object({
  bugDescription: z
    .string()
    .describe('A detailed description of the bug, including observed behavior and context.'),
  bugCategory: z
    .string()
    .optional()
    .describe('An optional category for the bug (e.g., "naming conflict", "type mismatch").'),
});
export type AIBugFixSuggestionInput = z.infer<typeof AIBugFixSuggestionInputSchema>;

const AIBugFixSuggestionOutputSchema = z.object({
  suggestedFixes: z.array(z.object({
    title: z.string().describe('A short, descriptive title for the suggestion.'),
    description: z.string().describe('A detailed explanation of the fix or debugging step.'),
    codeSnippet: z.string().optional().describe('An optional code snippet demonstrating the fix or a debugging command.'),
  })).describe('An array of potential code fixes or debugging steps.'),
  reasoning: z.string().describe('An explanation of why these suggestions are relevant to the described bug.'),
});
export type AIBugFixSuggestionOutput = z.infer<typeof AIBugFixSuggestionOutputSchema>;

export async function aiBugFixSuggestion(
  input: AIBugFixSuggestionInput
): Promise<AIBugFixSuggestionOutput> {
  return aiBugFixSuggestionFlow(input);
}

const aiBugFixSuggestionPrompt = ai.definePrompt({
  name: 'aiBugFixSuggestionPrompt',
  input: {schema: AIBugFixSuggestionInputSchema},
  output: {schema: AIBugFixSuggestionOutputSchema},
  prompt: `You are an expert software developer and debugger. Your task is to analyze a bug report and suggest potential code fixes or debugging steps to resolve the issue.

Bug Description: {{{bugDescription}}}
{{#if bugCategory}}
Bug Category: {{{bugCategory}}}
{{/if}}

Based on the description, provide highly detailed and actionable advice.
For each suggestion:
1. Provide a clear title.
2. Provide a detailed description of what to do.
3. If applicable, provide a specific code snippet or a terminal command that helps in fixing or debugging the issue.

Instead of generic advice like 'check API endpoint', suggest specific code to add logging, error handling, or specific validation logic.
Provide at least 2-3 distinct suggestions if possible.`,
});

const aiBugFixSuggestionFlow = ai.defineFlow(
  {
    name: 'aiBugFixSuggestionFlow',
    inputSchema: AIBugFixSuggestionInputSchema,
    outputSchema: AIBugFixSuggestionOutputSchema,
  },
  async input => {
    const {output} = await aiBugFixSuggestionPrompt(input);
    return output!;
  }
);
