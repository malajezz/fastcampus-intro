import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { GET } from "./route";

// id 오름차순 정렬을 확인하려고 일부러 역순으로 넣는다.
const fixtures = [
  {
    id: "2",
    name: "원목 도마 세트",
    price: 29000,
    imageUrl: "/images/product-02.png",
    description: "아카시아 원목 대·소 2종 도마 세트입니다.",
  },
  {
    id: "1",
    name: "미니멀 화이트 머그컵",
    price: 12000,
    imageUrl: "/images/product-01.png",
    description: "군더더기 없는 300ml 세라믹 머그컵입니다.",
  },
];

beforeEach(async () => {
  await prisma.product.deleteMany();
  await prisma.product.createMany({ data: fixtures });
});

afterAll(async () => {
  await prisma.product.deleteMany();
  await prisma.$disconnect();
});

describe("GET /api/products", () => {
  it("200으로 응답한다", async () => {
    // When
    const response = await GET();

    // Then
    expect(response.status).toBe(200);
  });

  it("목록 카드에 필요한 필드만 id 오름차순으로 반환한다", async () => {
    // When
    const response = await GET();

    // Then
    expect(await response.json()).toEqual([
      {
        id: "1",
        name: "미니멀 화이트 머그컵",
        price: 12000,
        imageUrl: "/images/product-01.png",
      },
      {
        id: "2",
        name: "원목 도마 세트",
        price: 29000,
        imageUrl: "/images/product-02.png",
      },
    ]);
  });

  it("상품이 없으면 빈 배열을 반환한다", async () => {
    // Given
    await prisma.product.deleteMany();

    // When
    const response = await GET();

    // Then
    expect(await response.json()).toEqual([]);
  });
});
