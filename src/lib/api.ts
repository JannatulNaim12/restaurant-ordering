import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function errorResponse(
  message: string,
  status = 400,
  details?: unknown,
) {
  return NextResponse.json({ error: message, details }, { status });
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return errorResponse("Validation failed.", 422, error.flatten());
  }

  if (
    error instanceof Error &&
    (error.message.includes("DATABASE_URL") ||
      error.name === "PrismaClientInitializationError" ||
      error.message.includes("Authentication failed against database server") ||
      error.message.includes("Can't reach database server"))
  ) {
    return errorResponse(
      "Database connection failed. Check DATABASE_URL, start PostgreSQL, then run migrations and seed data.",
      503,
    );
  }

  console.error(error);
  return errorResponse("Something went wrong.", 500);
}

export function unauthorized() {
  return errorResponse("Authentication required.", 401);
}

export function forbidden() {
  return errorResponse("Admin access required.", 403);
}
