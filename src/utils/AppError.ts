export class AppError extends Error {
  public readonly statusCode: number;
  public readonly fieldsError?: Record<string, string[]> | undefined;

  constructor({
    statusCode,
    message,
    fieldsError,
  }: {
    statusCode: number;
    message: string;
    fieldsError?: Record<string, string[]>;
  }) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.fieldsError = fieldsError;

    Error.captureStackTrace(this, AppError)
  }
}
