import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

function generateOrderNo(): string {
  const now = new Date();
  const date = now.toISOString().replace(/[-:T.]/g, '').slice(0, 14);
  const random = Math.floor(Math.random() * 900000 + 100000);
  return `${date}${random}`;
}

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, data: { addressId: number; cartItemIds: number[] }) {
    const { addressId, cartItemIds } = data;

    // 验证地址
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) {
      throw new BadRequestException('收货地址不存在');
    }

    // 获取购物车选中商品
    const cartItems = await this.prisma.cartItem.findMany({
      where: { id: { in: cartItemIds }, userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      throw new BadRequestException('购物车中没有选中的商品');
    }

    // 检查库存
    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `${item.product.name} 库存不足，当前库存: ${item.product.stock}`,
        );
      }
    }

    // 计算总价 (价格以分为单位)
    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );

    // 事务: 创建订单 + 扣减库存 + 清空购物车选中商品
    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNo: generateOrderNo(),
          userId,
          addressId,
          totalAmount,
          status: 'pending',
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              productCover: item.product.cover,
              price: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // 扣减库存
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // 删除购物车中已下单的商品
      await tx.cartItem.deleteMany({
        where: { id: { in: cartItemIds } },
      });

      return newOrder;
    });

    return order;
  }

  async findAll(
    userId: number,
    query: { page?: number; pageSize?: number; status?: string },
  ) {
    const { page = 1, pageSize = 10, status } = query;
    const where: Record<string, unknown> = { userId };
    if (status) {
      where.status = status;
    }

    const [list, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: { items: true },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { list, total, page, pageSize };
  }

  async findOne(userId: number, orderId: number) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: true,
        address: true,
      },
    });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    return {
      ...order,
      address: `${order.address.province}${order.address.city}${order.address.district} ${order.address.detail}`,
    };
  }

  async cancel(userId: number, orderId: number) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    if (order.status !== 'pending' && order.status !== 'paid') {
      throw new BadRequestException('当前订单状态不可取消');
    }

    // 恢复库存
    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: { status: 'cancelled' },
      });

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    });

    return null;
  }

  async pay(userId: number, orderId: number) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    if (order.status !== 'pending') {
      throw new BadRequestException('当前订单状态不可支付');
    }

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'paid' },
    });

    return null;
  }

  async confirmReceive(userId: number, orderId: number) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    if (order.status !== 'shipped') {
      throw new BadRequestException('当前订单状态不可确认收货');
    }

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'received' },
    });

    return null;
  }
}
