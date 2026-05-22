import Image from "next/image"

interface CollectionBannerProps {
  name: string
  description?: string | null
  imageUrl?: string | null
}

export function CollectionBanner({ name, description, imageUrl }: CollectionBannerProps) {
  return (
    <section className="relative w-full h-[30vh] min-h-[200px] max-h-[350px] overflow-hidden">
      <div className="absolute inset-0 bg-surface">
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover opacity-40"
            sizes="100vw"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 h-full flex flex-col justify-end pb-8">
        <h1 className="font-cinzel text-3xl md:text-4xl font-bold text-cream tracking-wider mb-2">
          {name}
        </h1>
        {description && (
          <p className="text-sm text-cream/60 max-w-xl">{description}</p>
        )}
      </div>
    </section>
  )
}
