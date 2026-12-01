import Link from "next/link"
import { auth } from "@/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ADMIN_LINKS, USER_LINKS } from "@/data/navbar-data";
import SignOutButton from "@/components/auth/sign-out-button";
import prisma from "@/lib/prisma";

interface NavBarProps{
  isAdminView: boolean;
}

export default async function NavBar({isAdminView} : NavBarProps) {
  const session = await auth();
  const testId = session?.user.id;
  const user = await prisma.uzytkownik.findUnique({ where: {UzytkownikId: testId}, select: {Imie: true, Avatar: true} })
  const imageUrl = user?.Avatar ?? ""
  const name = user?.Imie ?? "Użytkownik";
  const initial = name.charAt(0).toUpperCase();
  const navLinks = isAdminView ? ADMIN_LINKS : USER_LINKS;

  return (
    <header className="w-full border-b border-ice/20 bg-navy text-ice">
      <div className="flex h-16 items-center">
        <div className="flex h-full items-center border-r border-ice/20 px-6 sm:px-8">
          <Link href="/" className="text-lg font-bold tracking-tight transition-colors hover:text-white">dyplomowa2027</Link>
        </div>

        <div className="flex flex-1 items-center justify-between px-6 sm:px-8">
          <nav className="flex items-center gap-8 text-sm font-medium">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-ice transition-colors hover:text-white">
                {link.label} 
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-6">
              <Link href={`/profile/${testId}`} className="group flex items-center gap-2">
                <Avatar className="h-9 w-9 border border-ice/30 transition-transform group-hover:scale-110">
                  <AvatarImage src={imageUrl} alt={name} />
                  <AvatarFallback className="bg-navy-subtle text-xs font-semibold text-ice">{initial}</AvatarFallback>
                </Avatar>
                <h4 className="text-sm font-medium tracking-tight group-hover:text-white">{name}</h4>
              </Link>
              <SignOutButton/>
          </div>
        </div>
      </div>
    </header>
  )
}