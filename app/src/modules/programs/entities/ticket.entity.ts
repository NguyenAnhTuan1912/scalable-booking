import { ApiProperty } from "@nestjs/swagger";
import { $Enums, Ticket as PrismaTicket } from "@prisma/client";

export class Ticket implements PrismaTicket {
  @ApiProperty()
  id: string;

  @ApiProperty()
  programId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  status: $Enums.TicketStatus = "ORDERED";

  @ApiProperty()
  createdAt: Date = new Date();

  @ApiProperty()
  createdBy: string;

  @ApiProperty()
  updatedAt: Date | null;

  @ApiProperty()
  updatedBy: string | null;

  @ApiProperty()
  deletedAt: Date | null;

  @ApiProperty()
  deletedBy: string | null;

  constructor(partial: Partial<Ticket>) {
    Object.assign(this, partial);
  }
}