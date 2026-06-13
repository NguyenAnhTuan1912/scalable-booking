import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

// Import common/services
import { Prisma_BaseService } from 'src/common/abstracts/base-service.abstract';
import { PrismaService } from 'src/common/services/prisma.service';

// Import DTO
import { CreateTicketDto } from '../dto/create-ticket.dto';
import {
  FilterTicketDto,
  FilterTicketResultDto,
} from '../dto/filter-ticket.dto';
import { FindOneTicketDto } from '../dto/find-one-ticket.dto';

// Import entities
import { Ticket } from '../entities/ticket.entity';

@Injectable()
export class TicketsService extends Prisma_BaseService<
  Ticket,
  Prisma.TicketDelegate,
  FilterTicketDto,
  FindOneTicketDto,
  CreateTicketDto,
  any
> {
  constructor(private prisma: PrismaService) {
    super(prisma.ticket);
  }

  buildFindManyResBody(
    tickets: Ticket[],
    dto: FilterTicketDto,
  ): FilterTicketResultDto {
    const result = new FilterTicketResultDto();

    if (tickets.length > dto.limit) {
      result.meta.cursor = tickets[tickets.length - 1].id;
    }

    result.data = tickets.slice(0, dto.limit);
    result.meta.count = result.data.length;

    return result;
  }

  override buildFindManyQuery(dto: FilterTicketDto) {
    const prismaQuery: Prisma.TicketFindManyArgs = {
      where: { userId: dto.userId, deletedAt: null },
      orderBy: { id: 'asc' },
      take: dto.limit + 1,
    };

    if (dto.cursor) {
      prismaQuery.cursor = { id: dto.cursor };
    } else if (dto.skip) {
      prismaQuery.skip = dto.skip;
    }

    if (dto.status) {
      prismaQuery.where = { ...prismaQuery.where, status: dto.status };
    }

    if (dto.programId) {
      prismaQuery.where = { ...prismaQuery.where, programId: dto.programId };
    }

    return prismaQuery;
  }

  override buildFindOneQuery(dto: FindOneTicketDto) {
    return {
      where: {
        id: dto.id,
        deletedAt: null,
      },
    };
  }
}
