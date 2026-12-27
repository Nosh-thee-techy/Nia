import type { PrismaClient } from "@/app/generated/prisma/client";

export function getPrisma(): PrismaClient {
  // TODO: construct PrismaClient with the Neon adapter once DATABASE_URL is set.
  throw new Error("TODO: implement getPrisma");
}

export type DatabaseClient = PrismaClient;
