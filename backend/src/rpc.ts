import { SuiGrpcClient } from "@mysten/sui/grpc";
import { bcs } from "@mysten/sui/bcs";
import { ENV } from "./env";
import db from "./database";
const grpcClient = new SuiGrpcClient({
  network: "devnet",
  baseUrl: ENV.SUI_NETWORK,
});

const FULL_EVENT_NAME = ENV.PACKAGE_ID + "::" + ENV.MODULE_NAME + "::" + "SuitCreated";

// Define the BCS structure for the SuitCreated event
const SuitCreated = bcs.struct("SuitCreated", {
  suit_id: bcs.Address,
  text: bcs.string(),
  owner: bcs.Address,
  timestamp: bcs.u64(),
});

export const decodeBcsEvent = (event: any): any => {
  const eventValue = event.contents.value;
  // Convert object with numeric keys to Uint8Array
  const bytes = new Uint8Array(Object.values(eventValue).map((v) => Number(v)));
  const decoded = SuitCreated.parse(bytes);
  return {
    suit_id: decoded.suit_id,
    text: decoded.text.toString(),
    owner: decoded.owner,
    timestamp: decoded.timestamp,
  };
};

const processCheckpoint = async (response: any): Promise<void> => {
  const checkpoint = response.checkpoint;
  if (!checkpoint) return;
  if (!checkpoint.transactions || checkpoint.transactions.length === 0) return;

  for (const transaction of checkpoint.transactions) {
    if (!transaction.events?.events || transaction.events.events.length === 0) continue;
    for (const event of transaction.events.events) {
      try {
        if (FULL_EVENT_NAME !== event.eventType) continue;
        console.log("Event Data:", decodeBcsEvent(event));
        const data = decodeBcsEvent(event);
        await db.table("post_events").insert({
          suit_id: data.suit_id,
          text: data.text,
          owner: data.owner,
          timestamp: Number(data.timestamp),
        });
      } catch (error) {
        console.error("Error while parsing event:", error);
      }
    }
  }
};

// --- Resilient streaming with auto-reconnect ---
let lastCursor: string | undefined = undefined;

const subscribeCheckpoints = async () => {
  while (true) {
    try {
      const stream = grpcClient.subscriptionService.subscribeCheckpoints({
        cursor: lastCursor,
        readMask: {
          paths: [
            // "sequenceNumber",
            // "digest",
            // "transactions.digest",
            "transactions.events",
            // "transactions.timestamp",
          ],
        },
      });
      console.log("Subscribed to checkpoint stream...", lastCursor ? `(resuming from ${lastCursor})` : "");

      for await (const response of stream.responses) {
        lastCursor = response.cursor; // Save cursor to resume if needed
        try {
          await processCheckpoint(response);
        } catch (error) {
          console.log("Error while processing checkpoint:", error);
        }
      }
      // If the stream ends naturally, break the loop
      break;
    } catch (error) {
      console.error("Stream error:", error);
      // Wait a bit before reconnecting
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log("Reconnecting to checkpoint stream...");
    }
  }
};

await subscribeCheckpoints();
