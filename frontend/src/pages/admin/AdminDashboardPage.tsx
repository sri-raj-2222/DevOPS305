import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Landmark, Users, AlertTriangle, ShieldCheck, Clock,
  TrendingUp, TrendingDown, ArrowRight, CheckCircle2,
  FileText, Activity, MapPin, Eye, Sparkles,
  Layers, RefreshCw, Zap, Shield, Check,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';
import { getAdminSchemes, getAdminUsers, getAdminAuditLogs, getAdminVerifications } from '../../data/adminStore';

const registrationTrendData = [
  { month: 'Mar', users: 1120, active: 780, syncs: 2400 },
  { month: 'Apr', users: 1450, active: 940, syncs: 3100 },
  { month: 'May', users: 1890, active: 1250, syncs: 4200 },
  { month: 'Jun', users: 2210, active: 1540, syncs: 5100 },
  { month: 'Jul', users: 2580, active: 1720, syncs: 6300 },
  { month: 'Aug', users: 2846, active: 1980, syncs: 7420 },
];

const schemeCategoryData = [
  { name: 'Dairy & Milk Supply', value: 38, color: '#166534' },
  { name: 'Food Processing (ODOP)', value: 26, color: '#0F766E' },
  { name: 'Agri & Allied Sector', value: 18, color: '#F59E0B' },
  { name: 'Rural Micro-Retail', value: 12, color: '#3B82F6' },
  { name: 'Handloom & Crafts', value: 6, color: '#8B5CF6' },
];

const stateDistributionData = [
  { state: 'Andhra Pradesh (Pilot)', users: 1195, schemes: 14, growth: '+24%' },
  { state: 'Telangana', users: 683, schemes: 10, growth: '+18%' },
  { state: 'Karnataka', users: 455, schemes: 8, growth: '+15%' },
  { state: 'Maharashtra', users: 341, schemes: 7, growth: '+12%' },
  { state: 'Odisha', users: 172, schemes: 5, growth: '+9%' },
];

