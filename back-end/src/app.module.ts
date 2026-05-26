import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { ProductModule } from './modules/product/product.module';
import { CartModule } from './modules/cart/cart.module';
import { OrderModule } from './modules/order/order.module';
import { PrismaService } from './common/prisma.service';

import { AddressModule } from './modules/address/address.module';

@Module({
  imports: [AuthModule, ProductModule, CartModule, OrderModule, AddressModule],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
