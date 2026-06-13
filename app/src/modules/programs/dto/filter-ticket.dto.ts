import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { $Enums } from '@prisma/client';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';

// Import common/dtos
import {
  CursorPagedReqQueryDto,
  CursorResBodyMetaDto,
} from 'src/common/dtos/pagination.dto';

// Import entities
import { Ticket } from '../entities/ticket.entity';

export class FilterTicketDto extends CursorPagedReqQueryDto {
  @ApiProperty({
    description: 'ID của người sở hữu vé',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'ID của chương trình',
  })
  @IsUUID()
  programId?: string;

  @ApiPropertyOptional({
    enum: $Enums.TicketStatus,
    description: 'Lọc theo trạng thái',
    default: $Enums.TicketStatus.ORDERED,
  })
  @IsEnum($Enums.TicketStatus)
  @IsOptional()
  status?: $Enums.TicketStatus = $Enums.TicketStatus.ORDERED;
}

export class FilterTicketResultDto {
  @ApiProperty({ type: [Ticket] })
  data: Ticket[];

  @ApiProperty()
  meta: CursorResBodyMetaDto = new CursorResBodyMetaDto();
}
