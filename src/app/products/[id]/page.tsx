import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { products } from "@/data/products";
import { formatPrice } from "@/lib/format";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

/** 상품 6개 경로를 정적 생성한다. (`/products/1` … `/products/6`) */
export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((p) => p.id === id);
  if (!product) {
    return { title: "상품을 찾을 수 없습니다 | 패캠 스토어" };
  }
  return { title: `${product.name} | 패캠 스토어` };
}

/**
 * 상품 상세 페이지 (`/products/[id]`).
 * 2단 레이아웃(데스크톱 좌 이미지 · 우 정보), 모바일은 세로 스택.
 * 디자인 토큰: Semantic `--hn-*`, 목록으로 돌아가기는 보조 버튼 `--hn-button--secondary-*`.
 */
export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = products.find((p) => p.id === id);

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-full bg-(--hn-color-surface-brand-subtle)">
      <div className="mx-auto max-w-6xl px-(--hn-space-gutter-page) py-(--hn-space-inset-section)">
        <Link
          href="/products"
          className="inline-flex h-(--hn-button--medium-height) items-center rounded-(--hn-button--border-radius) border border-(--hn-button--secondary-border-color) bg-(--hn-button--secondary-background) px-(--hn-button--medium-padding-x) [font:var(--hn-button--typo)] text-(--hn-button--secondary-color) [transition:background-color_var(--hn-button--transition)] hover:bg-(--hn-button--secondary-background-hover)"
        >
          목록으로 돌아가기
        </Link>

        <div className="mt-(--hn-space-gap-grid) grid grid-cols-1 gap-(--hn-space-gutter-page) md:grid-cols-2 md:items-start">
          <div className="relative aspect-square w-full overflow-hidden rounded-(--hn-radius-large) bg-(--hn-color-surface-subtle) [box-shadow:var(--hn-elevation-brand)]">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col">
            <h1 className="[font:var(--hn-typo-heading-2)] tracking-(--hn-letter-spacing-heading) text-(--hn-color-text-basic)">
              {product.name}
            </h1>
            <p className="mt-(--hn-space-gap-stack) [font:var(--hn-typo-price)] text-(--hn-color-text-primary)">
              {formatPrice(product.price)}
            </p>
            <p className="mt-(--hn-space-gap-grid) border-t border-(--hn-color-border-divider) pt-(--hn-space-gap-grid) [font:var(--hn-typo-body-large)] text-(--hn-color-text-subtle)">
              {product.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
