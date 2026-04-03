import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { BugForm } from "@/components/bug-form";

export default function NewBugPage() {
    return (
        <>
            <PageHeader
                title="Report a New Bug"
                description="Please provide as much detail as possible to help us resolve the issue quickly."
            />
            <Card>
                <CardContent className="p-6">
                    <BugForm />
                </CardContent>
            </Card>
        </>
    );
}
