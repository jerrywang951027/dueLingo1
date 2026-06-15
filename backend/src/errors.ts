import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode = 500,
    public details?: unknown
  ) {
    super(message);
  }
}

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    response.status(400).json({
      error: "Invalid request payload.",
      details: error.flatten()
    });
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: error.message,
      details: error.details
    });
    return;
  }

  console.error(error);
  response.status(500).json({ error: "Internal server error." });
}

export function asyncHandler<TRequest extends Request, TResponse extends Response>(
  handler: (request: TRequest, response: TResponse) => Promise<void>
) {
  return (request: TRequest, response: TResponse, next: NextFunction) => {
    handler(request, response).catch(next);
  };
}
