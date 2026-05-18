import { Buffer } from "buffer";
import { Client as ContractClient, Spec as ContractSpec, } from "@stellar/stellar-sdk/contract";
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
};
export class Client extends ContractClient {
    options;
    static async deploy(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options) {
        return ContractClient.deploy(null, options);
    }
    constructor(options) {
        super(new ContractSpec(["AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAAAwAAAAEAAAAAAAAABEl0ZW0AAAACAAAAEwAAABAAAAABAAAAAAAAAAlJdGVtQ291bnQAAAAAAAABAAAAEwAAAAAAAAAAAAAAClRvdGFsSXRlbXMAAA==",
            "AAAAAQAAAAAAAAAAAAAACVRyYWlsSXRlbQAAAAAAAAkAAAAAAAAABmFjdGl2ZQAAAAAAAQAAAAAAAAAKY3JlYXRlZF9hdAAAAAAABgAAAAAAAAAHaXRlbV9pZAAAAAAQAAAAAAAAAARuYW1lAAAAEAAAAAAAAAAGb3JpZ2luAAAAAAAQAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAABnN0YXR1cwAAAAAAEAAAAAAAAAAMdXBkYXRlX2NvdW50AAAABAAAAAAAAAAKdXBkYXRlZF9hdAAAAAAABg==",
            "AAAAAAAAAAAAAAAIZ2V0X2l0ZW0AAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAB2l0ZW1faWQAAAAAEAAAAAEAAAfQAAAACVRyYWlsSXRlbQAAAA==",
            "AAAAAAAAAAAAAAAIaGFzX2l0ZW0AAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAB2l0ZW1faWQAAAAAEAAAAAEAAAAB",
            "AAAAAAAAAAAAAAALY3JlYXRlX2l0ZW0AAAAABAAAAAAAAAAFb3duZXIAAAAAAAATAAAAAAAAAAdpdGVtX2lkAAAAABAAAAAAAAAABG5hbWUAAAAQAAAAAAAAAAZvcmlnaW4AAAAAABAAAAABAAAABA==",
            "AAAAAAAAAAAAAAAMYXJjaGl2ZV9pdGVtAAAAAgAAAAAAAAAFb3duZXIAAAAAAAATAAAAAAAAAAdpdGVtX2lkAAAAABAAAAABAAAAAQ==",
            "AAAAAAAAAAAAAAANdXBkYXRlX3N0YXR1cwAAAAAAAAMAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAHaXRlbV9pZAAAAAAQAAAAAAAAAAZzdGF0dXMAAAAAABAAAAABAAAABA==",
            "AAAAAAAAAAAAAAAOZ2V0X2l0ZW1fY291bnQAAAAAAAEAAAAAAAAABW93bmVyAAAAAAAAEwAAAAEAAAAE",
            "AAAAAAAAAAAAAAAPZ2V0X3RvdGFsX2l0ZW1zAAAAAAAAAAABAAAABA=="]), options);
        this.options = options;
    }
    fromJSON = {
        get_item: (this.txFromJSON),
        has_item: (this.txFromJSON),
        create_item: (this.txFromJSON),
        archive_item: (this.txFromJSON),
        update_status: (this.txFromJSON),
        get_item_count: (this.txFromJSON),
        get_total_items: (this.txFromJSON)
    };
}
