import Link from "next/link"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { dto_categories } from "@/data/categories-ui"
import { cn } from "@/lib/utils"

interface TestCategorySelectProps {
  size?: "default" | "sm";
  mode: "create" | "filter";
}

export default function TestCategorySelect({ size = "default", mode = "create" }: TestCategorySelectProps) {
  const isSmall = size === "sm"

  const grid = (
    <div className={cn("grid w-full grid-cols-1 overflow-hidden bg-navy/40 gap-[1px] sm:grid-cols-2 lg:grid-cols-3",
        isSmall ? "h-full" : "max-w-7xl rounded-[2.5rem] border border-navy/40 shadow-2xl")}>
      {dto_categories.map((category) => (
        <Link key={category.slug} href={mode === "filter" ? `/tests?category=${encodeURIComponent(category.name)}` 
          : `/admin/tests/create/${category.slug}`}
          className={cn("group relative w-full overflow-hidden bg-navy-dark", isSmall ? "h-32 sm:h-36" : "h-64 sm:h-72")}>
          <div className="absolute inset-0 h-full w-full">
            <Image src={category.imageSrc} alt={category.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"/>
            <div className="absolute inset-0 bg-black/20 transition-opacity duration-300 group-hover:opacity-10" />
          </div>

          <div className={cn("absolute inset-x-0 bottom-0 z-10 flex flex-col justify-start border-t transition-[height] duration-300 ease-out overflow-hidden",
              isSmall ? "h-[36%] px-3.5 py-2 group-hover:h-full" : "h-[30%] px-5 py-3 group-hover:h-[50%]", category.theme.bg)}>
            <h3 className={cn("text-center font-bold tracking-tight transition-colors", isSmall ? "text-xs sm:text-sm" : "text-sm sm:text-base",
                category.theme.title)}>
              {category.name}
            </h3>

            <div className="opacity-0 transition-opacity duration-200 delay-75 group-hover:opacity-100">
              <Separator className={cn(isSmall ? "my-1.5" : "my-2", category.theme.separator)} />
              <p className={cn("leading-snug line-clamp-2 text-center", isSmall ? "text-[11px]" : "text-xs", category.theme.desc)}>
                {category.description}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )

  if (isSmall) return grid

  return (
    <section className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      {grid}
    </section>
  )
}