import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CursorPagedReqQueryDto {
  @ApiPropertyOptional({
    default: 10,
    description: 'Số lượng bản ghi tối đa trên một trang',
  })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @IsOptional()
  limit: number = 10;

  @ApiPropertyOptional({
    default: 0,
    description:
      'Số lượng bản ghi bỏ qua (thường dùng kết hợp hoặc bằng 0 ở trang đầu)',
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  skip: number = 0;

  @ApiPropertyOptional({
    description:
      'Con trỏ mã hóa (thường là ID của bản ghi cuối cùng của trang trước)',
  })
  @IsString()
  @IsOptional()
  cursor?: string;
}

export class CursorResBodyMetaDto {
  @ApiProperty()
  @IsNumber()
  count: number = 0;

  @ApiProperty()
  @IsString()
  cursor?: string;
}
