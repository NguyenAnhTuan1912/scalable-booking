import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { $Enums } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

// Import common/dtos
import {
  CursorPagedReqQueryDto,
  CursorResBodyMetaDto,
} from 'src/common/dtos/pagination.dto';

// Import entities
import { User } from '../entities/user.entity';

export class FilterUserDto extends CursorPagedReqQueryDto {
  @ApiPropertyOptional({
    description: 'Tìm kiếm theo tên của user',
  })
  @IsString()
  @IsOptional()
  fullName?: string;
}

export class FilterUserResultDto {
  @ApiProperty({ type: [User] })
  data: User[];

  @ApiProperty()
  meta: CursorResBodyMetaDto = new CursorResBodyMetaDto();
}

export class GetUserTicketsDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  @IsOptional()
  programId?: string;
}
