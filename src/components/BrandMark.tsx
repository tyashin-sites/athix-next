import Image from 'next/image';
import { siteConfig } from '@/config/site';
import { getBrandKit } from '@/lib/brand-kit';

/**
 * Brand-kit logo first, the site's own lockup as fallback. The header bar and
 * the footer are dark in both themes, so only the kit's dark-background logo is
 * used: its light-background logo would vanish here.
 */
export async function BrandMark({ className, priority }: { className: string; priority?: boolean }) {
  const { logo } = await getBrandKit();
  if (logo.dark) {
    return (
      <img
        src={logo.dark}
        alt={siteConfig.name}
        className={`${className} max-w-[11rem] object-contain`}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
      />
    );
  }
  return (
    <Image
      src="/brand/logo-light.webp"
      alt={siteConfig.name}
      width={1200}
      height={332}
      priority={priority}
      unoptimized
      className={className}
    />
  );
}
