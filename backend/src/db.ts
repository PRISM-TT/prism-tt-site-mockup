import { Pool, type PoolClient, type QueryResultRow } from "pg";
export interface Connection {
  query<T extends QueryResultRow = QueryResultRow>(
    sql: string,
    values?: unknown[],
  ): Promise<{ rows: T[]; rowCount?: number | null }>;
}
export interface Database extends Connection {
  transaction<T>(fn: (c: Connection) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}
export function database(url: string): Database {
  const pool = new Pool({
    connectionString: url,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });
  const initialized = new WeakSet<PoolClient>();
  pool.on("error", () => console.error("Database connection lost"));
  async function acquire() {
    const c = await pool.connect();
    try {
      if (!initialized.has(c)) {
        // Supavisor session pooling may ignore PostgreSQL startup options.
        // Initialize explicitly before any application SQL reaches the connection.
        await c.query("SET ROLE triad_runtime");
        await c.query("SET statement_timeout = '10s'");
        await c.query("SET idle_in_transaction_session_timeout = '15s'");
        initialized.add(c);
      }
      return c;
    } catch (error) {
      // Never put a connection that failed role setup back into the pool.
      c.release(
        error instanceof Error ? error : new Error("Database setup failed"),
      );
      throw error;
    }
  }
  return {
    query: async (s, v) => {
      const c = await acquire();
      try {
        return await c.query(s, v);
      } finally {
        c.release();
      }
    },
    transaction: async (fn) => {
      const c = await acquire();
      try {
        await c.query("BEGIN");
        const result = await fn(c);
        await c.query("COMMIT");
        return result;
      } catch (e) {
        await c.query("ROLLBACK");
        throw e;
      } finally {
        c.release();
      }
    },
    close: () => pool.end(),
  };
}
