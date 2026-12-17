import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ShieldCheck,
  CheckCircle2, Clock, Lock,
  UserCheck, X, UserX,
  Play,
} from 'lucide-react';
import {
  getAdminUsers, updateAdminUser, startAssistedSession,
  type AdminUser,
} from '../../data/adminStore';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>(() => getAdminUsers());
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Selected User Detail Drawer
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'business' | 'schemes' | 'docs' | 'support' | 'security' | 'consent'>('overview');

  // Assisted Support Modal
  const [assistedUserModal, setAssistedUserModal] = useState<AdminUser | null>(null);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [assistedPurpose, setAssistedPurpose] = useState('Assisting with Udyam document readiness and scheme matching');

  // Suspension Modal
  const [suspendModalUser, setSuspendModalUser] = useState<AdminUser | null>(null);
  const [suspendReason, setSuspendReason] = useState('');

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (stateFilter !== 'all' && u.state !== stateFilter) return false;
      if (langFilter !== 'all' && u.language !== langFilter) return false;
      if (statusFilter !== 'all' && u.accountStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = u.name.toLowerCase() || u.nameLocal?.toLowerCase()?.includes(q);
        const matchLoc = u.location.toLowerCase().includes(q) || u.district.toLowerCase().includes(q);
        const matchBiz = u.businessType.toLowerCase().includes(q) || u.businessName.toLowerCase().includes(q);
        if (!matchName && !matchLoc && !matchBiz) return false;
      }
      return true;
    });
  }, [users, stateFilter, langFilter, statusFilter, searchQuery]);

  // Handle Assisted Support Session Start
  const handleStartAssistedSession = () => {
    if (!assistedUserModal || !consentConfirmed) return;

    startAssistedSession({
      userId: assistedUserModal.id,
      userName: assistedUserModal.name,
      startTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      adminName: 'Ananya Rao',
      purpose: assistedPurpose,
      consentVerified: true,
    });

    setAssistedUserModal(null);
    setConsentConfirmed(false);
    showToast(`Assisted Support Session active with ${assistedUserModal.name}. Banner enabled.`);
  };

  // Handle Suspend / Restore
  const handleSuspendUser = () => {
    if (!suspendModalUser) return;
    const updated = updateAdminUser(
      { ...suspendModalUser, accountStatus: 'Suspended', suspensionReason: suspendReason },
      `Account suspended: ${suspendReason}`
    );
    setUsers(updated);
    setSuspendModalUser(null);
    setSuspendReason('');
    showToast(`Account for ${suspendModalUser.name} suspended.`);
  };

  const handleRestoreUser = (user: AdminUser) => {
    const updated = updateAdminUser(
      { ...user, accountStatus: 'Active', suspensionReason: undefined },
      'Account restored to Active status'
    );
    setUsers(updated);
    showToast(`Account for ${user.name} restored to Active.`);
  };

  const handleFlagForSupport = (user: AdminUser) => {
    const updated = updateAdminUser(
      { ...user, flaggedForSupport: !user.flaggedForSupport },
      user.flaggedForSupport ? 'Removed support flag' : 'Flagged for outreach support'
    );
    setUsers(updated);
    showToast(`${user.name} ${user.flaggedForSupport ? 'unflagged' : 'flagged for priority support'}.`);
  };

  return (
    <div className="space-y-6">
      {/* ─── TOAST ─── */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 p-4 bg-forest text-white rounded-2xl shadow-2xl border border-forest-light flex items-center gap-3 text-xs font-bold"
          >
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── HEADER & SENSITIVE DATA INDICATOR ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              Rural Beneficiary Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200 flex items-center gap-1">
              <Lock size={10} />
              <span>Sensitive Data Masked &amp; Protected</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Inspect profile readiness, provide assisted helpdesk support with user consent, and monitor verification status.
          </p>
        </div>
      </div>

      {/* ─── SUMMARY KPI STRIP ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Total Beneficiaries</span>
          <p className="text-xl font-black text-forest mt-0.5">2,846</p>
          <span className="text-[10px] text-green-700 font-semibold">+18% MoM</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Active Today</span>
          <p className="text-xl font-black text-emerald-700 mt-0.5">186</p>
          <span className="text-[10px] text-muted font-semibold">Khata entries sync</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">New This Month</span>
          <p className="text-xl font-black text-teal mt-0.5">+432</p>
          <span className="text-[10px] text-teal font-semibold">Voice onboarded</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Needs Assistance</span>
          <p className="text-xl font-black text-amber-700 mt-0.5">5 Profiles</p>
          <span className="text-[10px] text-amber-800 font-semibold">Flagged for help</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Suspended</span>
          <p className="text-xl font-black text-muted mt-0.5">0 Accounts</p>
          <span className="text-[10px] text-muted font-semibold">0% Fraud Rate</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Consent Verified</span>
          <p className="text-xl font-black text-green-700 mt-0.5">99.4%</p>
          <span className="text-[10px] text-green-700 font-semibold">Digital DPDP Act</span>
        </div>
      </div>

      {/* ─── SEARCH & FILTERS BAR ─── */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search beneficiary by name (Lakshmi Devi), district, or business type..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* State */}
          <select
            value={stateFilter}
            onChange={e => setStateFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All States</option>
            <option value="Andhra Pradesh">Andhra Pradesh</option>
            <option value="Telangana">Telangana</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Maharashtra">Maharashtra</option>
            <option value="Odisha">Odisha</option>
          </select>

          {/* Language */}
          <select
            value={langFilter}
            onChange={e => setLangFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All Languages</option>
            <option value="te">Telugu (తెలుగు)</option>
            <option value="en">English</option>
            <option value="kn">Kannada</option>
            <option value="mr">Marathi</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All Account Statuses</option>
            <option value="Active">Active</option>
            <option value="Under Review">Under Review</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* ─── USERS MANAGEMENT TABLE ─── */}
      <div className="bg-white rounded-3xl border border-forest/8 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-forest/8 flex items-center justify-between bg-cream/30">
          <span className="text-xs font-black uppercase text-muted tracking-wider">
            Showing {filteredUsers.length} Registered Beneficiaries
          </span>
          <span className="text-xs font-bold text-teal flex items-center gap-1">
            <Lock size={13} />
            <span>DPDP Act 2023 Compliant</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream/60 border-b border-forest/5 text-muted uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Beneficiary</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Business Sector</th>
                <th className="py-3 px-4">Profile</th>
                <th className="py-3 px-4">Last Active</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/5">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-4 px-4 sm:px-6">
                    <div className="font-extrabold text-sm text-primary-text flex items-center gap-2">
                      <span>{user.name}</span>
                      {user.flaggedForSupport && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-black">
                          Assistance Flagged
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted font-mono">{user.id} • {user.phone}</div>
                  </td>

                  <td className="py-4 px-4">
                    <div className="font-semibold text-primary-text">{user.district}</div>
                    <div className="text-[10px] text-muted">{user.state}</div>
                  </td>

                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded bg-cream font-bold text-forest uppercase text-[10px]">
                      {user.language === 'te' ? 'Telugu' : user.language === 'kn' ? 'Kannada' : user.language === 'mr' ? 'Marathi' : 'English'}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <div className="font-semibold text-primary-text">{user.businessName}</div>
                    <div className="text-[10px] text-muted">{user.businessType}</div>
                  </td>

                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full bg-cream overflow-hidden">
                        <div
                          className="h-full rounded-full bg-forest"
                          style={{ width: `${user.profileCompletion}%` }}
                        />
                      </div>
                      <span className="font-bold text-muted text-[11px]">{user.profileCompletion}%</span>
                    </div>
                  </td>

                  <td className="py-4 px-4 font-medium text-muted">
                    {user.lastActive}
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        user.accountStatus === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : user.accountStatus === 'Suspended'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {user.accountStatus === 'Active' ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                      <span>{user.accountStatus}</span>
                    </span>
                  </td>

                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setActiveTab('overview');
                        }}
                        className="px-2.5 py-1 rounded-xl bg-forest/10 text-forest hover:bg-forest hover:text-white font-bold text-xs transition-colors"
                      >
                        Profile
                      </button>

                      <button
                        onClick={() => {
                          setAssistedUserModal(user);
                          setConsentConfirmed(false);
                        }}
                        className="p-1.5 rounded-lg text-teal hover:bg-teal/10"
                        title="Start Assisted Support Session"
                      >
                        <UserCheck size={15} />
                      </button>

                      {user.accountStatus === 'Suspended' ? (
                        <button
                          onClick={() => handleRestoreUser(user)}
                          className="p-1.5 rounded-lg text-green-700 hover:bg-green-100"
                          title="Restore Account"
                        >
                          <CheckCircle2 size={15} />
                        </button>
                      ) : (
                        <button
                          onClick={() => setSuspendModalUser(user)}
                          className="p-1.5 rounded-lg text-muted hover:text-error hover:bg-error/10"
                          title="Suspend Account"
                        >
                          <UserX size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── USER DETAIL DRAWER (7 TABS WITH MASKED DATA) ─── */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: 500, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 500, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-full max-w-2xl h-full bg-white shadow-2xl border-l border-forest/10 p-6 sm:p-7 flex flex-col justify-between overflow-y-auto space-y-6"
            >
              <div className="space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-forest text-white flex items-center justify-center font-bold text-base">
                      {selectedUser.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-primary-text">{selectedUser.name}</h3>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                          {selectedUser.accountStatus}
                        </span>
                      </div>
                      <p className="text-xs text-muted font-mono">{selectedUser.id} • {selectedUser.location}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedUser(null)}
                    className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-muted hover:text-primary-text"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* 7 Tabs Bar */}
                <div className="flex items-center gap-1.5 border-b border-forest/8 pb-2 overflow-x-auto text-xs font-bold">
                  {(['overview', 'business', 'schemes', 'docs', 'support', 'security', 'consent'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1.5 rounded-xl capitalize transition-all shrink-0 ${
                        activeTab === tab ? 'bg-forest text-white' : 'text-muted hover:bg-cream'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="space-y-4 text-xs">
                  {/* Overview Tab */}
                  {activeTab === 'overview' && (
                    <div className="space-y-3">
                      <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted">Registered Phone:</span>
                          <span className="font-mono font-bold text-primary-text">{selectedUser.phone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Aadhaar (Masked):</span>
                          <span className="font-mono font-bold text-primary-text">{selectedUser.aadhaarMasked}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">PAN (Masked):</span>
                          <span className="font-mono font-bold text-primary-text">{selectedUser.panMasked}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Registration Date:</span>
                          <span className="font-bold text-primary-text">{selectedUser.registeredDate}</span>
                        </div>
                      </div>

                      <div className="p-4 bg-forest/5 rounded-2xl border border-forest/15 space-y-2">
                        <span className="font-bold text-forest block">Profile Completion Breakdown: {selectedUser.profileCompletion}%</span>
                        <div className="w-full h-2.5 rounded-full bg-cream overflow-hidden">
                          <div className="h-full bg-forest rounded-full" style={{ width: `${selectedUser.profileCompletion}%` }} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Business Tab */}
                  {activeTab === 'business' && (
                    <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 space-y-2.5">
                      <div className="flex justify-between">
                        <span className="text-muted">Enterprise Name:</span>
                        <span className="font-black text-primary-text">{selectedUser.businessName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Sector:</span>
                        <span className="font-bold text-primary-text">{selectedUser.businessType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Monthly Revenue:</span>
                        <span className="font-black text-forest">₹{selectedUser.monthlyRevenue.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Monthly Expenses:</span>
                        <span className="font-black text-error">₹{selectedUser.monthlyExpenses.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Estimated Profit:</span>
                        <span className="font-black text-teal">₹{(selectedUser.monthlyRevenue - selectedUser.monthlyExpenses).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  )}

                  {/* Schemes Tab */}
                  {activeTab === 'schemes' && (
                    <div className="space-y-2">
                      <span className="font-bold text-muted uppercase text-[10px] block">Matched Schemes ({selectedUser.matchedSchemesCount})</span>
                      <div className="p-3 bg-cream rounded-2xl border border-forest/8 flex items-center justify-between">
                        <div>
                          <span className="font-black text-primary-text block">PMFME Dairy Processing Subsidy</span>
                          <span className="text-[11px] text-forest font-semibold">35% Capital Grant • 94% Match</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-bold">Likely Eligible</span>
                      </div>
                      <div className="p-3 bg-cream rounded-2xl border border-forest/8 flex items-center justify-between">
                        <div>
                          <span className="font-black text-primary-text block">PMMY MUDRA Shishu Loan</span>
                          <span className="text-[11px] text-forest font-semibold">₹50,000 Collateral Free • 92% Match</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-bold">Likely Eligible</span>
                      </div>
                    </div>
                  )}

                  {/* Documents Tab */}
                  {activeTab === 'docs' && (
                    <div className="space-y-3">
                      <div>
                        <span className="font-bold text-green-800 uppercase text-[10px] block mb-1.5">Available Documents (Vault)</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedUser.availableDocs.map(doc => (
                            <span key={doc} className="px-3 py-1 bg-green-50 border border-green-200 text-green-800 rounded-xl font-bold text-[11px]">
                              ✓ {doc}
                            </span>
                          ))}
                        </div>
                      </div>

                      {selectedUser.missingDocs.length > 0 && (
                        <div>
                          <span className="font-bold text-amber-800 uppercase text-[10px] block mb-1.5">Missing Documents</span>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedUser.missingDocs.map(doc => (
                              <span key={doc} className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl font-bold text-[11px]">
                                ⚠️ {doc}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Support History */}
                  {activeTab === 'support' && (
                    <div className="space-y-2">
                      <span className="font-bold text-muted uppercase text-[10px] block">Support Interaction Log</span>
                      <div className="p-3 bg-cream rounded-2xl border border-forest/8 space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span>Assisted Onboarding Session</span>
                          <span className="text-muted">15 Aug 2026</span>
                        </div>
                        <p className="text-muted text-[11px]">Supported voice entry transaction setup for milk batches.</p>
                      </div>
                    </div>
                  )}

                  {/* Security Activity */}
                  {activeTab === 'security' && (
                    <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted">Authentication Mode:</span>
                        <span className="font-bold text-primary-text">OTP Phone Verification (6-digit)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Last Active Session:</span>
                        <span className="font-bold text-primary-text">{selectedUser.lastActive}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Vault Encryption:</span>
                        <span className="font-bold text-emerald-700">AES-256 Client-Side Protected</span>
                      </div>
                    </div>
                  )}

                  {/* Consent Tab */}
                  {activeTab === 'consent' && (
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2">
                      <div className="flex items-center gap-1.5 text-emerald-900 font-bold">
                        <ShieldCheck size={15} />
                        <span>Digital Consent Status: {selectedUser.consentStatus}</span>
                      </div>
                      <p className="text-emerald-900/80 text-[11px] leading-relaxed">
                        Beneficiary provided explicit consent for regional scheme matching and assisted support.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Drawer Actions */}
              <div className="pt-4 border-t border-forest/10 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleFlagForSupport(selectedUser)}
                  className="px-4 py-2.5 rounded-xl bg-cream border border-forest/15 text-primary-text font-bold text-xs hover:bg-forest/5"
                >
                  {selectedUser.flaggedForSupport ? 'Unflag Assistance' : 'Flag for Assistance'}
                </button>

                <button
                  onClick={() => {
                    setAssistedUserModal(selectedUser);
                    setConsentConfirmed(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-teal text-white font-bold text-xs hover:bg-teal-light transition-all flex items-center gap-1.5"
                >
                  <UserCheck size={14} />
                  <span>Start Assisted Session</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── ASSISTED SUPPORT SESSION MODAL (WITH CONSENT) ─── */}
      <AnimatePresence>
        {assistedUserModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAssistedUserModal(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-forest/10 space-y-5 text-xs z-10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-teal/10 text-teal flex items-center justify-center font-bold">
                    <UserCheck size={18} />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-primary-text">Start Assisted Support Session</h3>
                    <p className="text-muted text-[11px]">Authorized Helpdesk Mode (Visible Banner)</p>
                  </div>
                </div>
                <button onClick={() => setAssistedUserModal(null)} className="text-muted hover:text-primary-text">
                  <X size={16} />
                </button>
              </div>

              <div className="p-3.5 bg-teal/5 rounded-2xl border border-teal/20 space-y-1">
                <span className="font-extrabold text-teal block">Beneficiary: {assistedUserModal.name} ({assistedUserModal.id})</span>
                <p className="text-muted text-[11px]">
                  Assisted mode enables a support officer to co-navigate scheme recommendations and document readiness on behalf of the user with explicit consent.
                </p>
              </div>

              <div>
                <label className="font-bold text-primary-text block mb-1">Session Purpose</label>
                <input
                  type="text"
                  value={assistedPurpose}
                  onChange={e => setAssistedPurpose(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>

              {/* Consent Checkbox */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-cream border border-forest/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentConfirmed}
                  onChange={e => setConsentConfirmed(e.target.checked)}
                  className="rounded text-teal focus:ring-teal mt-0.5"
                />
                <span className="font-bold text-primary-text leading-snug">
                  I confirm that the beneficiary ({assistedUserModal.name}) has provided explicit consent for this assisted support session.
                </span>
              </label>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssistedUserModal(null)}
                  className="py-2.5 bg-cream border border-forest/15 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!consentConfirmed}
                  onClick={handleStartAssistedSession}
                  className="py-2.5 bg-teal text-white rounded-xl font-bold disabled:opacity-40 hover:bg-teal-light transition-colors flex items-center justify-center gap-1.5"
                >
                  <Play size={14} />
                  <span>Start Assisted Session</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── SUSPENSION MODAL ─── */}
      <AnimatePresence>
        {suspendModalUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSuspendModalUser(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-forest/10 space-y-4 text-xs z-10"
            >
              <h3 className="font-black text-base text-primary-text">Suspend Beneficiary Account</h3>
              <p className="text-muted text-[11px]">Suspend access for {suspendModalUser.name}.</p>

              <div>
                <label className="font-bold text-primary-text block mb-1">Suspension Reason</label>
                <input
                  type="text"
                  required
                  value={suspendReason}
                  onChange={e => setSuspendReason(e.target.value)}
                  placeholder="e.g. Identity document verification clarification pending"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSuspendModalUser(null)}
                  className="py-2.5 bg-cream border rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!suspendReason}
                  onClick={handleSuspendUser}
                  className="py-2.5 bg-error text-white rounded-xl font-bold hover:bg-red-700 disabled:opacity-40"
                >
                  Suspend Account
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
