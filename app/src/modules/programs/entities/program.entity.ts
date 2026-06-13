import { ApiProperty } from "@nestjs/swagger";
import { $Enums, Program as PrismaProgram } from "@prisma/client";

export class Program implements PrismaProgram {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  unitPrice: string;

  @ApiProperty()
  unitCode: $Enums.ProgramUnitCost = $Enums.ProgramUnitCost.vnd;
  
  @ApiProperty()
  ticketCount: number;
  
  @ApiProperty()
  status: $Enums.ProgramStatus = $Enums.ProgramStatus.PLANNED;
  
  @ApiProperty()
  ticketPerUser: number = 2;
  
  @ApiProperty()
  startOrderAt: Date;

  @ApiProperty()
  endOrderAt: Date;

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

  constructor(partial: Partial<Program>) {
    Object.assign(this, partial);
  }
}
