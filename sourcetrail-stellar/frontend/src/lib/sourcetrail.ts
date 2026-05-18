import { signTransaction } from "@stellar/freighter-api";
import * as SourceTrail from "sourcetrail";

export type TrailItem = SourceTrail.TrailItem;

export const RPC_URL =
  import.meta.env.VITE_SOROBAN_RPC_URL ?? "https://soroban-testnet.stellar.org";

export const CONTRACT_ID = SourceTrail.networks.testnet.contractId;
export const NETWORK_PASSPHRASE = SourceTrail.networks.testnet.networkPassphrase;

export function createSourceTrailClient(publicKey?: string) {
  return new SourceTrail.Client({
    ...SourceTrail.networks.testnet,
    rpcUrl: RPC_URL,
    publicKey,
    signTransaction: (
      xdr: string,
      options?: { networkPassphrase?: string; address?: string },
    ) =>
      signTransaction(xdr, {
        ...options,
        address: publicKey,
        networkPassphrase: NETWORK_PASSPHRASE,
      }),
  });
}

