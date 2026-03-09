import { getFullnodeUrl, SuiClient } from "@mysten/sui/client";
import { getFaucetHost, requestSuiFromFaucetV2 } from "@mysten/sui/faucet";
import { MIST_PER_SUI } from "@mysten/sui/utils";
import { suiClient } from "./client";
import { Transaction } from "@mysten/sui/transactions";
import { ENV } from "./env";
import { getSigner } from "./helpers/utils";

const newSuit = async (message: string, senderSecretKey: string) => {
  const tx = new Transaction();
  tx.moveCall({
    target: `${ENV.PACKAGE_ID}::suit::create_suit`,
    arguments: [tx.pure.string(message), tx.object("0x6")],
  });
  return suiClient.signAndExecuteTransaction({
    transaction: tx,
    signer: getSigner({ secretKey: senderSecretKey }),
    options: {
      showEffects: true,
      showBalanceChanges: true,
      showObjectChanges: true,
      showEvents: true,
    },
  });
};

const txResponse = await newSuit("Timing", ENV.SENDER_PRIVATE_KEY);
console.log(txResponse);

// const readSUIObjects = async () => {
//     const txResponse = await suiClient.queryEvents({
//         query:{}
//     })
// }
