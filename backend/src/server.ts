import { loadConfig } from "./config";
import { database } from "./db";
import { createApp } from "./app";
import { dummyDelivery, unconfiguredDelivery } from "./delivery";
const config = loadConfig();
const db = database(config.DATABASE_URL);
const delivery =
  config.OTP_DELIVERY_MODE === "dummy" ? dummyDelivery : unconfiguredDelivery;
const server = createApp(config, db, delivery).listen(config.PORT, () =>
  console.log(`Triad API listening on port ${config.PORT}`),
);
let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  const deadline = setTimeout(() => {
    server.closeAllConnections();
    process.exit(1);
  }, 10000);
  deadline.unref();
  server.close(async () => {
    await db.close();
    clearTimeout(deadline);
    process.exit(0);
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
