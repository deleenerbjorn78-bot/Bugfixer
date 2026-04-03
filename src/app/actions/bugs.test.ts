import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createBug } from './bugs';
import * as data from '@/lib/data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

// Mock the dependencies
vi.mock('@/lib/data', () => ({
  addBug: vi.fn(),
  updateBug: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}));

describe('createBug', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return validation errors when input is invalid', async () => {
    const formData = new FormData();
    // Title too short, description too short, missing projectId
    formData.append('title', 'Bug');
    formData.append('description', 'Short');
    formData.append('projectId', '');
    formData.append('category', 'other');

    const result = await createBug(formData);

    expect(result).toHaveProperty('errors');
    expect(result?.errors).toHaveProperty('title');
    expect(result?.errors).toHaveProperty('description');
    expect(result?.errors).toHaveProperty('projectId');
    expect(data.addBug).not.toHaveBeenCalled();
  });

  it('should return specific errors for partially invalid data', async () => {
    const formData = new FormData();
    formData.append('title', 'Valid Title');
    formData.append('description', 'Too short');
    formData.append('projectId', 'PROJ-1');
    formData.append('category', 'other');

    const result = await createBug(formData);

    expect(result?.errors).not.toHaveProperty('title');
    expect(result?.errors).toHaveProperty('description');
    expect(result?.errors).not.toHaveProperty('projectId');
  });

  it('should call addBug and redirect on successful submission', async () => {
    const formData = new FormData();
    formData.append('title', 'Valid Bug Title');
    formData.append('description', 'This is a valid bug description that is long enough.');
    formData.append('projectId', 'PROJ-1');
    formData.append('category', 'other');

    const mockBug = {
      id: 'new-bug-id',
      title: 'Valid Bug Title',
      description: 'This is a valid bug description that is long enough.',
      projectId: 'PROJ-1',
      category: 'other',
      status: 'New',
      reporter: { name: 'Current User', avatarUrl: 'https://picsum.photos/seed/user-main/40/40' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    vi.mocked(data.addBug).mockResolvedValue(mockBug as any);

    await createBug(formData);

    expect(data.addBug).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Valid Bug Title',
      description: 'This is a valid bug description that is long enough.',
      projectId: 'PROJ-1',
      category: 'other',
      status: 'New',
    }));
    expect(revalidatePath).toHaveBeenCalledWith('/');
    expect(redirect).toHaveBeenCalledWith('/bugs/new-bug-id');
  });

  it('should return a database error message when addBug fails', async () => {
    const formData = new FormData();
    formData.append('title', 'Valid Bug Title');
    formData.append('description', 'This is a valid bug description that is long enough.');
    formData.append('projectId', 'PROJ-1');
    formData.append('category', 'other');

    vi.mocked(data.addBug).mockRejectedValue(new Error('Database failure'));

    const result = await createBug(formData);

    expect(result).toEqual({
      success: false,
      message: 'Database failure',
    });
    expect(redirect).not.toHaveBeenCalled();
  });
});
