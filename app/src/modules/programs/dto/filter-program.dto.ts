import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { $Enums } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

// Import common/dtos
import {
  CursorPagedReqQueryDto,
  CursorResBodyMetaDto,
} from 'src/common/dtos/pagination.dto';

// Import entities
import { Program } from '../entities/program.entity';

export class FilterProgramDto extends CursorPagedReqQueryDto {
  @ApiPropertyOptional({
    description: 'Từ khóa tìm kiếm theo tên chương trình',
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    enum: $Enums.ProgramStatus,
    description: 'Lọc theo trạng thái',
    default: $Enums.ProgramStatus.OPENED
  })
  @IsEnum($Enums.ProgramStatus)
  @IsOptional()
  status?: $Enums.ProgramStatus = $Enums.ProgramStatus.OPENED;
}

export class FilterProgramResultDto {
  @ApiProperty({ type: [Program] })
  data: Program[];

  @ApiProperty()
  meta: CursorResBodyMetaDto = new CursorResBodyMetaDto();
}
