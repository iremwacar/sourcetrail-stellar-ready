import {
  Archive,
  BadgeCheck,
  Boxes,
  CheckCircle2,
  ExternalLink,
  Loader2,
  PackagePlus,
  RefreshCw,
  Route,
  ScanSearch,
  ShieldCheck,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import {
  getAddress,
  getNetworkDetails,
  isConnected,
  requestAccess,
} from "@stellar/freighter-api";
import {
  CONTRACT_ID,
  createSourceTrailClient,
  NETWORK_PASSPHRASE,
} from "./lib/sourcetrail";
import type { TrailItem } from "./lib/sourcetrail";

const explorerUrl = `https://stellar.expert/explorer/testnet/contract/${CONTRACT_ID}`;
const labUrl = `https://lab.stellar.org/r/testnet/contract/${CONTRACT_ID}`;

function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

function readError(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Unexpected error.";
}

function isAccountMissing(error: unknown) {
  return readError(error).toLowerCase().includes("account not found");
}

async function fundTestnetAccount(publicKey: string) {
  const response = await fetch(`https://friendbot.stellar.org?addr=${publicKey}`);
  if (!response.ok) {
    throw new Error("Testnet funding failed. Please try Friendbot manually.");
  }
}

function formatDate(timestamp: number | bigint) {
  const seconds = Number(timestamp);
  if (!seconds) return "-";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(seconds * 1000));
}

function isRealItem(item: TrailItem | null) {
  return Boolean(item && item.created_at);
}

