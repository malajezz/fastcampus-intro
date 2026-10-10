import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/format";

interface ProductCardProps {
  product: Product;
}

/**
 * 상품 카드. 카드 전체가 상품 상세(`/products/[id]`)로 이동하는 링크다.
 * 디자인 토큰: Component `--hn-card--*` (docs/design-tokens.md §6)
 */
export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="flex h-full flex-col rounded-(--hn-card--border-radius) border border-(--hn-card--border-color) bg-(--hn-card--background) px-(--hn-card--padding-x) py-(--hn-card--padding-y) [box-shadow:var(--hn-card--shadow)] [transition:box-shadow_var(--hn-card--transition)] hover:[box-shadow:var(--hn-card--shadow-hover)]"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-(--hn-card--image-border-radius) bg-(--hn-card--image-background)">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </div>
      <h2 className="mt-(--hn-space-gap-stack) [font:var(--hn-card--title-typo)] text-(--hn-card--title-color)">
        {product.name}
      </h2>
      <p className="mt-(--hn-space-gap-inline) [font:var(--hn-card--price-typo)] text-(--hn-card--price-color)">
        {formatPrice(product.price)}
      </p>
    </Link>
  );
}
