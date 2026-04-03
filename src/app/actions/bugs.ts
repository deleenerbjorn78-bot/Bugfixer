'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { addBug, updateBug } from '@/lib/data';
import { bugCategories, bugStatuses } from '@/lib/types';

const BugSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(10, 'Description must be at least 10 characters long.'),
  projectId: z.string().min(1, 'Project ID is required.'),
  category: z.enum(bugCategories),
});

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    try {
      const parsed = JSON.parse(error.message);
      if (parsed.error) {
        if (parsed.error.includes('permission-denied')) {
          return 'Permission Denied: You do not have access to perform this action.';
        }
        if (parsed.error.includes('quota-exceeded')) {
          return 'Quota Exceeded: The database has reached its limit for today.';
        }
        return `Database Error: ${parsed.error}`;
      }
    } catch {
      return error.message;
    }
  }
  return 'An unexpected error occurred.';
}

export async function createBug(formData: FormData) {
  const validatedFields = BugSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    projectId: formData.get('projectId'),
    category: formData.get('category'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const newBug = await addBug({
      ...validatedFields.data,
      status: 'New',
      reporter: {
        name: 'Current User', // Placeholder for authenticated user
        avatarUrl: 'https://picsum.photos/seed/user-main/40/40',
      },
    });
    revalidatePath('/');
    redirect(`/bugs/${newBug.id}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
      throw error;
    }
    console.error('[Action: createBug] Failed:', error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

const UpdateStatusSchema = z.object({
  status: z.enum(bugStatuses),
});

export async function updateBugStatus(id: string, formData: FormData) {
  const validatedFields = UpdateStatusSchema.safeParse({
    status: formData.get('status'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid status value.',
    };
  }
  
  try {
    await updateBug(id, { status: validatedFields.data.status });
    revalidatePath('/');
    revalidatePath(`/bugs/${id}`);
    return { success: true, message: 'Status updated successfully.' };
  } catch (error) {
    console.error('[Action: updateBugStatus] Failed:', error);
    return { success: false, message: getErrorMessage(error) };
  }
}

const UpdateSolutionSchema = z.object({
  solution: z.string().min(10, 'Solution must be at least 10 characters long.'),
});

export async function addSolutionToBug(id: string, formData: FormData) {
    const validatedFields = UpdateSolutionSchema.safeParse({
        solution: formData.get('solution'),
    });

    if(!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid solution.'
        }
    }

    try {
        await updateBug(id, { solution: validatedFields.data.solution, status: 'Fixed' });
        revalidatePath('/');
        revalidatePath(`/bugs/${id}`);
        return { success: true, message: 'Solution added successfully.' };
    } catch(error) {
        console.error('[Action: addSolutionToBug] Failed:', error);
        return { success: false, message: getErrorMessage(error) };
    }
}
