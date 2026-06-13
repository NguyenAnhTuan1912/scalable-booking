import { HttpException, HttpStatus } from '@nestjs/common';

export class BadRequestException extends HttpException {
  constructor(entityName: string, msg: string = 'Bad Request') {
    super(
      {
        status: HttpStatus.BAD_REQUEST,
        error: msg,
        code: `BAD_REQUEST_${entityName.toUpperCase()}`,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
