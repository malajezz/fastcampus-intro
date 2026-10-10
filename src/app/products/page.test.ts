import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ProductsPage from "@/app/products/page";
import { products } from "@/data/products";

const html = renderToStaticMarkup(createElement(ProductsPage));

describe("상품 목록 페이지", () => {
  it("6개 상품을 모두 카드 링크로 표시한다", () => {
    for (const product of products) {
      expect(html).toContain(`href="/products/${product.id}"`);
    }
    expect(html.match(/<li>/g)).toHaveLength(products.length);
  });

  it("모바일 1열 / 태블릿 2열 / 데스크톱 3열 그리드다", () => {
    const gridClasses = html.match(/<ul class="([^"]*)"/)?.[1].split(" ") ?? [];
    expect(gridClasses).toEqual(
      expect.arrayContaining(["grid", "grid-cols-1", "sm:grid-cols-2", "lg:grid-cols-3"]),
    );
  });
});