const languageUsageData = [
  { name: 'Telugu (తెలుగు)', percentage: 58, color: '#166534' },
  { name: 'English', percentage: 22, color: '#0F766E' },
  { name: 'Hindi (हिंदी)', percentage: 10, color: '#F59E0B' },
  { name: 'Kannada (ಕನ್ನಡ)', percentage: 6, color: '#3B82F6' },
  { name: 'Marathi (मराठी)', percentage: 4, color: '#8B5CF6' },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const schemes = getAdminSchemes();
  const users = getAdminUsers();
  const verifications = getAdminVerifications();
  const auditLogs = getAdminAuditLogs();

  return (
    <div className="space-y-6">
      {/* ─── COMMAND CENTER HEADER ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-primary-text tracking-tight">
              Good morning, Ananya
            </h1>
            <span className="px-3 py-1 bg-saffron/15 text-saffron-dark font-extrabold text-[11px] rounded-full border border-saffron/30">
              Authorized Administrator Prototype
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All systems operational</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Here is what requires your verification and operational attention today. Synchronized 4 mins ago via NIC Gateway.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/admin/schemes/new')}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-forest text-white rounded-2xl font-bold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20"
          >
            <Sparkles size={14} />
            <span>Create New Scheme</span>
          </button>
        </div>
      </div>

      {/* ─── SUMMARY KPI GRID (8 CARDS) ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        {/* 1. Active Schemes */}
        <div
          onClick={() => navigate('/admin/schemes')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-forest/30 cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-forest/10 text-forest flex items-center justify-center font-bold">
              <Landmark size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-[10px] font-bold">
              +3 this month
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Active Schemes</span>
            <h3 className="text-2xl font-black text-primary-text mt-0.5 group-hover:text-forest transition-colors">
              38 Active
            </h3>
            <p className="text-[11px] text-muted mt-1">100% Deterministic rule engine</p>
          </div>
        </div>

        {/* 2. Schemes Requiring Review */}
        <div
          onClick={() => navigate('/admin/verifications')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-amber-400 cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Clock size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
              2 Urgent
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Requiring Review</span>
            <h3 className="text-2xl font-black text-amber-700 mt-0.5 group-hover:text-amber-800 transition-colors">
              7 Schemes
            </h3>
            <p className="text-[11px] text-muted mt-1">Pending official gazette audit</p>
          </div>
        </div>

        {/* 3. Expired Schemes */}
        <div
          onClick={() => navigate('/admin/schemes')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-forest/30 cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-cream text-muted flex items-center justify-center font-bold">
              <AlertTriangle size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-cream text-muted text-[10px] font-bold">
              0 affected users
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Expired Schemes</span>
            <h3 className="text-2xl font-black text-primary-text mt-0.5">
              4 Expired
            </h3>
            <p className="text-[11px] text-muted mt-1">Safely archived from matches</p>
          </div>
        </div>

        {/* 4. Rules Recently Updated */}
        <div
          onClick={() => navigate('/admin/schemes')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-teal cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-teal/10 text-teal flex items-center justify-center font-bold">
              <Layers size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-teal/10 text-teal text-[10px] font-bold">
              v2.4.2 Engine
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Rules Updated</span>
            <h3 className="text-2xl font-black text-teal mt-0.5">
              12 Rules
            </h3>
            <p className="text-[11px] text-muted mt-1">Updated in August 2026</p>
          </div>
        </div>

        {/* 5. Registered Beneficiaries */}
        <div
          onClick={() => navigate('/admin/users')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-forest/30 cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-forest/10 text-forest flex items-center justify-center font-bold">
              <Users size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-[10px] font-bold">
              +18.4% MoM
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Registered Users</span>
            <h3 className="text-2xl font-black text-primary-text mt-0.5">
              2,846 Users
            </h3>
            <p className="text-[11px] text-muted mt-1">Rural micro-entrepreneurs</p>
          </div>
        </div>

        {/* 6. Active Today */}
        <div
          onClick={() => navigate('/admin/users')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-forest/30 cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Activity size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              Peak 09:30 AM
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Active Today</span>
            <h3 className="text-2xl font-black text-emerald-700 mt-0.5">
              186 Active
            </h3>
            <p className="text-[11px] text-muted mt-1">Voice &amp; khata sync active</p>
          </div>
        </div>

        {/* 7. Pending Support Requests */}
        <div
          onClick={() => navigate('/admin/users')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-amber-400 cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <AlertTriangle size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
              4 Flagged
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Support Requests</span>
            <h3 className="text-2xl font-black text-amber-700 mt-0.5">
              23 Pending
            </h3>
            <p className="text-[11px] text-muted mt-1">Assisted mode available</p>
          </div>
        </div>

        {/* 8. Source Verification Coverage */}
        <div
          onClick={() => navigate('/admin/verifications')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm hover:border-teal cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-teal/10 text-teal flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-teal/10 text-teal text-[10px] font-bold">
              +4.2%
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">Source Coverage</span>
            <h3 className="text-2xl font-black text-teal mt-0.5">
              94% Verified
            </h3>
            <p className="text-[11px] text-muted mt-1">Official gazette citations</p>
          </div>
        </div>
      </div>

      {/* ─── ATTENTION REQUIRED PANEL & RECENT TIMELINE ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Attention Required */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-forest/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-forest/8">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-black text-sm">
                ⚠️
              </span>
              <div>
                <h3 className="font-extrabold text-base text-primary-text">Attention Required</h3>
                <p className="text-xs text-muted">14 operational tasks requiring administrator sign-off</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
              High Priority
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-cream/70 border border-forest/8 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-amber-800">3 Outdated Verification Dates</span>
                <span className="px-2 py-0.5 rounded bg-amber-200/60 text-amber-900 text-[10px]">Schemes</span>
              </div>
              <p className="text-[11px] text-muted">Stand-Up India and NLM Fodder require bi-annual gazette confirmation.</p>
              <button
                onClick={() => navigate('/admin/verifications')}
                className="text-xs font-bold text-forest hover:underline flex items-center gap-1 mt-1"
              >
                Review queue <ArrowRight size={12} />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-cream/70 border border-forest/8 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-teal">2 Schemes Missing Source Docs</span>
                <span className="px-2 py-0.5 rounded bg-teal/15 text-teal text-[10px]">Documents</span>
              </div>
              <p className="text-[11px] text-muted">PMMY Kishore circular &amp; PMFME Annexure IV awaiting PDF upload.</p>
              <button
                onClick={() => navigate('/admin/documents')}
                className="text-xs font-bold text-forest hover:underline flex items-center gap-1 mt-1"
              >
                Upload circulars <ArrowRight size={12} />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-cream/70 border border-forest/8 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-forest">4 Rules Awaiting Review</span>
                <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px]">Rules</span>
              </div>
              <p className="text-[11px] text-muted">Dairy turnover ceiling updates and subsidy revisions await publication.</p>
              <button
                onClick={() => navigate('/admin/schemes')}
                className="text-xs font-bold text-forest hover:underline flex items-center gap-1 mt-1"
              >
                Inspect rules <ArrowRight size={12} />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-cream/70 border border-forest/8 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-primary-text">5 Users Flagged for Support</span>
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px]">Beneficiaries</span>
              </div>
              <p className="text-[11px] text-muted">Sunita Rathore &amp; Debashis Mohapatra need document assistance.</p>
              <button
                onClick={() => navigate('/admin/users')}
                className="text-xs font-bold text-forest hover:underline flex items-center gap-1 mt-1"
              >
                Assisted portal <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Recent Audit Trail */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-forest/8">
            <h3 className="font-extrabold text-base text-primary-text">Recent Activity</h3>
            <button
              onClick={() => navigate('/admin/audit-logs')}
              className="text-xs font-bold text-forest hover:underline"
            >
              View all
            </button>
          </div>

          <div className="space-y-3">
            {auditLogs.slice(0, 5).map(log => (
              <div key={log.id} className="flex items-start gap-2.5 text-xs">
                <div className="w-6 h-6 rounded-full bg-forest/10 text-forest flex items-center justify-center font-bold shrink-0 mt-0.5">
                  <CheckCircle2 size={13} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-primary-text leading-tight">{log.action}</p>
                  <p className="text-[11px] text-muted truncate">{log.resourceName}</p>
                  <span className="text-[10px] text-muted/70">{log.timestamp} • {log.adminName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── CHARTS ROW (REGISTRATION TREND & CATEGORY PIE) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Registrations Trend */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-primary-text">User Growth &amp; Sync Activity</h3>
              <p className="text-xs text-muted">Monthly registrations and offline khata sync volume</p>
            </div>
            <span className="text-xs font-bold text-forest bg-forest/10 px-2.5 py-1 rounded-xl">
              2,846 Cumulative
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationTrendData}>
                <defs>
                  <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#166534" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#166534" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="syncGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#647067' }} />
                <YAxis tick={{ fontSize: 11, fill: '#647067' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #16653420' }}
                />
                <Area type="monotone" dataKey="users" name="Registered Users" stroke="#166534" strokeWidth={2.5} fill="url(#userGrad)" />
                <Area type="monotone" dataKey="active" name="Active Entrepreneurs" stroke="#0F766E" strokeWidth={2} fill="url(#syncGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scheme Matches by Category */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-base text-primary-text">Scheme Matching by Sector</h3>
            <p className="text-xs text-muted">Category distribution across rural enterprises</p>
          </div>

          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={schemeCategoryData} innerRadius={48} outerRadius={72} paddingAngle={4} dataKey="value">
                  {schemeCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-forest/5 text-xs font-semibold">
            {schemeCategoryData.map(item => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-primary-text">{item.name}</span>
                </div>
                <span className="font-extrabold text-muted">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── PILOT REGIONS & LANGUAGE USAGE ROW ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pilot Regions */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-primary-text">Platform Activity Map &amp; Pilot States</h3>
              <p className="text-xs text-muted">Active rural entrepreneurship hubs across pilot states</p>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-forest/10 text-forest text-xs font-bold">
              5 Pilot States
            </span>
          </div>

          <div className="grid sm:grid-cols-5 gap-2.5">
            {stateDistributionData.map(st => (
              <div
                key={st.state}
                className="p-3.5 bg-cream/70 rounded-2xl border border-forest/8 space-y-1 text-center"
              >
                <p className="font-extrabold text-xs text-primary-text truncate">{st.state.split(' ')[0]}</p>
                <p className="text-lg font-black text-forest">{st.users}</p>
                <span className="text-[10px] text-green-700 font-bold block">{st.growth} users</span>
                <span className="text-[10px] text-muted block">{st.schemes} schemes</span>
              </div>
            ))}
          </div>
        </div>

        {/* Regional Language Usage */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-base text-primary-text">Regional Language Adoption</h3>
            <p className="text-xs text-muted">Voice &amp; textual interface preference</p>
          </div>

          <div className="space-y-3">
            {languageUsageData.map(lang => (
              <div key={lang.name} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-primary-text">{lang.name}</span>
                  <span className="text-muted">{lang.percentage}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-cream overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
