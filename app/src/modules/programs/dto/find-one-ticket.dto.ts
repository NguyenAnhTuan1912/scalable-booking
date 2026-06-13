import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class FindOneTicketDto {
  @ApiProperty({
    description: 'ID định danh duy nhất của ticket (UUID hoặc chuỗi string)',
  })
  @IsString()
  @IsNotEmpty()
  id: string;
}

export class GetTicketBookingStatusDto {
  @ApiProperty({
    description: 'ID của người sở hữu vé',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'ID của chương trình',
  })
  @IsUUID()
  programId: string;
}

export class GetTicketBookingStatusResultDto {
  @ApiProperty()
  status: string;
}
