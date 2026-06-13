import { HttpException, HttpStatus } from '@nestjs/common';

export class NotFoundException extends HttpException {
  constructor(entityName: string, msg: string = 'Entity Not Found') {
    super(
      {
        status: HttpStatus.NOT_FOUND,
        error: msg,
        code: `NOT_FOUND_${entityName.toUpperCase()}`,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
