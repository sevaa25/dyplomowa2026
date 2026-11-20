import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getSubmissionResult } from "@/lib/services/test-results";
import TestResults from "@/components/app/test/test-results";
import Footer from "@/components/shared/footer";
import NavBar from "@/components/admin/shared/admin-navbar";

interface TestResultPageProps {
  params: Promise<{ testId: string; submissionId: string }>;
}

export default async function TestResultPage({ params }: TestResultPageProps) {
  const session = await auth();
  if (!session?.user.id) redirect("/login");

  const { testId, submissionId } = await params;
  const isAdmin = session.user.rola === "ADMIN";
  const result = await getSubmissionResult(testId, submissionId, session.user.id, isAdmin);

  if (!result) return notFound();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
        <NavBar isAdminView={isAdmin}/>
      <main className="flex-1 px-4 py-8 sm:px-8">
        <TestResults result={result} />
      </main>
      <Footer />
    </div>
  );
}