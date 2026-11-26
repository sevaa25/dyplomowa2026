import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getUserProfile } from "@/lib/services/profile";
import UserProfile from "@/components/app/profile/profile-user";
import Footer from "@/components/shared/footer";
import NavBar from "@/components/admin/shared/admin-navbar";

interface UserProfilePageProps {
  params: Promise<{ userId: string }>;
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const { userId } = await params;
  const session = await auth();
  const isAdmin = session?.user.rola === "ADMIN";
  const profile = await getUserProfile(userId, session?.user.id);

  if (!profile) return notFound();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
        <NavBar isAdminView={isAdmin}/>
        <main className="flex-1 px-4 py-8 sm:px-8">
            <UserProfile profile={profile} />
        </main>
        <Footer />
    </div>
  );
}