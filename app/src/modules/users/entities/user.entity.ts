import { ApiProperty } from '@nestjs/swagger';
import { User as PrismaUser } from '@prisma/client';

export class User implements PrismaUser {
  @ApiProperty()
  id: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  createdBy: string | null;

  @ApiProperty()
  updatedAt: Date | null;

  @ApiProperty()
  updatedBy: string | null;

  @ApiProperty()
  deletedAt: Date | null;

  @ApiProperty()
  deletedBy: string | null;
}