export default function App() {
  const [address, setAddress] = useState("");
  const [network, setNetwork] = useState("TESTNET");
  const [itemId, setItemId] = useState("batch-001");
  const [name, setName] = useState("Solar Charger Kit");
  const [origin, setOrigin] = useState("Izmir Workshop");
  const [nextStatus, setNextStatus] = useState("Packed for delivery");
  const [lookupOwner, setLookupOwner] = useState("");
  const [lookupItemId, setLookupItemId] = useState("batch-001");
  const [itemCount, setItemCount] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [activeItem, setActiveItem] = useState<TrailItem | null>(null);
  const [recordActive, setRecordActive] = useState<boolean | null>(null);
  const [status, setStatus] = useState("Connect Freighter to start");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const connected = Boolean(address);
  const client = useMemo(() => createSourceTrailClient(address), [address]);
  const walletLabel = connected ? shortAddress(address) : "Not connected";
  const canWrite = connected && !isBusy;
  const verifiedLabel =
    recordActive === null ? "Not checked" : recordActive ? "Active" : "Inactive";
  const timeline = [
    {
      label: "Registered",
      value: activeItem ? formatDate(activeItem.created_at) : "-",
      done: isRealItem(activeItem),
    },
    {
      label: "Updated",
      value: activeItem ? formatDate(activeItem.updated_at) : "-",
      done: Boolean(activeItem && activeItem.created_at && Number(activeItem.update_count) > 0),
    },
    {
      label: "Status",
      value: activeItem?.status ?? "No record",
      done: recordActive === true,
    },
  ];

  const refreshStats = useCallback(
    async (walletAddress = address) => {
      const networkDetails = await getNetworkDetails();
      if ("error" in networkDetails && networkDetails.error) {
        throw new Error(String(networkDetails.error));
      }
      if (networkDetails.networkPassphrase !== NETWORK_PASSPHRASE) {
        throw new Error("Please switch Freighter to Testnet and connect again.");
      }

      setNetwork(networkDetails.network ?? "TESTNET");

      const readClient = createSourceTrailClient(walletAddress);
      const totalTx = await readClient.get_total_items();
      setTotalItems(Number(totalTx.result));

      if (walletAddress) {
        const countTx = await readClient.get_item_count({ owner: walletAddress });
        setItemCount(Number(countTx.result));
      }
    },
    [address],
  );

  async function connectWallet() {
    setIsBusy(true);
    setError("");

    try {
      const freighter = await isConnected();
      if ("error" in freighter && freighter.error) {
        throw new Error(String(freighter.error));
      }
      if (!freighter.isConnected) {
        throw new Error("Freighter extension was not found.");
      }

      const access = await requestAccess();
      if ("error" in access && access.error) {
        throw new Error(String(access.error));
      }

      const walletAddress = access.address || (await getAddress()).address;
      if (!walletAddress) {
        throw new Error("Wallet access was not granted.");
      }

      setAddress(walletAddress);
      setLookupOwner(walletAddress);

      try {
        await refreshStats(walletAddress);
      } catch (refreshError) {
        if (!isAccountMissing(refreshError)) throw refreshError;

        setStatus("Funding Testnet wallet");
        await fundTestnetAccount(walletAddress);
        await refreshStats(walletAddress);
      }

      setStatus("Wallet connected");
    } catch (nextError) {
      setError(readError(nextError));
      setStatus("Wallet connection failed");
    } finally {
      setIsBusy(false);
    }
  }

  async function createItem() {
    if (!address) return;

    setIsBusy(true);
    setError("");
    setStatus("Creating trail record");

    try {
      const tx = await client.create_item({
        owner: address,
        item_id: itemId.trim() || "untitled-item",
        name: name.trim() || "Untitled Item",
        origin: origin.trim() || "Unknown Origin",
      });
      const sent = await tx.signAndSend();

      setItemCount(Number(sent.result));
      setLookupOwner(address);
      setLookupItemId(itemId.trim() || "untitled-item");
      await readItem(address, itemId.trim() || "untitled-item");
      await refreshStats(address);
      setStatus("Trail record created");
    } catch (nextError) {
      setError(readError(nextError));
      setStatus("Record could not be created");
    } finally {
      setIsBusy(false);
    }
  }

  async function updateStatus() {
    if (!address) return;

    setIsBusy(true);
    setError("");
    setStatus("Updating status");

    try {
      const tx = await client.update_status({
        owner: address,
        item_id: itemId.trim() || "untitled-item",
        status: nextStatus.trim() || "Updated",
      });
      const sent = await tx.signAndSend();

      if (Number(sent.result) === 0) {
        setStatus("No active record found");
      } else {
        setStatus(`Status update #${Number(sent.result)} saved`);
      }

      setLookupOwner(address);
      setLookupItemId(itemId.trim() || "untitled-item");
      await readItem(address, itemId.trim() || "untitled-item");
    } catch (nextError) {
      setError(readError(nextError));
      setStatus("Status could not be updated");
    } finally {
      setIsBusy(false);
    }
  }

  async function archiveItem() {
    if (!address) return;

    setIsBusy(true);
    setError("");
    setStatus("Archiving record");

    try {
      const tx = await client.archive_item({
        owner: address,
        item_id: itemId.trim() || "untitled-item",
      });
      const sent = await tx.signAndSend();

      setStatus(Boolean(sent.result) ? "Record archived" : "No active record found");
      setLookupOwner(address);
      setLookupItemId(itemId.trim() || "untitled-item");
      await readItem(address, itemId.trim() || "untitled-item");
    } catch (nextError) {
      setError(readError(nextError));
      setStatus("Record could not be archived");
    } finally {
      setIsBusy(false);
    }
  }

  async function readItem(owner = lookupOwner, recordId = lookupItemId) {
    if (!owner || !recordId) {
      setError("Owner address and item ID are required.");
      return;
    }

    setIsBusy(true);
    setError("");

    try {
      await refreshStats(address || owner);
      const readClient = createSourceTrailClient(address || owner);
      const [hasTx, itemTx] = await Promise.all([
        readClient.has_item({ owner, item_id: recordId }),
        readClient.get_item({ owner, item_id: recordId }),
      ]);

      setRecordActive(Boolean(hasTx.result));
      setActiveItem(itemTx.result);
      setStatus(Boolean(hasTx.result) ? "Record verified" : "Record inactive");
    } catch (nextError) {
      setError(readError(nextError));
      setStatus("Record lookup failed");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brandMark">
            <Route size={24} />
          </div>
          <div>
            <p className="eyebrow">Stellar Soroban</p>
            <h1>SourceTrail</h1>
          </div>
        </div>

        <div className="actions">
          <a href={explorerUrl} target="_blank" rel="noreferrer" title="Explorer">
            <ExternalLink size={18} />
          </a>
          <a href={labUrl} target="_blank" rel="noreferrer" title="Stellar Lab">
            <ScanSearch size={18} />
          </a>
          <button onClick={connectWallet} disabled={isBusy} title="Connect wallet">
            {isBusy ? <Loader2 className="spin" size={18} /> : <Wallet size={18} />}
            <span>{connected ? walletLabel : "Connect"}</span>
          </button>
        </div>
      </header>

      <section className="metrics">
        <div>
          <span>Network</span>
          <strong>{network}</strong>
        </div>
        <div>
          <span>My Items</span>
          <strong>{itemCount}</strong>
        </div>
        <div>
          <span>Total Trails</span>
          <strong>{totalItems}</strong>
        </div>
        <div>
          <span>Lookup</span>
          <strong>{verifiedLabel}</strong>
        </div>
      </section>

      <section className="workspace">
        <form className="panel editor" onSubmit={(event) => event.preventDefault()}>
          <div className="panelTitle">
            <PackagePlus size={20} />
            <h2>Asset Record</h2>
          </div>

          <label>
            <span>Item ID</span>
            <input value={itemId} onChange={(event) => setItemId(event.target.value)} />
          </label>

          <label>
            <span>Item Name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>

          <label>
            <span>Origin</span>
            <input value={origin} onChange={(event) => setOrigin(event.target.value)} />
          </label>

          <label>
            <span>Next Status</span>
            <input
              value={nextStatus}
              onChange={(event) => setNextStatus(event.target.value)}
            />
          </label>

          <div className="buttonRow">
            <button onClick={createItem} disabled={!canWrite} title="Create record">
              <BadgeCheck size={18} />
              <span>Create</span>
            </button>
            <button onClick={updateStatus} disabled={!canWrite} title="Update status">
              <Truck size={18} />
              <span>Update</span>
            </button>
            <button onClick={archiveItem} disabled={!canWrite} title="Archive record">
              <Archive size={18} />
              <span>Archive</span>
            </button>
          </div>
        </form>

        <section className="panel verifier">
          <div className="panelTitle">
            <ShieldCheck size={20} />
            <h2>Trail Verification</h2>
          </div>

          <label>
            <span>Owner Address</span>
            <input
              value={lookupOwner}
              onChange={(event) => setLookupOwner(event.target.value)}
            />
          </label>

          <label>
            <span>Item ID</span>
            <input
              value={lookupItemId}
              onChange={(event) => setLookupItemId(event.target.value)}
            />
          </label>

          <button
            className="wide"
            onClick={() => readItem()}
            disabled={isBusy}
            title="Verify record"
          >
            {isBusy ? <Loader2 className="spin" size={18} /> : <RefreshCw size={18} />}
            <span>Refresh Record</span>
          </button>

          <div className="record">
            <div className="recordHead">
              <Boxes size={20} />
              <div>
                <p>{activeItem?.item_id ?? "No item selected"}</p>
                <strong>{activeItem?.name ?? "Waiting for lookup"}</strong>
              </div>
              {recordActive ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
            </div>

            <dl>
              <div>
                <dt>Origin</dt>
                <dd>{activeItem?.origin ?? "-"}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>{activeItem?.owner ? shortAddress(activeItem.owner) : "-"}</dd>
              </div>
              <div>
                <dt>Updates</dt>
                <dd>{activeItem ? Number(activeItem.update_count) : 0}</dd>
              </div>
              <div>
                <dt>Active</dt>
                <dd>{activeItem?.active ? "Yes" : "No"}</dd>
              </div>
            </dl>
          </div>
        </section>
      </section>

      <section className="timeline">
        {timeline.map((step) => (
          <div key={step.label} className={step.done ? "done" : ""}>
            <span>{step.label}</span>
            <strong>{step.value}</strong>
          </div>
        ))}
      </section>

      <footer className={error ? "notice error" : "notice"}>
        {error ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
        <span>{error || status}</span>
      </footer>
    </main>
  );
}
