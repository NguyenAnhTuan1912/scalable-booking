import { Module } from '@nestjs/common';

// Import common/services
import { PrismaService } from 'src/common/services/prisma.service';

// Import controllers
import { UsersController } from './users.controller';

// Import services
import { UsersService } from './users.service';
import { TicketsService } from '../programs/tickets/tickets.service';

@Module({
  controllers: [UsersController],
  providers: [PrismaService, UsersService, TicketsService],
})
export class UsersModule {}
