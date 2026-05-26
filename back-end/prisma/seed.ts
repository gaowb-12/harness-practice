import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 创建分类
  const categories = await Promise.all([
    prisma.category.create({ data: { name: '手机数码' } }),
    prisma.category.create({ data: { name: '电脑办公' } }),
    prisma.category.create({ data: { name: '家用电器' } }),
    prisma.category.create({ data: { name: '服装鞋帽' } }),
  ]);

  // 创建商品
  const products = [
    { name: 'iPhone 15 Pro', price: 799900, cover: 'https://picsum.photos/seed/iphone/400/400', description: 'Apple iPhone 15 Pro 256GB', stock: 100, categoryId: categories[0].id },
    { name: '华为 Mate 60 Pro', price: 699900, cover: 'https://picsum.photos/seed/huawei/400/400', description: '华为 Mate 60 Pro 512GB', stock: 50, categoryId: categories[0].id },
    { name: 'MacBook Pro 14', price: 1499900, cover: 'https://picsum.photos/seed/macbook/400/400', description: 'Apple MacBook Pro 14 M3 Pro', stock: 30, categoryId: categories[1].id },
    { name: 'ThinkPad X1 Carbon', price: 999900, cover: 'https://picsum.photos/seed/thinkpad/400/400', description: '联想 ThinkPad X1 Carbon Gen 11', stock: 20, categoryId: categories[1].id },
    { name: '戴森吸尘器 V15', price: 499900, cover: 'https://picsum.photos/seed/dyson/400/400', description: 'Dyson V15 Detect 无绳吸尘器', stock: 60, categoryId: categories[2].id },
    { name: '小米电视 65寸', price: 299900, cover: 'https://picsum.photos/seed/tv/400/400', description: '小米电视 ES65 4K 超高清', stock: 40, categoryId: categories[2].id },
    { name: 'Nike Air Max', price: 89900, cover: 'https://picsum.photos/seed/nike/400/400', description: 'Nike Air Max 270 运动鞋', stock: 200, categoryId: categories[3].id },
    { name: '优衣库羽绒服', price: 59900, cover: 'https://picsum.photos/seed/uniqlo/400/400', description: '优衣库 轻薄羽绒服 男款', stock: 150, categoryId: categories[3].id },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  console.log('Seed data created successfully');
  console.log(`  - ${categories.length} categories`);
  console.log(`  - ${products.length} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
