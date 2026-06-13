import { ApiProperty } from '@nestjs/swagger';
import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { Exclude } from 'class-transformer';

// Import DTO
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiProperty({ description: 'ID người cập nhật' })
  @IsString()
  @IsNotEmpty()
  @Exclude()
  updatedBy: string;
}
