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
import { Exclude } from 'class-transformer';

export class CreateProgramDto {
  @ApiProperty({ description: 'Tên chương trình' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Mô tả chi tiết chương trình' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Đơn giá dạng chuỗi (ví dụ: "500000")' })
  @IsString()
  @IsNotEmpty()
  unitPrice: string;

  @ApiPropertyOptional({
    enum: $Enums.ProgramUnitCost,
    default: $Enums.ProgramUnitCost.vnd,
    description: 'Đơn vị tiền tệ',
  })
  @IsEnum($Enums.ProgramUnitCost)
  @IsOptional()
  unitCode?: $Enums.ProgramUnitCost;

  @ApiProperty({ description: 'Tổng số lượng vé phát hành' })
  @IsNumber()
  @Min(1)
  ticketCount: number;

  @ApiPropertyOptional({
    enum: $Enums.ProgramStatus,
    default: $Enums.ProgramStatus.PLANNED,
    description: 'Trạng thái chương trình',
  })
  @IsEnum($Enums.ProgramStatus)
  @IsOptional()
  status?: $Enums.ProgramStatus;

  @ApiPropertyOptional({
    default: 2,
    description: 'Số lượng vé tối đa mỗi user được mua',
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  ticketPerUser?: number;

  @ApiProperty({ description: 'Thời gian bắt đầu mở bán vé (ISO Date String)' })
  @IsDateString()
  @IsNotEmpty()
  startOrderAt: Date;

  @ApiProperty({ description: 'Thời gian kết thúc bán vé (ISO Date String)' })
  @IsDateString()
  @IsNotEmpty()
  endOrderAt: Date;

  @IsString()
  @IsNotEmpty()
  @Exclude()
  createdBy: string;
}
