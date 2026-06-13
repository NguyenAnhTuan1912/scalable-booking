import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class FindOneProgramDto {
  @ApiProperty({
    description:
      'ID định danh duy nhất của chương trình (UUID hoặc chuỗi string)',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  id: string;
}
