import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './migrations/schema';
import * as relations from './migrations/relations';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:CatCat2Cat@localhost:5432/k';

// Disable prefetch as it is not supported for "Transaction" pool mode if used later
const client = postgres(connectionString, { prepare: false });
export const db = drizzle(client, { schema: { ...schema, ...relations } });
export { client };
export * from './migrations/schema';
export * from './migrations/relations';
