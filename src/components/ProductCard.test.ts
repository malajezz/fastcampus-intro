import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";

const product = products[0];
const html = renderToStaticMarkup(createElement(ProductCard, { product }));

describe("ProductCard", () => {
  it("카드 전체가 상품 상세로 이동하는 링크다", () => {
    expect(html).toMatch(new RegExp(`^<a [^>]*href="/products/${product.id}"[^>]*>.*</a>$`));
  });

  it("이미지·상품명·콤마 포맷 가격을 표시한다", () => {
    expect(html).toContain(`alt="${product.name}"`);
    expect(html).toContain(`>${product.name}</h2>`);
    expect(html).toContain(">12,000원</p>");
  });

  it("디자인 시스템 카드 Component 토큰으로 스타일링한다", () => {
    expect(html).toContain("bg-(--hn-card--background)");
    expect(html).toContain("[font:var(--hn-card--price-typo)]");
    expect(html).not.toMatch(/--card-|--color-|#[0-9a-f]{3,6}\b/i);
  });
});
