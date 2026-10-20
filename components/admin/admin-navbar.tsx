import Link from "next/link"
import { auth } from "@/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"


export default async function AdminNavBar() {
  const session = await auth()
  const imageUrl = session?.user?.image ?? ""
  const name = session?.user?.name ?? "Użytkownik"
  const initial = name.charAt(0).toUpperCase()

  return (
    <header className="w-full border-b border-ice/20 bg-navy text-ice">
      <div className="flex h-16 items-center">
        <div className="flex h-full items-center border-r border-ice/20 px-6 sm:px-8">
          <Link href="/admin" className="text-lg font-bold tracking-tight transition-colors hover:text-white">
            dyplomowa2026
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-between px-6 sm:px-8">
          <nav className="flex items-center gap-8 text-sm font-medium">
            <Link href="/admin/tests" className="text-ice transition-colors hover:text-white">
              Stworzone Testy
            </Link>
            <Link href="/admin/monitoring" className="text-ice transition-colors hover:text-white">
              Śledzenie Wyników
            </Link>
            <Link href="/admin/tests/create" className="text-ice transition-colors hover:text-white">
              Nowy Test
            </Link>
          </nav>

          <div className="flex items-center gap-6">
              <Link href="/profile" className="flex items-center gap-2 group">
                <Avatar className="h-9 w-9 border border-ice/30 group-hover:scale-110" >
                  <AvatarImage src={imageUrl} alt={name} />
                  <AvatarFallback className="bg-navy-subtle text-xs font-semibold text-ice">
                    {initial}
                  </AvatarFallback>
                </Avatar>
                <h4 className="text-sm font-medium tracking-tight group-hover:text-white">
                  {name}
                </h4>
              </Link>

            <Button variant="gold">
              <Link href="/">Wróć na główną</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}