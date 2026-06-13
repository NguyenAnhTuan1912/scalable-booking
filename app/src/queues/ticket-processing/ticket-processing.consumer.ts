import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { $Enums } from '@prisma/client';

// Import common/constants
import { QUEUE_DICT } from 'src/common/constants/queue';

// Import common/services
import { PrismaService } from 'src/common/services/prisma.service';

// Import entities
import { Ticket } from 'src/modules/programs/entities/ticket.entity';

// Import services
import { TicketRedisService } from 'src/modules/redis/services/ticket-redis.service';

// Import helpers
import { placeTicketOrder } from 'src/modules/programs/helpers/place-ticker-order';

export type TTicketHandleInput = {
  prismaService: PrismaService;
  ticketRedisService: TicketRedisService;
  job: Job;
  token?: string;
};

export type TTicketJob = {
  name: string;
  handle(input: TTicketHandleInput): Promise<any>;
};

export const TicketJobDict = {
  test: {
    name: 'test',
    async handle(input: TTicketHandleInput) {
      console.log('Hello world! Queue Job Test:', input.job.data);
    },
  },
  book: {
    name: 'book',
    async handle(input: TTicketHandleInput): Promise<Ticket> {
      const data = input.job.data;

      const ticket = await placeTicketOrder({
        prismaService: input.prismaService,
        data,
      });

      input.ticketRedisService.updateBookingStatus(
        data.userId,
        data.programId,
        'PROCCESSED',
        3000,
      );

      return ticket;
    },
  },
} satisfies Record<string, TTicketJob>;

@Processor(QUEUE_DICT.TICKET)
export class TicketConsumer extends WorkerHost {
  constructor(
    private prismaService: PrismaService,
    private ticketRedisService: TicketRedisService,
  ) {
    super();
  }

  async process(job: Job, token?: string): Promise<any> {
    await TicketJobDict[job.name].handle({
      prismaService: this.prismaService,
      ticketRedisService: this.ticketRedisService,
      job,
      token,
    });

    return {};
  }
}
