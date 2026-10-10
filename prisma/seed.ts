import "dotenv/config";
import { prisma } from "../src/lib/prisma";

// PRD(docs/prd/README.md) 샘플 데이터 6종.
const products = [
  {
    id: "1",
    name: "미니멀 화이트 머그컵",
    price: 12000,
    imageUrl: "/images/product-01.png",
    description:
      "군더더기 없는 디자인의 300ml 세라믹 머그컵입니다. 매일 쓰기 좋은 넉넉한 용량으로 커피와 차 모두 잘 어울립니다. 전자레인지와 식기세척기에서도 안심하고 사용할 수 있습니다.",
  },
  {
    id: "2",
    name: "원목 도마 세트",
    price: 29000,
    imageUrl: "/images/product-02.png",
    description:
      "아카시아 원목으로 만든 대·소 2종 도마 세트입니다. 자연스러운 나뭇결이 살아 있어 주방에 따뜻한 분위기를 더해 줍니다. 큰 도마는 손질용, 작은 도마는 서빙용으로 활용해 보세요.",
  },
  {
    id: "3",
    name: "코튼 캔버스 에코백",
    price: 18000,
    imageUrl: "/images/product-03.png",
    description:
      "두툼한 12온스 캔버스 원단으로 만든 데일리 에코백입니다. 튼튼해서 노트북이나 장바구니 짐도 거뜬히 담을 수 있습니다. 안주머니 1개가 있어 작은 소지품을 따로 보관하기 좋습니다.",
  },
  {
    id: "4",
    name: "아로마 소이 캔들",
    price: 22000,
    imageUrl: "/images/product-04.png",
    description:
      "100% 천연 소이왁스로 만든 향초입니다. 은은한 우디 향이 공간을 편안하게 채워 줍니다. 한 번 구매로 약 40시간 동안 즐길 수 있습니다.",
  },
  {
    id: "5",
    name: "스테인리스 텀블러 500ml",
    price: 25000,
    imageUrl: "/images/product-05.png",
    description:
      "이중 진공 단열 구조의 500ml 스테인리스 텀블러입니다. 6시간 보온, 12시간 보냉으로 음료를 오래도록 알맞은 온도로 지켜 줍니다. 누수 방지 뚜껑이 있어 가방에 넣어 다니기에도 좋습니다.",
  },
  {
    id: "6",
    name: "리넨 룸슬리퍼",
    price: 15000,
    imageUrl: "/images/product-06.png",
    description:
      "통기성이 좋은 리넨 소재의 실내 슬리퍼입니다. 사계절 내내 발을 쾌적하게 지켜 줍니다. 논슬립 밑창으로 미끄러운 바닥에서도 안심하고 신을 수 있습니다.",
  },
];

async function main() {
  // 여러 번 실행해도 같은 결과가 되도록 upsert 사용.
  await prisma.$transaction(
    products.map((product) =>
      prisma.product.upsert({
        where: { id: product.id },
        update: product,
        create: product,
      }),
    ),
  );
}

main()
  .then(async () => await prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
