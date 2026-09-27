import Link from "next/link"
import { FaGithub } from "react-icons/fa6"

export default function Footer() {
  return (
    <footer className="w-full border-t border-ice/20 bg-navy text-ice">
      <div className="flex h-16 items-center justify-between px-6 sm:px-8">
        <p className="text-sm font-medium tracking-tight">
          &copy; 2026 Usevalad Kurlovich, praca dyplomowa
        </p>

        <Link
          href="https://github.com/sevaa25"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform duration-200 hover:scale-110"
          aria-label="GitHub"
        >
          <FaGithub className="h-4 w-4" />
        </Link>
      </div>
    </footer>
  )
}