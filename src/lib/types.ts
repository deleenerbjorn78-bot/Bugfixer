export type BugStatus = 'New' | 'In Progress' | 'Fixed' | 'Closed';
export const bugStatuses: BugStatus[] = ['New', 'In Progress', 'Fixed', 'Closed'];

export type BugCategory = 'naming conflict' | 'type mismatch' | 'styling issue' | 'database error' | 'authentication' | 'other';
export const bugCategories: BugCategory[] = ['naming conflict', 'type mismatch', 'styling issue', 'database error', 'authentication', 'other'];

export type Bug = {
  id: string;
  title: string;
  description: string;
  category: BugCategory;
  projectId: string; // e.g., 'Campaign-123'
  reporter: {
    name: string;
    avatarUrl: string;
  };
  status: BugStatus;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  solution?: string;
};
