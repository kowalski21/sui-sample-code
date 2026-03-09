import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";

export const getSigner = ({ secretKey }: { secretKey: string }) => {
  const keypair = Ed25519Keypair.fromSecretKey(secretKey);
  return keypair;
};

export const getAddress = ({ secretKey }: { secretKey: string }) => {
  const signer = getSigner({ secretKey });
  return signer.toSuiAddress();
};

export const isValidSuiId = (id: unknown) =>
  typeof id === "string" &&
  id.startsWith("0x") &&
  id.length === 66 && // 2 for '0x' + 64 hex chars
  /^[0-9a-fA-F]+$/.test(id.slice(2));
