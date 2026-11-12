import NavBar from "@/components/admin/shared/admin-navbar";
import TestTaker from "@/components/app/test/test-taker";
import Footer from "@/components/shared/footer";
import { getTestForTaking } from "@/lib/services/grab-test";
import { notFound } from "next/navigation";

interface TestTakingPageProps {
  params: Promise<{testId: string}>
}

export default async function TestTakingPage({params}: TestTakingPageProps) {
  const {testId} = await params;
  const testContext = await getTestForTaking(testId);

  if (!testContext) return notFound();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">
        <TestTaker testContext={testContext}/>
      </main>
      <Footer/>
    </div>
  )
}