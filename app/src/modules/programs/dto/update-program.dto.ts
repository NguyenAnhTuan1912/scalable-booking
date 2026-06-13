import { ApiProperty } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsString } from 'class-validator';
import { Exclude } from 'class-transformer';

// Import DTO
import { CreateProgramDto } from './create-program.dto';

export class UpdateProgramDto extends PartialType(CreateProgramDto) {
  @ApiProperty({ description: 'ID người cập nhật' })
  @IsString()
  @IsNotEmpty()
  @Exclude()
  updatedBy: string;
}
