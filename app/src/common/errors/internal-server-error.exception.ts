import { HttpException, HttpStatus } from '@nestjs/common';

export class InternalServerErrorException extends HttpException {
  constructor(entityName: string, msg: string = 'Bad Request') {
    super(
      {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        error: msg,
        code: `INTERNAL_SERVER_ERROR_${entityName.toUpperCase()}`,
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
