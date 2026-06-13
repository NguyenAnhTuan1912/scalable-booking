import { Controller, Get, Post, Body } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

// Import common/constants
import { QUEUE_DICT } from './common/constants/queue';

// Import common/dtos
import { TestJobDto } from './common/dtos/test-job.dto';

// Import services
import { AppService } from './app.service';

// Import from queues
import { TicketJobDict } from './queues/ticket-processing/ticket-processing.consumer';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @InjectQueue(QUEUE_DICT.TICKET) private ticketQueue: Queue,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('/queue')
  async testQueue(@Body() body: TestJobDto) {
    const job = await this.ticketQueue.add(TicketJobDict.test.name, body);
    return job.asJSON();
  }
}
