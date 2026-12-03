
import { PrismaClient } from "../generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { readFileSync } from "node:fs";

const ca = readFileSync(
  new URL("../prod-ca-2021.crt", import.meta.url),
  "utf8"
);

const databaseUrl = new URL(process.env.DATABASE_URL);
databaseUrl.searchParams.delete("sslmode");

const adapter = new PrismaPg({
  connectionString: databaseUrl.toString(),
  ssl: {
    ca,
    rejectUnauthorized: true,
  },
});

const prisma = new PrismaClient({ adapter });

export function isDatabaseConfigured() {
  const connectionUrl = process.env.DATABASE_URL || "";
  return connectionUrl.length > 0 &&
    !connectionUrl.includes("[YOUR-PASSWORD]") &&
    !connectionUrl.includes("[YOUR-DATABASE-PASSWORD]") &&
    !connectionUrl.includes("[2007]");
}

export default prisma;
