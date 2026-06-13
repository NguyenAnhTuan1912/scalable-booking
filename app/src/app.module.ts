import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

// Import common/constants
import { QUEUE_DICT } from './common/constants/queue';

// Import common/services
import { PrismaService } from './common/services/prisma.service';

// Import controllers
import { AppController } from './app.controller';

// Import modules
import { ProgramsModule } from './modules/programs/programs.module';
import { UsersModule } from './modules/users/users.module';

// Import from queues
import { TicketConsumer } from './queues/ticket-processing/ticket-processing.consumer';

// Import services
import { AppService } from './app.service';
import { RedisModule } from './modules/redis/redis.module';

@Module({
  imports: [
    ProgramsModule,
    UsersModule,
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
      defaultJobOptions: {
        lifo: false,
      },
    }),
    BullModule.registerQueue({
      name: QUEUE_DICT.TICKET,
    }),
    RedisModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService, TicketConsumer],
})
export class AppModule {}
