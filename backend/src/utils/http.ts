import { NextFunction, Request, Response } from 'express';
import { PostgrestError } from '@supabase/supabase-js';
import { ZodType } from 'zod';

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/**
 * Wraps async Express route handlers so thrown/rejected errors
 * flow cleanly into the centralized error middleware.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    void fn(req, res, next).catch(next);
  };
}

export function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new HttpError(
      400,
      'Validation failed',
      result.error.flatten().fieldErrors
    );
  }
  return result.data;
}

export function throwIfSupabaseError(
  error: PostgrestError | null,
  notFoundMessage = 'Record not found'
): void {
  if (!error) return;
  if (error.code === 'PGRST116') {
    throw new HttpError(404, notFoundMessage);
  }
  throw new HttpError(500, error.message);
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}
