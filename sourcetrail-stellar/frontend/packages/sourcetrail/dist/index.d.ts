import { Buffer } from "buffer";
import { AssembledTransaction, Client as ContractClient, ClientOptions as ContractClientOptions, MethodOptions } from "@stellar/stellar-sdk/contract";
import type { u32, u64 } from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";
export declare const networks: {
    readonly testnet: {
        readonly networkPassphrase: "Test SDF Network ; September 2015";
        readonly contractId: "CBVM5FDGLEU4OCXXHW4BYONAYNMFPFVEDT7ANS3QYYGP4HX5DRM27R2F";
    };
};
export type DataKey = {
    tag: "Item";
    values: readonly [string, string];
} | {
    tag: "ItemCount";
    values: readonly [string];
} | {
    tag: "TotalItems";
    values: void;
};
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
    get_item: ({ owner, item_id }: {
        owner: string;
        item_id: string;
    }, options?: MethodOptions) => Promise<AssembledTransaction<TrailItem>>;
    /**
     * Construct and simulate a has_item transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     */
    has_item: ({ owner, item_id }: {
        owner: string;
        item_id: string;
    }, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>;
    /**
     * Construct and simulate a create_item transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     */
    create_item: ({ owner, item_id, name, origin }: {
        owner: string;
        item_id: string;
        name: string;
        origin: string;
    }, options?: MethodOptions) => Promise<AssembledTransaction<u32>>;
    /**
     * Construct and simulate a archive_item transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     */
    archive_item: ({ owner, item_id }: {
        owner: string;
        item_id: string;
    }, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>;
    /**
     * Construct and simulate a update_status transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     */
    update_status: ({ owner, item_id, status }: {
        owner: string;
        item_id: string;
        status: string;
    }, options?: MethodOptions) => Promise<AssembledTransaction<u32>>;
    /**
     * Construct and simulate a get_item_count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     */
    get_item_count: ({ owner }: {
        owner: string;
    }, options?: MethodOptions) => Promise<AssembledTransaction<u32>>;
    /**
     * Construct and simulate a get_total_items transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     */
    get_total_items: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>;
}
export declare class Client extends ContractClient {
    readonly options: ContractClientOptions;
    static deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions & Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
    }): Promise<AssembledTransaction<T>>;
    constructor(options: ContractClientOptions);
    readonly fromJSON: {
        get_item: (json: string) => AssembledTransaction<TrailItem>;
        has_item: (json: string) => AssembledTransaction<boolean>;
        create_item: (json: string) => AssembledTransaction<number>;
        archive_item: (json: string) => AssembledTransaction<boolean>;
        update_status: (json: string) => AssembledTransaction<number>;
        get_item_count: (json: string) => AssembledTransaction<number>;
        get_total_items: (json: string) => AssembledTransaction<number>;
    };
}
