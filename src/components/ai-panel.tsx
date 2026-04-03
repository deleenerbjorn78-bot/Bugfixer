'use client';

import { useState } from 'react';
import { Wand2, Lightbulb, History, Sparkles, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getFixSuggestion, getSimilarBugs } from '@/app/actions/ai';
import { AIBugFixSuggestionOutput } from '@/ai/flows/ai-bug-fix-suggestion';
import { AISimilarBugIdentificationOutput } from '@/ai/flows/ai-similar-bug-identification-flow';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface AiPanelProps {
  bugDescription: string;
  bugCategory: string;
}

type AIFixOutput = Awaited<ReturnType<typeof getFixSuggestion>>;
type AISimilarOutput = Awaited<ReturnType<typeof getSimilarBugs>>;

export function AiPanel({ bugDescription, bugCategory }: AiPanelProps) {
  const [fixSuggestion, setFixSuggestion] = useState<AIFixOutput | null>(null);
  const [similarBugs, setSimilarBugs] = useState<AISimilarOutput | null>(null);
  const [isFixLoading, setIsFixLoading] = useState(false);
  const [isSimilarLoading, setIsSimilarLoading] = useState(false);
  const { toast } = useToast();

  const handleSuggestFix = async () => {
    setIsFixLoading(true);
    try {
      const result = await getFixSuggestion({ bugDescription, bugCategory });
      setFixSuggestion(result);
    } catch (error) {
      console.error('AI fix suggestion failed:', error);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: 'Could not generate fix suggestion.',
      });
    } finally {
      setIsFixLoading(false);
    }
  };

  const handleFindSimilar = async () => {
    setIsSimilarLoading(true);
    try {
      const result = await getSimilarBugs({ bugDescription, bugCategory });
      setSimilarBugs(result);
    } catch (error) {
      console.error('AI similar bug identification failed:', error);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: 'Could not find similar bugs.',
      });
    } finally {
      setIsSimilarLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-primary" />
            <CardTitle>AI Assistant</CardTitle>
        </div>
        <CardDescription>
          Get help with fixing this bug faster.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <Button onClick={handleSuggestFix} disabled={isFixLoading || isSimilarLoading} className="w-full">
                <Lightbulb className="mr-2 h-4 w-4" />
                {isFixLoading ? 'Analyzing...' : 'Suggest Fix'}
            </Button>
            {isFixLoading && (
                <div className="space-y-2 pt-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                </div>
            )}
            {fixSuggestion && (
                <div className="mt-4 space-y-4">
                    <div className="rounded-lg bg-muted/50 p-3 border border-primary/10">
                        <p className="text-xs font-medium text-primary mb-1 flex items-center gap-1">
                            <Sparkles className="h-3 w-3" />
                            AI Reasoning
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            {fixSuggestion.reasoning}
                        </p>
                    </div>
                    
                    <Accordion type="single" collapsible className="w-full">
                        {fixSuggestion.suggestedFixes.map((fix, index) => (
                            <AccordionItem key={index} value={`item-${index}`} className="border-b-0 mb-2 rounded-lg border bg-card px-4">
                                <AccordionTrigger className="hover:no-underline py-3">
                                    <div className="flex items-center gap-3 text-left">
                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                                            {index + 1}
                                        </span>
                                        <span className="text-sm font-semibold leading-tight">{fix.title}</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="pb-4">
                                    <div className="space-y-3 pl-9">
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                            {fix.description}
                                        </p>
                                        {fix.codeSnippet && (
                                            <div className="relative group">
                                                <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => navigator.clipboard.writeText(fix.codeSnippet!)}>
                                                        <Terminal className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                                <pre className="rounded-md bg-zinc-950 p-3 text-[10px] font-mono overflow-x-auto border border-white/10 text-zinc-300">
                                                    <code>{fix.codeSnippet}</code>
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            )}
        </div>

        <div className="space-y-2">
            <Button onClick={handleFindSimilar} disabled={isFixLoading || isSimilarLoading} className="w-full" variant="secondary">
                <History className="mr-2 h-4 w-4" />
                {isSimilarLoading ? 'Searching...' : 'Find Similar Bugs'}
            </Button>
            {isSimilarLoading && (
                <div className="space-y-2 pt-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            )}
            {similarBugs && (
                 <div className="mt-2 space-y-2">
                    {similarBugs.similarBugs.length > 0 ? similarBugs.similarBugs.map(bug => (
                        <Link href={`/bugs/${bug.id}`} key={bug.id} className="block">
                            <Card className="hover:border-primary transition-colors">
                                <CardContent className="p-3">
                                    <div className="flex justify-between items-start">
                                        <p className="font-semibold text-sm">{bug.id}</p>
                                        <Badge variant="outline">Score: {bug.similarityScore.toFixed(2)}</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground capitalize">{bug.category}</p>
                                    <p className="text-xs mt-1">{bug.reason}</p>
                                </CardContent>
                            </Card>
                        </Link>
                    )) : (
                        <p className="text-sm text-center text-muted-foreground py-4">No similar bugs found.</p>
                    )}
                 </div>
            )}
        </div>

      </CardContent>
    </Card>
  );
}
