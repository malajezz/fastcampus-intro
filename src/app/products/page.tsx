import type { Metadata } from "next";

import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "상품 목록 | 패캠 스토어",
};

/**
 * 상품 목록 페이지 (`/products`).
 * `src/data/products.ts` 의 정적 배열을 직접 import 해 그리드로 렌더링한다.
 * (fetch/API 사용 안 함) 모바일 1열 / 태블릿 2열 / 데스크톱 3열.
 */
export default function ProductsPage() {
  return (
    <div className="min-h-full bg-(--hn-color-surface-brand-subtle)">
      <div className="mx-auto max-w-6xl px-(--hn-space-gutter-page) py-(--hn-space-inset-section)">
        <h1 className="[font:var(--hn-typo-heading-2)] tracking-(--hn-letter-spacing-heading) text-(--hn-color-text-basic)">
          상품 목록
        </h1>
        <ul className="mt-(--hn-space-gap-grid) grid grid-cols-1 gap-(--hn-space-gap-grid) sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
