import { prisma } from "@/lib/prisma";

// 상품 목록 카드(이미지·상품명·가격, id 기반 링크)에 필요한 필드만 내려준다.
// description은 상세 화면 전용이라 목록 응답에서 제외한다.
export async function GET() {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, price: true, imageUrl: true },
    orderBy: { id: "asc" },
  });

  return Response.json(products);
}
