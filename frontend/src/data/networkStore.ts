import { getStoredTransactions, saveTransactions } from './transactionStore';

export type NetworkMode = 'online' | 'poor' | 'offline';

const NETWORK_STORAGE_KEY = 'arthsaarthi_network_mode';
const NETWORK_EVENT_NAME = 'arthsaarthi_network_updated';
const SYNC_EVENT_NAME = 'arthsaarthi_sync_completed';

export function getNetworkMode(): NetworkMode {
  try {
    const saved = localStorage.getItem(NETWORK_STORAGE_KEY) as NetworkMode;
    if (saved && ['online', 'poor', 'offline'].includes(saved)) {
      return saved;
    }
  } catch (err) {
    console.error('Failed to get network mode', err);
  }
  return 'online';
}

export function getPendingSyncCount(): number {
  const txns = getStoredTransactions();
  return txns.filter(t => t.syncStatus === 'pending').length;
}

export function setNetworkMode(mode: NetworkMode, onSyncComplete?: (count: number) => void): void {
  try {
    const prevMode = getNetworkMode();
    localStorage.setItem(NETWORK_STORAGE_KEY, mode);
    window.dispatchEvent(new CustomEvent(NETWORK_EVENT_NAME, { detail: mode }));

    // If transitioning from offline/poor to online, sync all pending transactions
    if ((prevMode === 'offline' || prevMode === 'poor') && mode === 'online') {
      const txns = getStoredTransactions();
      const pending = txns.filter(t => t.syncStatus === 'pending');
      if (pending.length > 0) {
        // Mark all as synced
        const updated = txns.map(t => ({
          ...t,
          syncStatus: 'synced' as const,
        }));
        saveTransactions(updated);
        window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: pending.length }));
        if (onSyncComplete) {
          onSyncComplete(pending.length);
        }
      }
    }
  } catch (err) {
    console.error('Failed to set network mode', err);
  }
}

export function subscribeNetworkMode(callback: (mode: NetworkMode) => void): () => void {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<NetworkMode>;
    callback(customEvent.detail || getNetworkMode());
  };
  window.addEventListener(NETWORK_EVENT_NAME, handler);
  return () => window.removeEventListener(NETWORK_EVENT_NAME, handler);
}

export function subscribeSyncEvents(callback: (syncedCount: number) => void): () => void {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<number>;
    callback(customEvent.detail ?? 0);
  };
  window.addEventListener(SYNC_EVENT_NAME, handler);
  return () => window.removeEventListener(SYNC_EVENT_NAME, handler);
}
