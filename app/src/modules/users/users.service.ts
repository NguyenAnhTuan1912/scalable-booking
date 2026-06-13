import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

// Import common/services
import { Prisma_BaseService } from 'src/common/abstracts/base-service.abstract';
import { PrismaService } from 'src/common/services/prisma.service';

// Import DTO
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  FilterUserDto,
  FilterUserResultDto,
  GetUserTicketsDto,
} from './dto/filter-user.dto';
import { FindOneUserDto } from './dto/find-one-user.dto';

// Import entities
import { User } from './entities/user.entity';

@Injectable()
export class UsersService extends Prisma_BaseService<
  User,
  Prisma.UserDelegate,
  FilterUserDto,
  FindOneUserDto,
  CreateUserDto,
  UpdateUserDto
> {
  constructor(private prisma: PrismaService) {
    super(prisma.user);
  }

  buildFindManyResBody(users: User[], dto: FilterUserDto): FilterUserResultDto {
    const result = new FilterUserResultDto();

    if (users.length > dto.limit) {
      result.meta.cursor = users[users.length - 1].id;
    }

    result.data = users.slice(0, dto.limit);
    result.meta.count = result.data.length;

    return result;
  }

  override buildFindManyQuery(dto: FilterUserDto) {
    const prismaQuery: Prisma.UserFindManyArgs = {
      where: { deletedAt: null },
      orderBy: { id: 'asc' },
      take: dto.limit + 1,
    };

    if (dto.cursor) {
      prismaQuery.cursor = { id: dto.cursor };
    } else if (dto.skip) {
      prismaQuery.skip = dto.skip;
    }

    if (dto.fullName) {
      prismaQuery.where = {
        ...prismaQuery.where,
        fullName: { contains: dto.fullName, mode: 'insensitive' },
      };
    }

    return prismaQuery;
  }

  override buildFindOneQuery(dto: FindOneUserDto) {
    return {
      where: {
        id: dto.id,
        deletedAt: null,
      },
    };
  }

  async getUserTickets(dto: GetUserTicketsDto) {
    const where: any = {
      userId: dto.userId,
    };

    if (dto.programId) {
      where.programId = dto.programId;
    }

    return this.prisma.ticket.findMany({
      where,
    });
  }
}
