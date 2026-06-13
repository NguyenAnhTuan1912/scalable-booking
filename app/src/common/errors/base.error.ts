export class BaseError extends Error {
  public code?: string;
  public timestamp: Date;

  constructor(msg: string, code?: string) {
    super(msg);
    this.code = code || "SERVER_ERROR";
    this.timestamp = new Date();
  }
}
