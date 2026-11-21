import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getForumContext } from "@/lib/services/forum";
import TestForum from "@/components/app/test/forum/test-forum";
import Footer from "@/components/shared/footer";
import NavBar from "@/components/admin/shared/admin-navbar";

interface TestForumPageProps {
  params: Promise<{ testId: string }>;
}

export default async function TestForumPage({ params }: TestForumPageProps) {
  const { testId } = await params;
  const session = await auth();
  const viewerId = session?.user.id;
  const isAdmin = session?.user.rola === "ADMIN";

  const forum = await getForumContext(testId, viewerId);
  if (!forum) return notFound();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
        <NavBar isAdminView={isAdmin}/>
      <main className="flex-1 px-4 py-8 sm:px-8">
        <TestForum forum={forum} viewerId={viewerId} isAdmin={isAdmin} />
      </main>
      <Footer />
    </div>
  );
}