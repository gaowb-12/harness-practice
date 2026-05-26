import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: '用户名', example: 'user1' })
  @IsString()
  @MinLength(3)
  username!: string;

  @ApiProperty({ description: '邮箱', example: 'user1@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ description: '密码', example: 'Password123' })
  @IsString()
  @MinLength(6)
  password!: string;
}
