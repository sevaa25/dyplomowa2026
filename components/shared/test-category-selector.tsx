import Link from "next/link"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { dto_categories } from "@/data/categories-ui"

export default function TestCategorySelect() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-7xl grid-cols-1 overflow-hidden rounded-[2.5rem] border border-navy/40 bg-navy/40 shadow-2xl gap-[1px] sm:grid-cols-2 lg:grid-cols-3">
        {dto_categories.map((category) => (
          <Link key={category.slug} href={`/admin/tests/create/${category.slug}`}
            className="group relative h-64 sm:h-72 w-full overflow-hidden bg-navy-dark">
            <div className="absolute inset-0 h-full w-full">
              <Image src={category.imageSrc} alt={category.name}
                fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"/>
              <div className="absolute inset-0 bg-black/20 transition-opacity duration-300 group-hover:opacity-10" />
            </div>

            <div
              className={`absolute inset-x-0 bottom-0 z-10 flex h-[30%] flex-col justify-start border-t px-5 py-3 transition-[height] duration-300 ease-out group-hover:h-[50%] overflow-hidden ${category.theme.bg}`}>
              <h3
                className={`text-center text-sm font-bold tracking-tight sm:text-base transition-colors ${category.theme.title}`}>
                {category.name}
              </h3>

              <div className="opacity-0 transition-opacity duration-200 delay-75 group-hover:opacity-100">
                <Separator className={`my-2 ${category.theme.separator}`} />
                <p
                  className={`text-xs leading-snug line-clamp-2 text-center ${category.theme.desc}`}>
                  {category.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}