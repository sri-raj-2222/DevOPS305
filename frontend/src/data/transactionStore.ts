import { mockTransactions } from './mockData';
import type { Transaction } from '../types';

const STORAGE_KEY = 'arthsaarthi_transactions';
const EVENT_NAME = 'arthsaarthi_txns_updated';

export function getStoredTransactions(): Transaction[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to parse stored transactions', err);
  }
  return [...mockTransactions];
}

export function saveTransactions(txns: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(txns));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: txns }));
  } catch (err) {
    console.error('Failed to save transactions', err);
  }
}

export function addTransactions(newTxns: Transaction[]): Transaction[] {
  const current = getStoredTransactions();
  const updated = [...newTxns, ...current];
  saveTransactions(updated);
  return updated;
}

export function subscribeTransactions(callback: (txns: Transaction[]) => void): () => void {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<Transaction[]>;
    callback(customEvent.detail || getStoredTransactions());
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
