import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { Prisma, $Enums } from '@prisma/client';

// Import common/constants
import { QUEUE_DICT } from 'src/common/constants/queue';

// Import common/errors
import { BadRequestException } from 'src/common/errors/bad-request.exception';
import { InternalServerErrorException } from 'src/common/errors/internal-server-error.exception';

// Import common/services
import { Prisma_BaseService } from 'src/common/abstracts/base-service.abstract';
import { PrismaService } from 'src/common/services/prisma.service';

// Import DTO
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import {
  FilterProgramDto,
  FilterProgramResultDto,
} from './dto/filter-program.dto';
import { FindOneProgramDto } from './dto/find-one-program.dto';
import { CreateTicketDto } from './dto/create-ticket.dto';
import {
  GetTicketBookingStatusDto,
  GetTicketBookingStatusResultDto,
} from './dto/find-one-ticket.dto';

// Import entities
import { Program } from './entities/program.entity';

// Import services
import { TicketRedisService } from '../redis/services/ticket-redis.service';

// Import from queues
import { TicketJobDict } from 'src/queues/ticket-processing/ticket-processing.consumer';

// Import helpers
import { placeTicketOrder } from './helpers/place-ticker-order';

@Injectable()
export class ProgramsService extends Prisma_BaseService<
  Program,
  Prisma.ProgramDelegate,
  FilterProgramDto,
  FindOneProgramDto,
  CreateProgramDto,
  UpdateProgramDto
> {
  constructor(
    private prismaService: PrismaService,
    private ticketRedisService: TicketRedisService,
    @InjectQueue(QUEUE_DICT.TICKET) private ticketQueue: Queue,
  ) {
    super(prismaService.program);
  }

  buildFindManyResBody(
    programs: Program[],
    dto: FilterProgramDto,
  ): FilterProgramResultDto {
    const result = new FilterProgramResultDto();

    if (programs.length > dto.limit) {
      result.meta.cursor = programs[programs.length - 1].id;
    }

    result.data = programs.slice(0, dto.limit);
    result.meta.count = result.data.length;

    return result;
  }

  override buildFindManyQuery(dto: FilterProgramDto) {
    const prismaQuery: Prisma.ProgramFindManyArgs = {
      where: { deletedAt: null },
      orderBy: { id: 'asc' },
      take: dto.limit + 1,
    };

    if (dto.cursor) {
      prismaQuery.cursor = { id: dto.cursor };
    } else if (dto.skip) {
      prismaQuery.skip = dto.skip;
    }

    if (dto.search) {
      prismaQuery.where = {
        ...prismaQuery.where,
        name: { contains: dto.search, mode: 'insensitive' },
      };
    }

    if (dto.status) {
      prismaQuery.where = { ...prismaQuery.where, status: dto.status };
    }

    console.log('FindMany Program Query:', prismaQuery);

    return prismaQuery;
  }

  override buildFindOneQuery(dto: FindOneProgramDto) {
    return {
      where: {
        id: dto.id,
        deletedAt: null,
      },
    };
  }

  async getBookingStatus(params: GetTicketBookingStatusDto) {
    const result = await this.ticketRedisService.getBookingStatus(
      params.userId,
      params.programId,
    );

    return {
      status: result || 'UNKNOWN',
    };
  }

  async orderTicket(params: CreateTicketDto) {
    return await placeTicketOrder({
      prismaService: this.prismaService,
      data: params,
    });
  }

  async orderTicketHP(params: CreateTicketDto) {
    // 1. Check booking status
    // Comment this check for stress test
    // const isLockSuccess = await this.ticketRedisService.tryLockBooking(
    //   params.userId,
    //   params.programId,
    // );
    // if (!isLockSuccess) {
    //   throw new BadRequestException(
    //     'ticket',
    //     "You're have one transaction which being processed, please wait!",
    //   );
    // }

    // 2. Check ticket count in redis
    const remainingSlots = await this.ticketRedisService.decrementTicketCount(
      params.programId,
      params.quantity,
    );

    // Nếu số lượng âm, chứng tỏ đã cháy vé!
    if (remainingSlots < 0) {
      await this.ticketRedisService.incrementTicketCount(
        params.programId,
        params.quantity,
      );
      await this.ticketRedisService.updateBookingStatus(
        params.userId,
        params.programId,
        'FAILED',
      );

      throw new BadRequestException('ticket', 'There are no tickets left');
    }

    // Process in background
    try {
      await this.ticketQueue.add(TicketJobDict.book.name, params);
    } catch (queueError) {
      await this.ticketRedisService.incrementTicketCount(
        params.programId,
        params.quantity,
      );
      await this.ticketRedisService.updateBookingStatus(
        params.userId,
        params.programId,
        'FAILED',
      );
      throw new InternalServerErrorException(
        'ticket',
        'Server is busy, please try again later',
      );
    }

    return {
      status: 'PENDING',
    };
  }
}
