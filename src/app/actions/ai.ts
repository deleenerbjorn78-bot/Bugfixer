'use server';

import { aiBugFixSuggestion, AIBugFixSuggestionInput, AIBugFixSuggestionOutput } from '@/ai/flows/ai-bug-fix-suggestion';
import { identifySimilarBugs, AISimilarBugIdentificationInput, AISimilarBugIdentificationOutput } from '@/ai/flows/ai-similar-bug-identification-flow';

export async function getFixSuggestion(input: AIBugFixSuggestionInput): Promise<AIBugFixSuggestionOutput> {
    try {
        return await aiBugFixSuggestion(input);
    } catch (error) {
        console.error("AI fix suggestion failed:", error);
        throw new Error("Failed to get AI fix suggestion.");
    }
}

export async function getSimilarBugs(input: AISimilarBugIdentificationInput): Promise<AISimilarBugIdentificationOutput> {
    try {
        return await identifySimilarBugs(input);
    } catch (error) {
        console.error("AI similar bug identification failed:", error);
        throw new Error("Failed to find similar bugs.");
    }
}
