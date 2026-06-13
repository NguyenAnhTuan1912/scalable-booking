import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

// Import common/constants
import { QUEUE_DICT } from 'src/common/constants/queue';

// Import common/services
import { PrismaService } from 'src/common/services/prisma.service';

// Import controllers
import { ProgramController } from './programs.controller';

// Import services
import { ProgramsService } from './programs.service';
import { TicketsService } from './tickets/tickets.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: QUEUE_DICT.TICKET,
    }),
  ],
  controllers: [ProgramController],
  providers: [PrismaService, ProgramsService, TicketsService],
})
export class ProgramsModule {}
