import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ProductDetailPage, { generateStaticParams } from "@/app/products/[id]/page";
import { products } from "@/data/products";

async function render(id: string): Promise<string> {
  return renderToStaticMarkup(await ProductDetailPage({ params: Promise.resolve({ id }) }));
}

describe("상품 상세 페이지", () => {
  it("id 에 해당하는 상품의 이미지·이름·가격·설명을 표시한다", async () => {
    const product = products[0];
    const html = await render(product.id);

    expect(html).toContain(`alt="${product.name}"`);
    expect(html).toContain(`>${product.name}</h1>`);
    expect(html).toContain(">12,000원</p>");
    expect(html).toContain(product.description);
  });

  it("목록으로 돌아가기 링크가 /products 로 이동한다", async () => {
    const html = await render(products[0].id);

    expect(html).toMatch(/<a [^>]*href="\/products"[^>]*>목록으로 돌아가기<\/a>/);
  });

  it("없는 id 는 notFound(404)로 처리한다", async () => {
    await expect(render("999")).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });

  it("6개 상품 경로를 정적 생성한다", () => {
    expect(generateStaticParams()).toEqual(products.map((p) => ({ id: p.id })));
  });

  it("디자인 시스템 토큰만으로 스타일링한다 (deprecated 별칭·하드코딩 색 없음)", async () => {
    const html = await render(products[0].id);

    expect(html).toContain("--hn-button--secondary-border-color");
    expect(html).not.toMatch(/\(--(color|btn|card|header)-|#[0-9a-f]{3,6}\b/i);
  });
});
