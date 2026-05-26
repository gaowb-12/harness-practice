import { IsArray, IsInt, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ description: '收货地址ID' })
  @IsInt()
  addressId!: number;

  @ApiProperty({ description: '购物车项ID数组' })
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  cartItemIds!: number[];
}
