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
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import {
  FilterProgramDto,
  FilterProgramResultDto,
} from './dto/filter-program.dto';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { GetTicketBookingStatusResultDto } from './dto/find-one-ticket.dto';

// Import services
import { ProgramsService } from './programs.service';

@Controller('programs')
export class ProgramController {
  constructor(private readonly programService: ProgramsService) {}

  @Post()
  async create(@Body() createProgramDto: CreateProgramDto) {
    return await this.programService.create(createProgramDto);
  }

  @Get()
  @ApiOkResponse({
    type: FilterProgramResultDto,
  })
  async findMany(@Query() filter: FilterProgramDto) {
    const programs = await this.programService.findMany(filter || {});
    const result = this.programService.buildFindManyResBody(programs, filter);
    return result;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.programService.findOne({ id });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProgramDto: UpdateProgramDto,
  ) {
    return await this.programService.update({
      where: { id },
      data: updateProgramDto,
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.programService.remove({ id });
  }

  @Get(':id')
  @ApiOkResponse({
    type: GetTicketBookingStatusResultDto,
  })
  async getBookingStatus(@Param('id') id: string, @Query() query: any) {
    return await this.programService.getBookingStatus({
      programId: id,
      userId: query.userId,
    });
  }

  @Post(':id/tickets')
  async orderTicket(@Param('id') id: string, @Body() body: CreateTicketDto) {
    return this.programService.orderTicket(body);
  }

  @Post(':id/tickets/hp')
  async orderTicketHP(@Param('id') id: string, @Body() body: CreateTicketDto) {
    return this.programService.orderTicketHP(body);
  }
}
