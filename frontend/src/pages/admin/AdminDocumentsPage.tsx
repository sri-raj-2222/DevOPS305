import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Upload, Search, Filter, ExternalLink,
  ShieldCheck, CheckCircle2, Clock, Plus, X,
  FileSpreadsheet, Sparkles, Download, Eye,
} from 'lucide-react';
import {
  getAdminDocuments, addAdminDocument, type AdminDocument,
  getAdminSchemes,
} from '../../data/adminStore';

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<AdminDocument[]>(() => getAdminDocuments());
  const schemes = getAdminSchemes();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [schemeId, setSchemeId] = useState(schemes[0]?.id || 'pmfme');
  const [issuingAuthority, setIssuingAuthority] = useState('Ministry of Food Processing Industries');
  const [sourceUrl, setSourceUrl] = useState('https://pmfme.mofpi.gov.in/circulars/guidelines-2026.pdf');
  const [category, setCategory] = useState<'Guidelines' | 'Circular' | 'Gazette' | 'State Order'>('Guidelines');
  const [publishedDate, setPublishedDate] = useState('14 Aug 2026');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const filteredDocs = documents.filter(doc => {
    if (categoryFilter !== 'all' && doc.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return doc.title.toLowerCase().includes(q) || doc.schemeName.toLowerCase().includes(q) || doc.issuingAuthority.toLowerCase().includes(q);
    }
    return true;
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle) return;

    const matchedScheme = schemes.find(s => s.id === schemeId);
    const newDoc: AdminDocument = {
      id: `doc_${Date.now()}`,
      title: docTitle,
      docNumber: docNumber || `GOI/CIRCULAR/${Date.now().toString().slice(-4)}`,
      schemeId,
      schemeName: matchedScheme?.name || 'Central Ministry Scheme',
      issuingAuthority,
      sourceUrl,
      category,
      publishedDate,
      uploadedAt: '30 Aug 2026',
      uploadedBy: 'Ananya Rao',
      verificationStatus: 'Verified',
      fileSize: '2.8 MB',
      version: 'v1.0',
    };

    const updated = addAdminDocument(newDoc);
    setDocuments(updated);
    setShowUploadModal(false);
    setDocTitle('');
    setDocNumber('');
    showToast(`Source document "${docTitle}" uploaded and linked to scheme.`);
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

      {/* ─── HEADER ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              Official Source Documents &amp; Gazette Circulars
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron-dark font-extrabold text-[10px] border border-saffron/30">
              Document Vault
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Cryptographic storage of official gazette PDFs, operational guidelines, and ministry circulars.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-forest text-white rounded-2xl font-bold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20"
        >
          <Upload size={14} />
          <span>Upload Source Document</span>
        </button>
      </div>

      {/* ─── SEARCH & FILTERS ─── */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search circular title, issuing ministry, or scheme..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All Document Types</option>
            <option value="Guidelines">Guidelines</option>
            <option value="Circular">Circular</option>
            <option value="Gazette">Gazette</option>
            <option value="State Order">State Order</option>
          </select>
        </div>
      </div>

      {/* ─── DOCUMENTS TABLE ─── */}
      <div className="bg-white rounded-3xl border border-forest/8 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-forest/8 flex items-center justify-between bg-cream/30">
          <span className="text-xs font-black uppercase text-muted tracking-wider">
            {filteredDocs.length} Verified Source Circulars
          </span>
          <span className="text-xs font-bold text-teal flex items-center gap-1">
            <ShieldCheck size={14} />
            <span>NIC Digilocker Compatible</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream/60 border-b border-forest/5 text-muted uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Document Title &amp; Authority</th>
                <th className="py-3 px-4">Related Scheme</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Published Date</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/5">
              {filteredDocs.map(doc => (
                <tr key={doc.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-4 px-4 sm:px-6">
                    <div className="font-extrabold text-sm text-primary-text flex items-center gap-2">
                      <FileText size={15} className="text-forest shrink-0" />
                      <span>{doc.title}</span>
                    </div>
                    <div className="text-[11px] text-muted font-mono">{doc.docNumber} • {doc.issuingAuthority}</div>
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-bold text-primary-text block">{doc.schemeName}</span>
                    <span className="text-[10px] text-muted">{doc.fileSize}</span>
                  </td>

                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded bg-cream font-bold text-teal text-[10px]">
                      {doc.category}
                    </span>
                  </td>

                  <td className="py-4 px-4 font-medium text-muted">
                    {doc.publishedDate}
                  </td>

                  <td className="py-4 px-4 font-mono font-bold text-primary-text">
                    {doc.version}
                  </td>

                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[10px] font-bold">
                      <CheckCircle2 size={11} />
                      <span>{doc.verificationStatus}</span>
                    </span>
                  </td>

                  <td className="py-4 px-4 text-right">
                    <a
                      href={doc.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-forest/10 text-forest hover:bg-forest hover:text-white font-bold text-xs transition-colors inline-flex items-center gap-1"
                    >
                      <Eye size={12} />
                      <span>View PDF</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── UPLOAD MODAL ─── */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUploadModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-forest/10 space-y-4 text-xs z-10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-forest/10 text-forest flex items-center justify-center font-bold">
                    <Upload size={18} />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-primary-text">Upload Official Source Document</h3>
                    <p className="text-muted text-[11px]">Links gazette circulars to scheme rules</p>
                  </div>
                </div>
                <button onClick={() => setShowUploadModal(false)} className="text-muted hover:text-primary-text">
                  <X size={16} />
                </button>
              </div>

              {/* Drag-Drop Placeholder */}
              <div className="border-2 border-dashed border-forest/20 rounded-2xl p-6 text-center space-y-2 bg-cream/40 hover:bg-cream transition-colors cursor-pointer">
                <Upload size={24} className="mx-auto text-forest" />
                <p className="font-bold text-primary-text">Drag &amp; drop Gazette PDF or click to browse</p>
                <span className="text-[10px] text-muted block">Supported: PDF, DOCX up to 25MB • Prototype Storage</span>
              </div>

              <form onSubmit={handleUploadSubmit} className="space-y-3">
                <div>
                  <label className="font-bold text-primary-text block mb-1">Document Title *</label>
                  <input
                    type="text"
                    required
                    value={docTitle}
                    onChange={e => setDocTitle(e.target.value)}
                    placeholder="e.g. Operational Guidelines for ODOP Dairy Subsidies"
                    className="w-full px-3.5 py-2 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-primary-text block mb-1">Related Scheme</label>
                    <select
                      value={schemeId}
                      onChange={e => setSchemeId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
                    >
                      {schemes.map(s => (
                        <option key={s.id} value={s.id}>{s.shortName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-primary-text block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
                    >
                      <option value="Guidelines">Guidelines</option>
                      <option value="Circular">Circular</option>
                      <option value="Gazette">Gazette</option>
                      <option value="State Order">State Order</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-primary-text block mb-1">Issuing Authority</label>
                    <input
                      type="text"
                      value={issuingAuthority}
                      onChange={e => setIssuingAuthority(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-primary-text block mb-1">Published Date</label>
                    <input
                      type="text"
                      value={publishedDate}
                      onChange={e => setPublishedDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-primary-text block mb-1">Source URL</label>
                  <input
                    type="url"
                    value={sourceUrl}
                    onChange={e => setSourceUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="py-2.5 bg-cream border rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2.5 bg-forest text-white rounded-xl font-bold hover:bg-forest-light shadow-sm"
                  >
                    Upload &amp; Link
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
