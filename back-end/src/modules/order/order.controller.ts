import {
  Controller, Get, Post, Put, Body, Param, Query,
  ParseIntPipe, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: '创建订单' })
  create(
    @CurrentUser('id') userId: number,
    @Body() body: CreateOrderDto,
  ) {
    return this.orderService.create(userId, body);
  }

  @Get()
  @ApiOperation({ summary: '获取订单列表' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(
    @CurrentUser('id') userId: number,
    @Query('page') page?: string,
    @Query('status') status?: string,
  ) {
    return this.orderService.findAll(userId, {
      page: page ? parseInt(page) : undefined,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取订单详情' })
  findOne(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.findOne(userId, id);
  }

  @Put(':id/pay')
  @ApiOperation({ summary: '支付订单(模拟)' })
  pay(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.pay(userId, id);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: '取消订单' })
  cancel(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.cancel(userId, id);
  }

  @Put(':id/receive')
  @ApiOperation({ summary: '确认收货' })
  confirmReceive(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.confirmReceive(userId, id);
  }
}
