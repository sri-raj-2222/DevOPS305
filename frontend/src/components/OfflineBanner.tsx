import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, AlertTriangle, RefreshCw, Wifi } from 'lucide-react';
import {
  getNetworkMode, subscribeNetworkMode, setNetworkMode,
  getPendingSyncCount, subscribeSyncEvents, type NetworkMode,
} from '../data/networkStore';
import { subscribeTransactions } from '../data/transactionStore';
import { useToast } from './ToastProvider';

export default function OfflineBanner() {
  const [networkMode, setMode] = useState<NetworkMode>(getNetworkMode());
  const [pendingCount, setPendingCount] = useState<number>(getPendingSyncCount());
  const [isSyncing, setIsSyncing] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const unsubMode = subscribeNetworkMode(mode => {
      setMode(mode);
    });

    const unsubTxns = subscribeTransactions(() => {
      setPendingCount(getPendingSyncCount());
    });

    const unsubSync = subscribeSyncEvents(syncedCount => {
      if (syncedCount > 0) {
        setIsSyncing(true);
        setTimeout(() => {
          setIsSyncing(false);
          showToast(`All ${syncedCount} offline transaction(s) synced with server!`, 'success');
        }, 1200);
      }
    });

    return () => {
      unsubMode();
      unsubTxns();
      unsubSync();
    };
  }, [showToast]);

  const handleReconnect = () => {
    setNetworkMode('online');
  };

  return (
    <AnimatePresence>
      {/* 1. Syncing State Banner */}
      {isSyncing && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-teal text-white px-4 py-2 flex items-center justify-between text-xs font-bold shadow-sm"
        >
          <div className="flex items-center gap-2">
            <RefreshCw size={14} className="animate-spin" />
            <span>Syncing offline records with server...</span>
          </div>
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded">Network Simulation</span>
        </motion.div>
      )}

      {/* 2. Offline Mode Banner */}
      {!isSyncing && networkMode === 'offline' && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-amber-600 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold shadow-sm"
        >
          <div className="flex items-center gap-2">
            <WifiOff size={16} className="shrink-0 animate-pulse" />
            <span>
              Offline Mode — Transactions will be stored locally in device vault.
              {pendingCount > 0 && (
                <strong className="ml-1 bg-white/20 px-2 py-0.5 rounded text-white">
                  {pendingCount} waiting to sync
                </strong>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReconnect}
              className="px-3 py-1 bg-white text-amber-900 rounded-lg text-[11px] font-black hover:bg-cream transition-colors flex items-center gap-1"
            >
              <Wifi size={12} />
              <span>Go Online</span>
            </button>
            <span className="text-[10px] opacity-80 hidden sm:inline">Prototype network simulation</span>
          </div>
        </motion.div>
      )}

      {/* 3. Poor Connection Banner */}
      {!isSyncing && networkMode === 'poor' && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-amber-100 border-b border-amber-300 text-amber-900 px-4 py-2 flex items-center justify-between text-xs font-semibold"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-700 shrink-0" />
            <span>Slow 2G Connection detected. High-compression voice mode active.</span>
          </div>
          <button onClick={handleReconnect} className="text-amber-800 underline font-bold text-[11px]">
            Switch to High-Speed
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
