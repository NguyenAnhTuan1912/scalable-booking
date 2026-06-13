import { ApiProperty } from "@nestjs/swagger";

export class TestJobDto {
  @ApiProperty()
  name: string;
}