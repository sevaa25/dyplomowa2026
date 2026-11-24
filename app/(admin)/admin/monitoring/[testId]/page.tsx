import { notFound } from "next/navigation";
import { auth } from "@/auth";
import NavBar from "@/components/admin/shared/admin-navbar";
import TestMonitoring from "@/components/admin/test-monitoring";
import Footer from "@/components/shared/footer";
import { getTestMonitoringStats } from "@/lib/services/test-monitoring";

interface MonitoringDetailsPageProps {
  params: Promise<{ testId: string }>;
}

export default async function MonitoringDetailsPage({ params }: MonitoringDetailsPageProps) {
  const session = await auth();
  const isAdmin = session?.user.rola === "ADMIN";
  const { testId } = await params;
  const stats = await getTestMonitoringStats(testId);
  if (!stats) return notFound();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={isAdmin} />
      <main className="flex-1 px-4 py-8 sm:px-8">
        <TestMonitoring stats={stats} />
      </main>
      <Footer />
    </div>
  );
}