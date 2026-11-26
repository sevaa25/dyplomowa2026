import { UserProfileContext } from "@/lib/services/profile";
import ProfileHeader from "./profile-header";
import ProfileStats from "./profile-stats";
import ProfileAttempts from "./profile-attempts";

interface UserProfileProps {
  profile: UserProfileContext;
}

export default function UserProfile({ profile }: UserProfileProps) {
  return (
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-6">

      <ProfileHeader name={profile.name} avatar={profile.avatar} role={profile.role} memberSince={profile.memberSince} isOwner={profile.isOwner}/>
      <ProfileStats stats={profile.stats} />
      {profile.isOwner && profile.attempts !== null && (
        <ProfileAttempts attempts={profile.attempts} />
      )}
    </div>
  );
}