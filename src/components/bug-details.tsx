'use client';

import { useActionState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Bug,
  BugStatus,
  bugStatuses
} from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/status-badge';
import { addSolutionToBug, updateBugStatus } from '@/app/actions/bugs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { useToast } from '@/hooks/use-toast';
import { AiPanel } from './ai-panel';

function formatCode(text: string) {
    const codeRegex = /`([^`]+)`/g;
    const parts = text.split(codeRegex);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <code key={index} className="font-code bg-muted text-foreground p-1 rounded-md text-sm">{part}</code>;
      }
      return part;
    });
}

export function BugDetails({ bug }: { bug: Bug }) {
  const { toast } = useToast();
  const [updateStatusState, updateStatusDispatch] = useActionState(updateBugStatus, { success: false, message: '' });
  const [addSolutionState, addSolutionDispatch] = useActionState(addSolutionToBug, { success: false, message: '', errors: {} });

  useEffect(() => {
    if (updateStatusState?.message) {
      toast({ 
        title: updateStatusState.success ? 'Success' : 'Error', 
        description: updateStatusState.message,
        variant: updateStatusState.success ? 'default' : 'destructive'
      });
    }
  }, [updateStatusState, toast]);

  useEffect(() => {
    if (addSolutionState?.message) {
      toast({ 
        title: addSolutionState.success ? 'Success' : 'Error', 
        description: addSolutionState.message,
        variant: addSolutionState.success ? 'default' : 'destructive'
      });
    }
  }, [addSolutionState, toast]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <StatusBadge status={bug.status} />
            <CardTitle className="mt-2 text-2xl">{bug.title}</CardTitle>
            <CardDescription>
              Reported on {format(new Date(bug.createdAt), 'MMMM d, yyyy')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold mb-2">Description</h3>
            <div className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">
              {formatCode(bug.description)}
            </div>
          </CardContent>
        </Card>

        {bug.solution && (
          <Card>
            <CardHeader>
              <CardTitle>Solution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">
                {formatCode(bug.solution)}
              </div>
            </CardContent>
          </Card>
        )}
        
        {bug.status !== 'Fixed' && bug.status !== 'Closed' && (
             <Card>
                <CardHeader>
                    <CardTitle>Add a Solution</CardTitle>
                    <CardDescription>Once a solution is added, the status will be set to 'Fixed'.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={addSolutionDispatch.bind(null, bug.id)} className="space-y-4">
                        <div className="space-y-2">
                           <Label htmlFor="solution">Solution Details</Label>
                           <Textarea id="solution" name="solution" placeholder="Describe the fix..." className="min-h-[120px]"/>
                           {addSolutionState.errors?.solution && <p className="text-sm text-destructive">{addSolutionState.errors.solution[0]}</p>}
                        </div>
                        <Button type="submit">Add Solution & Mark as Fixed</Button>
                    </form>
                </CardContent>
             </Card>
        )}
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bug ID</span>
              <span>{bug.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Project ID</span>
              <span>{bug.projectId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Category</span>
              <span className="capitalize">{bug.category}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Reporter</span>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={bug.reporter.avatarUrl} alt={bug.reporter.name} />
                  <AvatarFallback>{bug.reporter.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span>{bug.reporter.name}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Status</span>
              <form action={updateStatusDispatch.bind(null, bug.id)}>
                <Select name="status" defaultValue={bug.status} onValueChange={(value) => {
                    const formData = new FormData();
                    formData.append('status', value);
                    updateStatusDispatch.bind(null, bug.id)(formData);
                }}>
                  <SelectTrigger className="w-[150px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bugStatuses.map((s: BugStatus) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </form>
            </div>
          </CardContent>
        </Card>
        <AiPanel bugDescription={bug.description} bugCategory={bug.category} />
      </div>
    </div>
  );
}
