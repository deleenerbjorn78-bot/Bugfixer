'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { createBug } from '@/app/actions/bugs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { bugCategories } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertCircle } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit Bug Report'}
    </Button>
  );
}

export function BugForm() {
  const initialState = { message: null, errors: {} };
  const [state, dispatch] = useActionState(createBug, initialState);

  return (
    <form action={dispatch} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Bug Title</Label>
        <Input
          id="title"
          name="title"
          placeholder="e.g., API call failing on dashboard"
          required
        />
        {state.errors?.title &&
          state.errors.title.map((error: string) => (
            <p className="text-sm font-medium text-destructive" key={error}>
              {error}
            </p>
          ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="projectId">Project ID</Label>
          <Input
            id="projectId"
            name="projectId"
            placeholder="e.g., PROJ-A"
            required
          />
          {state.errors?.projectId &&
            state.errors.projectId.map((error: string) => (
              <p className="text-sm font-medium text-destructive" key={error}>
                {error}
              </p>
            ))}
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select name="category" defaultValue="other">
            <SelectTrigger id="category">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {bugCategories.map((category) => (
                <SelectItem key={category} value={category} className="capitalize">
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {state.errors?.category &&
            state.errors.category.map((error: string) => (
              <p className="text-sm font-medium text-destructive" key={error}>
                {error}
              </p>
            ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Detailed Description</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Describe the bug in detail, including steps to reproduce, expected behavior, and actual behavior. You can use `code` for code snippets."
          className="min-h-[200px]"
          required
        />
        {state.errors?.description &&
          state.errors.description.map((error: string) => (
            <p className="text-sm font-medium text-destructive" key={error}>
              {error}
            </p>
          ))}
      </div>
      
      {state.message && (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-4">
        <Button variant="outline" asChild>
          <Link href="/">Cancel</Link>
        </Button>
        <SubmitButton />
      </div>
    </form>
  );
}
