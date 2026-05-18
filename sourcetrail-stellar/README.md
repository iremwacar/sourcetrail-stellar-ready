# SourceTrail Stellar

SourceTrail is a Stellar Soroban dApp for recording product or delivery history on-chain.

## Project Name

- SourceTrail Stellar

## About Me

- name: Your Name
- Building with Stellar Soroban
- Interested in useful blockchain records and transparent product history
- Learning how smart contracts, wallets, and frontends work together
- Creating a project that can be customized for hackathons, workshops, and demo days

## Project Details

SourceTrail lets a user connect a Freighter wallet and create an on-chain record for an item, batch, or delivery. The smart contract stores the item owner, item ID, name, origin, current status, update count, timestamps, and active status. The owner can update the item status as it moves through a process and can archive the record when it should no longer be active. Anyone can look up an owner address and item ID to verify the latest trail.

## Vision

SourceTrail makes product history easier to trust. Small teams, workshops, student projects, and local makers often need a simple way to show where an item came from and what happened to it. Instead of relying only on private spreadsheets, SourceTrail stores a clear record on Stellar Testnet. This can help people learn supply chain transparency, wallet-based ownership, and smart contract storage through one complete app.

## Development Plan

1. Create Soroban storage keys for item records, each owner's item count, and total item count.
2. Add `create_item(owner, item_id, name, origin)` with wallet authorization and duplicate protection.
3. Add `update_status(owner, item_id, status)` and `archive_item(owner, item_id)` for item lifecycle changes.
4. Add read functions: `has_item(owner, item_id)`, `get_item(owner, item_id)`, `get_item_count(owner)`, and `get_total_items()`.
5. Build a React frontend with Freighter wallet connection, item creation, status updates, archive action, and record verification.
6. Test, build, generate TypeScript bindings, deploy to Stellar Testnet, and connect the deployed contract ID to the frontend.

## Smart Contract

Main contract:

```text
contracts/sourcetrail
```

Functions:

```text
create_item(owner: Address, item_id: String, name: String, origin: String) -> u32
update_status(owner: Address, item_id: String, status: String) -> u32
archive_item(owner: Address, item_id: String) -> bool
has_item(owner: Address, item_id: String) -> bool
get_item(owner: Address, item_id: String) -> TrailItem
get_item_count(owner: Address) -> u32
get_total_items() -> u32
```

## Deployed Contract

- Network: Stellar Testnet
- Contract ID: `CBVM5FDGLEU4OCXXHW4BYONAYNMFPFVEDT7ANS3QYYGP4HX5DRM27R2F`
- Explorer: <https://stellar.expert/explorer/testnet/contract/CBVM5FDGLEU4OCXXHW4BYONAYNMFPFVEDT7ANS3QYYGP4HX5DRM27R2F>

## Tech Stack

- Stellar Soroban smart contract
- Rust
- React
- TypeScript
- Vite
- Freighter wallet
- Stellar Testnet

## Installation

Install the Soroban target:

```bash
rustup target add wasm32v1-none
```

Run contract tests:

```bash
cargo test
```

Build the contract:

```bash
stellar contract build
```

Generate TypeScript bindings after deployment:

```bash
stellar contract bindings typescript \
  --network testnet \
  --contract-id sourcetrail \
  --output-dir frontend/packages/sourcetrail
```

Install and build the generated binding:

```bash
cd frontend/packages/sourcetrail
npm install
npm run build
cd ../..
```

Install and run the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open:

```bash
http://localhost:4326
```

## Visual Concept

- Mascot: robot courier
- Setting: bright maker district and logistics hub
- Physical keywords: scanning parcels, drawing trail lines, verifying origins
- Art direction: futuristic happy digital painting with clear product routes, friendly technology, warm workshop lighting, and optimistic Stellar energy

## Useful Links

- Stellar Developer Documentation: <https://developers.stellar.org/docs>
- Freighter Documentation: <https://docs.freighter.app/docs>
- Stellar Chain Explorer: <https://stellar.expert/explorer/testnet>
- Stellar Lab: <https://lab.stellar.org>
