import { IsString, IsOptional, IsBoolean, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ description: '收货人姓名' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiProperty({ description: '手机号' })
  @IsString()
  @MinLength(11)
  @MaxLength(11)
  phone!: string;

  @ApiProperty({ description: '省' })
  @IsString()
  province!: string;

  @ApiProperty({ description: '市' })
  @IsString()
  city!: string;

  @ApiProperty({ description: '区' })
  @IsString()
  district!: string;

  @ApiProperty({ description: '详细地址' })
  @IsString()
  detail!: string;

  @ApiProperty({ description: '是否默认', required: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
