import { Prisma, $Enums } from '@prisma/client';

// Import common/errors
import { NotFoundException } from 'src/common/errors/not-found.exception';
import { BadRequestException } from 'src/common/errors/bad-request.exception';

// Import common/services
import { PrismaService } from "src/common/services/prisma.service";

// Import dtos
import { CreateTicketDto } from "../dto/create-ticket.dto";

// Import entities
import { Ticket } from "../entities/ticket.entity";

export type TPlaceTicketOrderInput = {
  prismaService: PrismaService;
  data: CreateTicketDto;
};

export async function placeTicketOrder(input: TPlaceTicketOrderInput) {
  const { prismaService, data } = input;

  return await prismaService.$transaction(async function (tx) {
    // 1. Check if program exists and its status
    const program = await tx.program.findUnique({
      where: { id: data.programId },
    });

    if (!program) throw new NotFoundException('program');

    if (program.status !== $Enums.ProgramStatus.OPENED)
      throw new BadRequestException(
        'program',
        'This program is not opened yet',
      );

    // 2. Check if user exists
    const user = await tx.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) throw new BadRequestException('user', "User doesn't exist");

    // 3. Check if user reaches ticket count limit of program
    const tickets = await tx.ticket.findMany({
      where: { userId: user.id, programId: program.id },
    });

    if (tickets.length >= program.ticketPerUser)
      throw new BadRequestException(
        'ticket',
        "You cannot buy this program's ticket anymore",
      );

    // 4. Check program's ticket count
    if (program.ticketCount <= 0)
      throw new BadRequestException(
        'program',
        'This program has no more tickets',
      );

    // 5. Write ticket to database
    const { quantity, ...input } = data;

    const newTicket = await tx.ticket.create({
      data: input,
    });

    // 6. Update program ticket count
    await tx.program.update({
      where: {
        id: program.id,
      },
      data: {
        ticketCount: program.ticketCount - 1,
      },
    });

    return new Ticket(newTicket as Partial<Ticket>);
  });
};