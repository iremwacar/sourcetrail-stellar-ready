import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CBVM5FDGLEU4OCXXHW4BYONAYNMFPFVEDT7ANS3QYYGP4HX5DRM27R2F",
  }
} as const

export type DataKey = {tag: "Item", values: readonly [string, string]} | {tag: "ItemCount", values: readonly [string]} | {tag: "TotalItems", values: void};


export interface TrailItem {
  active: boolean;
  created_at: u64;
  item_id: string;
  name: string;
  origin: string;
  owner: string;
  status: string;
  update_count: u32;
  updated_at: u64;
}

export interface Client {
  /**
   * Construct and simulate a get_item transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_item: ({owner, item_id}: {owner: string, item_id: string}, options?: MethodOptions) => Promise<AssembledTransaction<TrailItem>>

  /**
   * Construct and simulate a has_item transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  has_item: ({owner, item_id}: {owner: string, item_id: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a create_item transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  create_item: ({owner, item_id, name, origin}: {owner: string, item_id: string, name: string, origin: string}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a archive_item transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  archive_item: ({owner, item_id}: {owner: string, item_id: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a update_status transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  update_status: ({owner, item_id, status}: {owner: string, item_id: string, status: string}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a get_item_count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_item_count: ({owner}: {owner: string}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a get_total_items transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_total_items: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAAAwAAAAEAAAAAAAAABEl0ZW0AAAACAAAAEwAAABAAAAABAAAAAAAAAAlJdGVtQ291bnQAAAAAAAABAAAAEwAAAAAAAAAAAAAAClRvdGFsSXRlbXMAAA==",
        "AAAAAQAAAAAAAAAAAAAACVRyYWlsSXRlbQAAAAAAAAkAAAAAAAAABmFjdGl2ZQAAAAAAAQAAAAAAAAAKY3JlYXRlZF9hdAAAAAAABgAAAAAAAAAHaXRlbV9pZAAAAAAQAAAAAAAAAARuYW1lAAAAEAAAAAAAAAAGb3JpZ2luAAAAAAAQAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAABnN0YXR1cwAAAAAAEAAAAAAAAAAMdXBkYXRlX2NvdW50AAAABAAAAAAAAAAKdXBkYXRlZF9hdAAAAAAABg==",
        "AAAAAAAAAAAAAAAIZ2V0X2l0ZW0AAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAB2l0ZW1faWQAAAAAEAAAAAEAAAfQAAAACVRyYWlsSXRlbQAAAA==",
        "AAAAAAAAAAAAAAAIaGFzX2l0ZW0AAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAB2l0ZW1faWQAAAAAEAAAAAEAAAAB",
        "AAAAAAAAAAAAAAALY3JlYXRlX2l0ZW0AAAAABAAAAAAAAAAFb3duZXIAAAAAAAATAAAAAAAAAAdpdGVtX2lkAAAAABAAAAAAAAAABG5hbWUAAAAQAAAAAAAAAAZvcmlnaW4AAAAAABAAAAABAAAABA==",
        "AAAAAAAAAAAAAAAMYXJjaGl2ZV9pdGVtAAAAAgAAAAAAAAAFb3duZXIAAAAAAAATAAAAAAAAAAdpdGVtX2lkAAAAABAAAAABAAAAAQ==",
        "AAAAAAAAAAAAAAANdXBkYXRlX3N0YXR1cwAAAAAAAAMAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAHaXRlbV9pZAAAAAAQAAAAAAAAAAZzdGF0dXMAAAAAABAAAAABAAAABA==",
        "AAAAAAAAAAAAAAAOZ2V0X2l0ZW1fY291bnQAAAAAAAEAAAAAAAAABW93bmVyAAAAAAAAEwAAAAEAAAAE",
        "AAAAAAAAAAAAAAAPZ2V0X3RvdGFsX2l0ZW1zAAAAAAAAAAABAAAABA==" ]),
      options
    )
  }
  public readonly fromJSON = {
    get_item: this.txFromJSON<TrailItem>,
        has_item: this.txFromJSON<boolean>,
        create_item: this.txFromJSON<u32>,
        archive_item: this.txFromJSON<boolean>,
        update_status: this.txFromJSON<u32>,
        get_item_count: this.txFromJSON<u32>,
        get_total_items: this.txFromJSON<u32>
  }
}