import { useState, useMemo } from 'react';
import {
  Search, CheckCircle2,
  AlertTriangle, Lock, ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getAdminAuditLogs, type AuditLogEntry } from '../../data/adminStore';

export default function AdminAuditLogsPage() {
  const [logs] = useState<AuditLogEntry[]>(() => getAdminAuditLogs());
  const [searchQuery, setSearchQuery] = useState('');
  const [actionTypeFilter, setActionTypeFilter] = useState<string>('all');
  const [resourceFilter, setResourceFilter] = useState<string>('all');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (actionTypeFilter !== 'all' && log.actionType !== actionTypeFilter) return false;
      if (resourceFilter !== 'all' && log.resourceType !== resourceFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          log.action.toLowerCase().includes(q) ||
          log.resourceName.toLowerCase().includes(q) ||
          log.adminName.toLowerCase().includes(q) ||
          log.reason?.toLowerCase()?.includes(q)
        );
      }
      return true;
    });
  }, [logs, actionTypeFilter, resourceFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              Immutable Administrative Audit Log
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron-dark font-extrabold text-[10px] border border-saffron/30">
              Read-Only Ledger
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Tamper-evident record of all scheme rule updates, source verifications, account suspensions, and assisted sessions.
          </p>
        </div>
      </div>

      {/* ─── SEARCH & FILTERS ─── */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by action, scheme name, administrator, or reason..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={actionTypeFilter}
            onChange={e => setActionTypeFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All Action Types</option>
            <option value="CREATE">CREATE</option>
            <option value="UPDATE">UPDATE</option>
            <option value="VERIFY">VERIFY</option>
            <option value="SUSPEND">SUSPEND</option>
            <option value="SUPPORT_SESSION">SUPPORT SESSION</option>
            <option value="SETTINGS">SETTINGS</option>
          </select>

          <select
            value={resourceFilter}
            onChange={e => setResourceFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All Resources</option>
            <option value="SCHEME">SCHEME</option>
            <option value="USER">USER</option>
            <option value="RULE">RULE</option>
            <option value="SOURCE">SOURCE</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
      </div>

      {/* ─── AUDIT TABLE ─── */}
      <div className="bg-white rounded-3xl border border-forest/8 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-forest/8 flex items-center justify-between bg-cream/30">
          <span className="text-xs font-black uppercase text-muted tracking-wider">
            {filteredLogs.length} Cryptographically Logged Events
          </span>
          <span className="text-xs font-bold text-teal flex items-center gap-1">
            <Lock size={13} />
            <span>Append-Only Integrity Ledger</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream/60 border-b border-forest/5 text-muted uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Timestamp &amp; Admin</th>
                <th className="py-3 px-4">Action &amp; Type</th>
                <th className="py-3 px-4">Target Resource</th>
                <th className="py-3 px-4">Reason / Notes</th>
                <th className="py-3 px-4">Result</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/5">
              {filteredLogs.map(log => {
                const isExpanded = expandedLogId === log.id;
                return (
                  <tr key={log.id} className="hover:bg-cream/40 transition-colors">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="font-extrabold text-primary-text">{log.adminName}</div>
                      <div className="text-[11px] text-muted font-mono">{log.timestamp}</div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-primary-text block">{log.action}</span>
                      <span className="inline-block px-1.5 py-0.2 rounded bg-forest/10 text-forest text-[9px] font-black uppercase mt-0.5">
                        {log.actionType}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-extrabold text-teal block">{log.resourceName}</span>
                      <span className="text-[10px] text-muted font-mono">{log.resourceType} • {log.resourceId}</span>
                    </td>

                    <td className="py-4 px-4 font-medium text-muted max-w-xs truncate">
                      {log.reason || 'Standard operational update'}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          log.result === 'Success'
                            ? 'bg-green-100 text-green-800'
                            : log.result === 'Warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {log.result === 'Success' ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                        <span>{log.result}</span>
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                        className="p-1.5 rounded-lg bg-cream hover:bg-forest/10 text-primary-text text-xs"
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
