import { BaseError } from './base.error';

export class BuiltTime_NotImplementedError extends BaseError {
  constructor(msg: string) {
    super(msg, 'BUILT-TIME_NOT_IMPLEMENTED');
  }
}
