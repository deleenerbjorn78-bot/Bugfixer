'use server';
/**
 * @fileOverview An AI agent that identifies similar bug reports.
 *
 * - identifySimilarBugs - A function that handles the process of identifying similar bugs.
 * - AISimilarBugIdentificationInput - The input type for the identifySimilarBugs function.
 * - AISimilarBugIdentificationOutput - The return type for the identifySimilarBugs function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema: Defines the structure of the data expected when requesting similar bug identification.
const AISimilarBugIdentificationInputSchema = z.object({
  bugDescription: z
    .string()
    .describe('The detailed description of the current bug for which similar reports are sought.'),
  bugCategory: z
    .string()
    .optional()
    .describe('The category of the current bug (e.g., "naming conflict", "type mismatch").'),
});
export type AISimilarBugIdentificationInput = z.infer<
  typeof AISimilarBugIdentificationInputSchema
>;

// Schema for a single similar bug report in the output.
const SimilarBugSchema = z.object({
  id: z.string().describe('The unique identifier of the similar bug report.'),
  description: z.string().describe('A brief summary or the full description of the similar bug.'),
  category: z.string().optional().describe('The category of the similar bug.'),
  similarityScore: z
    .number()
    .describe('A score from 0 to 1 indicating how similar this bug is to the input bug.'),
  reason: z
    .string()
    .describe('A short explanation of why this bug is considered similar.'),
});

// Output Schema: Defines the structure of the data returned after identifying similar bug reports.
const AISimilarBugIdentificationOutputSchema = z.object({
  similarBugs: z
    .array(SimilarBugSchema)
    .describe('A list of previously reported bugs that are similar to the current bug.'),
});
export type AISimilarBugIdentificationOutput = z.infer<
  typeof AISimilarBugIdentificationOutputSchema
>;

/**
 * Mocks fetching a list of historical bug reports from a database.
 * In a real application, this tool would interact with a backend service or database.
 */
const getHistoricalBugReports = ai.defineTool(
  {
    name: 'getHistoricalBugReports',
    description: 'Retrieves a list of historical bug reports from the database.',
    inputSchema: z.object({}), // No specific input needed for this mock
    outputSchema: z.array(
      z.object({
        id: z.string(),
        description: z.string(),
        category: z.string(),
      })
    ),
  },
  async () => {
    // Mock data for historical bug reports
    return [
      {
        id: 'bug-001',
        description:
          'Naming conflict: `generateContent` function overrides `api.generateContent` method. Backend calls are never reached.',
        category: 'naming conflict',
      },
      {
        id: 'bug-002',
        description:
          'Type mismatch: `campaign_id` is a string from <select> but backend expects an integer. Backend validation fails for "1".',
        category: 'type mismatch',
      },
      {
        id: 'bug-003',
        description:
          'Frontend component `ProductCard` has a prop `productId` which expects a number but receives a string. Causes display issues.',
        category: 'type mismatch',
      },
      {
        id: 'bug-004',
        description:
          'Function `calculateTotal` is defined globally and also as a method in `OrderService`. Global one is called always.',
        category: 'naming conflict',
      },
      {
        id: 'bug-005',
        description:
          'API endpoint `/users` returns user IDs as strings, but the client side code expects numbers. Leads to parsing errors.',
        category: 'type mismatch',
      },
      {
        id: 'bug-006',
        description:
          'Database query fails due to incorrect column name `user_name` instead of `username`.',
        category: 'database error',
      },
      {
        id: 'bug-007',
        description: 'CSS class `text-primary` is overriding `text-secondary` due to incorrect specificity, causing wrong color on buttons.',
        category: 'styling issue',
      },
      {
        id: 'bug-008',
        description: 'Authentication token expiry handling is incorrect, users are logged out prematurely even with valid tokens.',
        category: 'authentication',
      },
      {
        id: 'bug-009',
        description: 'Global variable `config` is being reassigned by two different modules, leading to inconsistent application behavior.',
        category: 'naming conflict',
      },
      {
        id: 'bug-010',
        description: 'The `date` field in the form is submitted as a string in `MM/DD/YYYY` format, but the backend expects `YYYY-MM-DD`.',
        category: 'type mismatch',
      },
    ];
  }
);

// Prompt definition: Instructs the AI to compare the current bug with historical ones.
const identifySimilarBugsPrompt = ai.definePrompt({
  name: 'identifySimilarBugsPrompt',
  input: {
    schema: z.object({
      currentBugDescription: z.string(),
      bugCategory: z.string().optional(),
      historicalBugs: z.array(
        z.object({
          id: z.string(),
          description: z.string(),
          category: z.string(),
        })
      ),
    }),
  },
  output: { schema: AISimilarBugIdentificationOutputSchema },
  prompt: `You are an AI assistant specialized in identifying similar software bugs.
Your task is to analyze a given bug description and find the most relevant similar bugs from a list of historical bug reports.

Current Bug Description:
{{{currentBugDescription}}}

{{#if bugCategory}}
Current Bug Category:
{{{bugCategory}}}
{{/if}}

Historical Bug Reports:
{{#each historicalBugs}}
Bug ID: {{{id}}}
Category: {{{category}}}
Description: {{{description}}}
---
{{/each}}

Identify and list up to 3 historical bugs that are most similar to the 'Current Bug Description'. For each similar bug, provide its ID, a summary of its description, its category, a similarity score between 0 (not similar) and 1 (very similar), and a brief reason explaining why it is considered similar.

Consider keywords, common programming errors (like naming conflicts, type mismatches), and the overall context of the descriptions to determine similarity. Prioritize bugs in the same category if available.

If no sufficiently similar bugs are found, return an empty array for 'similarBugs'.`,
});

/**
 * Defines a Genkit flow to identify similar bug reports based on a given bug description.
 * It first fetches historical bug data and then uses an LLM to compare and identify similarities.
 */
const aiSimilarBugIdentificationFlow = ai.defineFlow(
  {
    name: 'aiSimilarBugIdentificationFlow',
    inputSchema: AISimilarBugIdentificationInputSchema,
    outputSchema: AISimilarBugIdentificationOutputSchema,
  },
  async (input) => {
    // Step 1: Retrieve historical bug reports using the defined tool.
    const historicalBugs = await getHistoricalBugReports({});

    // Step 2: Use the prompt to identify similar bugs from the historical data.
    const { output } = await identifySimilarBugsPrompt({
      currentBugDescription: input.bugDescription,
      bugCategory: input.bugCategory,
      historicalBugs: historicalBugs,
    });

    return output!;
  }
);

/**
 * A wrapper function to execute the AI bug similarity identification flow.
 * @param input - The input containing the bug description and optional category.
 * @returns A promise that resolves to a list of similar bug reports.
 */
export async function identifySimilarBugs(
  input: AISimilarBugIdentificationInput
): Promise<AISimilarBugIdentificationOutput> {
  return aiSimilarBugIdentificationFlow(input);
}
