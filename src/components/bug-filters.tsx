'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { bugCategories, bugStatuses } from '@/lib/types';

export function BugFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilterChange = (type: 'status' | 'category', value: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (value === 'all') {
      current.delete(type);
    } else {
      current.set(type, value);
    }
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`/${query}`);
  };

  return (
    <div className="flex items-center gap-2">
      <Select
        onValueChange={(value) => handleFilterChange('status', value)}
        defaultValue={searchParams.get('status') ?? 'all'}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          {bugStatuses.map((status) => (
            <SelectItem key={status} value={status}>
              {status}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        onValueChange={(value) => handleFilterChange('category', value)}
        defaultValue={searchParams.get('category') ?? 'all'}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {bugCategories.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
