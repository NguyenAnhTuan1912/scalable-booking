import { Module, Global } from '@nestjs/common';

// Import services
import { TicketRedisService } from './services/ticket-redis.service';

@Global()
@Module({
  providers: [TicketRedisService],
  exports: [TicketRedisService],
})
export class RedisModule {}
