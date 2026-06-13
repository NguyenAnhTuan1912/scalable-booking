import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { $Enums } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  IsDateString,
} from 'class-validator';

export class CreateTicketDto {
  @ApiProperty({ description: 'UUID của program' })
  @IsString()
  @IsNotEmpty()
  programId: string;

  @ApiProperty({ description: 'UUID của user' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiPropertyOptional({
    default: 1,
    description: 'Số lượng vé',
  })
  @IsNumber()
  @IsOptional()
  quantity: number = 1;

  @ApiPropertyOptional({
    enum: $Enums.TicketStatus,
    default: $Enums.TicketStatus.ORDERED,
    description: 'Trạng thái của vé',
  })
  @IsEnum($Enums.TicketStatus)
  @IsOptional()
  status?: $Enums.TicketStatus;

  @ApiProperty({
    description: 'ID người tạo (Từ hệ thống auth lấy ra truyền xuống)',
  })
  @IsString()
  @IsNotEmpty()
  createdBy: string;
}
