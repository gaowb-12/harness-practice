import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    categoryId?: number;
  }) {
    const { page = 1, pageSize = 10, keyword, categoryId } = query;
    const where: Record<string, unknown> = {};

    if (keyword) {
      where.name = { contains: keyword };
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const [list, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { category: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    const mappedList = list.map((p) => ({
      ...p,
      categoryName: p.category.name,
      category: undefined,
    }));

    return { list: mappedList, total, page, pageSize };
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    return {
      ...product,
      categoryName: product.category.name,
      category: undefined,
    };
  }

  async getCategories() {
    return this.prisma.category.findMany();
  }
}
