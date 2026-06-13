import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class FindOneUserDto {
  @ApiProperty({
    description:
      'ID định danh duy nhất của user (UUID hoặc chuỗi string)',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  id: string;
}
