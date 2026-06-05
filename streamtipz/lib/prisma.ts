// @ts-nocheck
import "dotenv/config"
import { PrismaClient } from "../app/generated/prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: InstanceType<typeof PrismaClient> }

export const prisma = globalForPrisma.prisma || new PrismaClient({
  accelerateUrl: process.env.DATABASE_URL,
})

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
