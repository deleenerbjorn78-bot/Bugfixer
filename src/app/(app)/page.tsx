import Link from 'next/link';
import { PlusCircle, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { getBugs } from '@/lib/data';
import type { BugCategory, BugStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/status-badge';
import { BugFilters } from '@/components/bug-filters';
import { DashboardStats } from '@/components/dashboard-stats';
import { BugChart } from '@/components/bug-chart';

type DashboardPageProps = {
  searchParams: Promise<{
    status?: BugStatus;
    category?: BugCategory;
  }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const { status, category } = await searchParams;
  const bugs = await getBugs({
    status,
    category,
  });

  // Calculate stats
  const total = bugs.length;
  const newBugs = bugs.filter((b) => b.status === 'New').length;
  const inProgress = bugs.filter((b) => b.status === 'In Progress').length;
  const fixed = bugs.filter((b) => b.status === 'Fixed').length;

  // Prepare chart data
  const categoryCounts = bugs.reduce((acc, bug) => {
    acc[bug.category] = (acc[bug.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(categoryCounts).map(([name, total]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    total,
  })).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Monitor and resolve issues across your projects."
        actions={
          <Button asChild className="shadow-lg shadow-primary/20">
            <Link href="/bugs/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Report New Bug
            </Link>
          </Button>
        }
      />

      <DashboardStats
        total={total}
        newBugs={newBugs}
        inProgress={inProgress}
        fixed={fixed}
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle>Recent Reports</CardTitle>
                <CardDescription>The latest issues requiring attention</CardDescription>
              </div>
              <BugFilters />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-muted/50">
                    <TableHead className="font-semibold">Title</TableHead>
                    <TableHead className="hidden md:table-cell font-semibold">Reporter</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Category</TableHead>
                    <TableHead className="text-right font-semibold">Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bugs.length > 0 ? (
                    bugs.map((bug) => (
                      <TableRow key={bug.id} className="group hover:bg-muted/30 transition-colors border-muted/50">
                        <TableCell>
                          <Link href={`/bugs/${bug.id}`} className="font-medium hover:text-primary transition-colors flex items-center gap-2">
                            {bug.title}
                            <ArrowRight className="h-3 w-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                          </Link>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">
                            {bug.id} &middot; {bug.projectId}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6 border border-muted">
                               <AvatarImage src={bug.reporter.avatarUrl} alt={bug.reporter.name} />
                               <AvatarFallback className="text-[10px]">{bug.reporter.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="text-xs font-medium">{bug.reporter.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={bug.status} />
                        </TableCell>
                        <TableCell>
                          <span className="text-xs capitalize px-2 py-1 rounded-full bg-muted/50 border border-muted/50">
                            {bug.category}
                          </span>
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(bug.updatedAt), { addSuffix: true })}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                        No bugs found matching your criteria.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-8">
          <BugChart data={chartData} />
          
          <Card className="border-none shadow-md bg-primary text-primary-foreground overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <PlusCircle className="h-24 w-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-lg">Need Help?</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                Our AI assistant can help you identify and fix bugs faster.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="secondary" className="w-full font-semibold group">
                <Link href="/bugs/new">
                  Report Now
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
