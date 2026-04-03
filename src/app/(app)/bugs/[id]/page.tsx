import { notFound } from 'next/navigation';
import { getBugById } from '@/lib/data';
import { PageHeader } from '@/components/page-header';
import { BugDetails } from '@/components/bug-details';

type BugDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function BugDetailPage({ params }: BugDetailPageProps) {
  const { id } = await params;
  const bug = await getBugById(id);

  if (!bug) {
    notFound();
  }

  return (
    <>
      <PageHeader
        title="Bug Details"
        description={`Viewing details for bug ID: ${bug.id}`}
      />
      <BugDetails bug={bug} />
    </>
  );
}
