import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';

// Import dtos
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FilterUserDto, FilterUserResultDto } from './dto/filter-user.dto';

// Import services
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    return await this.userService.create(createUserDto);
  }

  @Get()
  @ApiOkResponse({
    type: FilterUserResultDto,
  })
  async findMany(@Query() filter: FilterUserDto) {
    const users = await this.userService.findMany(filter || {});
    const result = this.userService.buildFindManyResBody(users, filter);
    return result;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.userService.findOne({ id });
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return await this.userService.update({
      where: { id },
      data: updateUserDto,
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.userService.remove({ id });
  }

  @Get(':id/tickets')
  async getTickets(@Param('id') id: string, @Query() query: any) {
    return await this.userService.getUserTickets({
      userId: id,
      programId: query.programId,
    });
  }
}
