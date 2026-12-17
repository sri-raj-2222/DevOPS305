import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Save, Sparkles, CheckCircle2,
} from 'lucide-react';
import { addOrUpdateScheme, type AdminScheme } from '../../data/adminStore';

const steps = [
  'Basic Info',
  'Target Beneficiaries',
  'Geographic Scope',
  'Eligibility Rules',
  'Financial Benefits',
  'Required Documents',
  'Official Sources',
  'Review & Publish',
];

export default function AdminSchemeWizardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const editScheme: AdminScheme | undefined = location.state?.editScheme;

  const [currentStep, setCurrentStep] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Wizard Form State
  const [name, setName] = useState(editScheme?.name || '');
  const [shortName, setShortName] = useState(editScheme?.shortName || '');
  const [nameLocal, setNameLocal] = useState(editScheme?.nameLocal || '');
  const [description, setDescription] = useState(editScheme?.description || '');
  const [ministry, setMinistry] = useState(editScheme?.ministry || 'Ministry of Food Processing Industries (MoFPI)');
  const [type, setType] = useState<'central' | 'state'>(editScheme?.type || 'central');
  const [state, setState] = useState(editScheme?.state || 'Andhra Pradesh');
  const [districts, setDistricts] = useState(editScheme?.applicableDistricts?.join(', ') || 'All Districts, East Godavari, West Godavari');
  const [categories, setCategories] = useState(editScheme?.categories?.join(', ') || 'Dairy, Food Processing, Allied Agriculture');
  const [maxBenefitAmount, setMaxBenefitAmount] = useState(editScheme?.maxBenefitAmount?.toString() || '1000000');
  const [subsidyPercentage, setSubsidyPercentage] = useState(editScheme?.subsidyPercentage?.toString() || '35');
  const [benefitSummary, setBenefitSummary] = useState(editScheme?.benefitSummary || '35% capital subsidy up to ₹10 Lakh on dairy machinery.');
  const [officialSourceUrl, setOfficialSourceUrl] = useState(editScheme?.officialSourceUrl || 'https://pmfme.mofpi.gov.in');
  const [officialSourceDomain, setOfficialSourceDomain] = useState(editScheme?.officialSourceDomain || 'pmfme.mofpi.gov.in');
  const [officialCircularUrl, setOfficialCircularUrl] = useState(editScheme?.officialCircularUrl || '');
  const [genderCondition, setGenderCondition] = useState<'All' | 'Women Only' | 'Men & Women'>(editScheme?.genderCondition || 'All');
  const [minAge, setMinAge] = useState(editScheme?.minAge?.toString() || '18');
  const [maxAnnualTurnover, setMaxAnnualTurnover] = useState(editScheme?.maxAnnualTurnover?.toString() || '5000000');
  const [minVintage, setMinVintage] = useState(editScheme?.minOperatingVintageMonths?.toString() || '12');
  const [requiredDocs, setRequiredDocs] = useState(
    editScheme?.requiredDocs?.join(', ') || 'Aadhaar Card, PAN Card, Bank Passbook (6 mo.), Udyam Registration, FSSAI Basic'
  );
  const [assignedReviewer, setAssignedReviewer] = useState(editScheme?.assignedReviewer || 'Ananya Rao');
  const [changeReason, setChangeReason] = useState('');

  const isEditMode = !!editScheme;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveDraft = () => {
    const draftScheme: AdminScheme = {
      id: editScheme?.id || `scheme_${Date.now()}`,
      name: name || 'Untitled Scheme Draft',
      shortName: shortName || 'Draft Scheme',
      nameLocal: nameLocal || name || 'డ్రాఫ్ట్ పథకం',
      description: description || 'Draft description awaiting official review.',
      ministry,
      type,
      state: type === 'state' ? state : undefined,
      applicableDistricts: districts.split(',').map(d => d.trim()),
      categories: categories.split(',').map(c => c.trim()),
      maxBenefitAmount: Number(maxBenefitAmount) || 0,
      subsidyPercentage: Number(subsidyPercentage) || 0,
      benefitSummary,
      officialSourceUrl,
      officialSourceDomain: officialSourceDomain || 'india.gov.in',
      officialCircularUrl,
      ruleVersion: editScheme ? `${editScheme.ruleVersion}-draft` : 'v1.0.0-draft',
      lastReviewedDate: 'Draft (Today)',
      nextReviewDate: 'TBD',
      assignedReviewer,
      verificationScore: 85,
      status: 'Draft',
      verificationStatus: 'Pending Review',
      rulesCount: 4,
      affectedUsersEstimate: 450,
      requiredDocs: requiredDocs.split(',').map(d => d.trim()),
      genderCondition,
      minAge: Number(minAge) || 18,
      maxAnnualTurnover: Number(maxAnnualTurnover) || 5000000,
      minOperatingVintageMonths: Number(minVintage) || 0,
      changeReason: changeReason || 'Draft saved by administrator',
    };

    addOrUpdateScheme(draftScheme, changeReason || 'Saved draft ruleset');
    showToast(`Draft for "${draftScheme.shortName}" saved securely.`);
  };

  const handlePublish = (status: 'Active' | 'Under Review') => {
    if (!name || !shortName) {
      showToast('Please enter a Scheme Name and Short Name.');
      return;
    }

    const versionNum = editScheme
      ? `v${(parseFloat(editScheme.ruleVersion.replace('v', '')) + 0.1).toFixed(1)}.0`
      : 'v1.0.0';

    const finalScheme: AdminScheme = {
      id: editScheme?.id || `scheme_${Date.now()}`,
      name,
      shortName,
      nameLocal: nameLocal || name,
      description,
      ministry,
      type,
      state: type === 'state' ? state : undefined,
      applicableDistricts: districts.split(',').map(d => d.trim()),
      categories: categories.split(',').map(c => c.trim()),
      maxBenefitAmount: Number(maxBenefitAmount) || 0,
      subsidyPercentage: Number(subsidyPercentage) || 0,
      benefitSummary,
      officialSourceUrl,
      officialSourceDomain,
      officialCircularUrl,
      ruleVersion: versionNum,
      lastReviewedDate: '30 Aug 2026',
      nextReviewDate: '28 Feb 2027',
      assignedReviewer,
      verificationScore: status === 'Active' ? 98 : 80,
      status,
      verificationStatus: status === 'Active' ? 'Verified' : 'Pending Review',
      rulesCount: 4,
      affectedUsersEstimate: 620,
      requiredDocs: requiredDocs.split(',').map(d => d.trim()),
      genderCondition,
      minAge: Number(minAge) || 18,
      maxAnnualTurnover: Number(maxAnnualTurnover) || 5000000,
      minOperatingVintageMonths: Number(minVintage) || 0,
      changeReason: changeReason || (isEditMode ? 'Periodic rule revision' : 'Initial scheme registration'),
    };

    addOrUpdateScheme(finalScheme, changeReason || (status === 'Active' ? 'Published live ruleset' : 'Submitted for review'));
    navigate('/admin/schemes');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* ─── TOAST ─── */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 p-4 bg-forest text-white rounded-2xl shadow-2xl border border-forest-light flex items-center gap-3 text-xs font-bold">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ─── WIZARD TOP HEADER ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/schemes')}
            className="w-9 h-9 rounded-2xl bg-cream flex items-center justify-center text-muted hover:text-primary-text"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-primary-text">
                {isEditMode ? `Edit Scheme: ${editScheme.shortName}` : 'Add New Government Scheme'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron-dark font-extrabold text-[10px] border border-saffron/30">
                Rule Wizard
              </span>
            </div>
            <p className="text-xs text-muted">
              Step {currentStep + 1} of {steps.length}: {steps[currentStep]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveDraft}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream border border-forest/10 text-primary-text font-bold text-xs hover:bg-forest/5 transition-colors"
          >
            <Save size={13} />
            <span>Save Draft</span>
          </button>
        </div>
      </div>

      {/* ─── STEP PROGRESS BAR ─── */}
      <div className="bg-white rounded-2xl p-3 border border-forest/8 shadow-sm flex items-center justify-between overflow-x-auto gap-2">
        {steps.map((s, idx) => (
          <button
            key={s}
            onClick={() => setCurrentStep(idx)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              currentStep === idx
                ? 'bg-forest text-white shadow-sm'
                : currentStep > idx
                ? 'bg-green-100 text-green-800'
                : 'text-muted hover:bg-cream'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
              {idx + 1}
            </span>
            <span>{s}</span>
          </button>
        ))}
      </div>

      {/* ─── WIZARD STEP CONTENT ─── */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-forest/10 shadow-sm space-y-5 text-xs font-medium">
        {/* Step 0: Basic Info */}
        {currentStep === 0 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              1. Basic Scheme Information
            </h3>

            <div>
              <label className="font-bold text-primary-text block mb-1">Full Scheme Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. PM Formalisation of Micro Food Processing Enterprises"
                className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-primary-text block mb-1">Short Name / Code *</label>
                <input
                  type="text"
                  required
                  value={shortName}
                  onChange={e => setShortName(e.target.value)}
                  placeholder="e.g. PMFME Subsidy"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>
              <div>
                <label className="font-bold text-primary-text block mb-1">Telugu Localized Name</label>
                <input
                  type="text"
                  value={nameLocal}
                  onChange={e => setNameLocal(e.target.value)}
                  placeholder="e.g. పీఎం ఎఫ్.ఎం.పి.ఈ"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-primary-text block mb-1">Government Level</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
                >
                  <option value="central">Central Ministry Scheme</option>
                  <option value="state">State Government Scheme</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-primary-text block mb-1">Issuing Ministry / Dept</label>
                <input
                  type="text"
                  value={ministry}
                  onChange={e => setMinistry(e.target.value)}
                  placeholder="e.g. Ministry of Food Processing Industries"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-primary-text block mb-1">Scheme Overview &amp; Objective</label>
              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe key objectives, target enterprise scale and capital subsidy limits..."
                className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-medium focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 1: Target Beneficiaries */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              2. Target Beneficiary Profile
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-primary-text block mb-1">Gender Eligibility</label>
                <select
                  value={genderCondition}
                  onChange={e => setGenderCondition(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
                >
                  <option value="All">All Genders Eligible</option>
                  <option value="Women Only">Women Entrepreneurs Only</option>
                  <option value="Men & Women">Men &amp; Women</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-primary-text block mb-1">Minimum Applicant Age</label>
                <input
                  type="number"
                  value={minAge}
                  onChange={e => setMinAge(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-primary-text block mb-1">Target Business Categories (comma separated)</label>
              <input
                type="text"
                value={categories}
                onChange={e => setCategories(e.target.value)}
                placeholder="Dairy, Food Processing, Livestock, Allied Agriculture"
                className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 2: Geographic Scope */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              3. Geographic Availability &amp; ODOP Clusters
            </h3>

            <div>
              <label className="font-bold text-primary-text block mb-1">Target Pilot State</label>
              <select
                value={state}
                onChange={e => setState(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
              >
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Telangana">Telangana</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Odisha">Odisha</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-primary-text block mb-1">Applicable Districts / Priority ODOP Clusters</label>
              <input
                type="text"
                value={districts}
                onChange={e => setDistricts(e.target.value)}
                placeholder="All Districts, East Godavari (Dairy ODOP), West Godavari"
                className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 3: Eligibility Rules */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              4. Deterministic Eligibility Constraints
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-primary-text block mb-1">Max Annual Turnover Ceiling (₹)</label>
                <input
                  type="number"
                  value={maxAnnualTurnover}
                  onChange={e => setMaxAnnualTurnover(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-primary-text block mb-1">Min Operating Vintage (Months)</label>
                <input
                  type="number"
                  value={minVintage}
                  onChange={e => setMinVintage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div className="p-3.5 bg-forest/5 rounded-2xl border border-forest/15 space-y-1">
              <span className="font-extrabold text-forest block">Generated Rule Logic:</span>
              <code className="text-[11px] text-primary-text font-mono block">
                annualTurnover &lt;= {maxAnnualTurnover} &amp;&amp; vintageMonths &gt;= {minVintage} &amp;&amp; age &gt;= {minAge}
              </code>
            </div>
          </div>
        )}

        {/* Step 4: Financial Benefits */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              5. Financial Assistance &amp; Subsidies
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-primary-text block mb-1">Max Benefit Amount (₹)</label>
                <input
                  type="number"
                  value={maxBenefitAmount}
                  onChange={e => setMaxBenefitAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-primary-text block mb-1">Capital Subsidy Percentage (%)</label>
                <input
                  type="number"
                  value={subsidyPercentage}
                  onChange={e => setSubsidyPercentage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-primary-text block mb-1">Benefit Summary for Rural Beneficiaries</label>
              <input
                type="text"
                value={benefitSummary}
                onChange={e => setBenefitSummary(e.target.value)}
                placeholder="e.g. 35% capital subsidy up to ₹10 Lakh on dairy machinery"
                className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 5: Required Documents */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              6. Mandatory Document Readiness Matrix
            </h3>

            <div>
              <label className="font-bold text-primary-text block mb-1">Required Documents (comma separated)</label>
              <textarea
                rows={3}
                value={requiredDocs}
                onChange={e => setRequiredDocs(e.target.value)}
                placeholder="Aadhaar Card, PAN Card, Bank Passbook, Udyam Registration, FSSAI License"
                className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 6: Official Sources */}
        {currentStep === 6 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              7. Official Gazette &amp; Portal Citations
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-primary-text block mb-1">Official Portal URL *</label>
                <input
                  type="url"
                  value={officialSourceUrl}
                  onChange={e => setOfficialSourceUrl(e.target.value)}
                  placeholder="https://pmfme.mofpi.gov.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-primary-text block mb-1">Source Domain</label>
                <input
                  type="text"
                  value={officialSourceDomain}
                  onChange={e => setOfficialSourceDomain(e.target.value)}
                  placeholder="pmfme.mofpi.gov.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-primary-text block mb-1">Assigned Administrator Reviewer</label>
              <input
                type="text"
                value={assignedReviewer}
                onChange={e => setAssignedReviewer(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 7: Review & Publish */}
        {currentStep === 7 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider">
              8. Verification Summary &amp; Change Reason
            </h3>

            {/* Change Reason (Required for Edit) */}
            {isEditMode && (
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 space-y-1.5">
                <label className="font-bold text-amber-900 block">Reason for Rule Change (Required for Audit Trail) *</label>
                <input
                  type="text"
                  required
                  value={changeReason}
                  onChange={e => setChangeReason(e.target.value)}
                  placeholder="e.g. Updated subsidy ceiling in accordance with MoFPI Circular No. 2026-08"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-amber-300 font-semibold text-primary-text focus:outline-none"
                />
              </div>
            )}

            <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Scheme Name:</span>
                <span className="font-black text-primary-text">{name || 'Untitled'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Government:</span>
                <span className="font-bold text-forest uppercase">{type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Max Assistance:</span>
                <span className="font-extrabold text-teal">₹{Number(maxBenefitAmount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Target Districts:</span>
                <span className="font-semibold text-primary-text">{districts}</span>
              </div>
            </div>
          </div>
        )}

        {/* ─── WIZARD NAVIGATION BUTTONS ─── */}
        <div className="pt-4 border-t border-forest/8 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentStep === 0}
            onClick={() => setCurrentStep(c => Math.max(0, c - 1))}
            className="px-4 py-2.5 rounded-xl bg-cream border border-forest/10 text-primary-text font-bold text-xs disabled:opacity-30 hover:bg-forest/5 transition-colors"
          >
            Previous Step
          </button>

          <div className="flex items-center gap-2">
            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(c => Math.min(steps.length - 1, c + 1))}
                className="px-5 py-2.5 rounded-xl bg-forest text-white font-bold text-xs hover:bg-forest-light transition-all flex items-center gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePublish('Under Review')}
                  className="px-4 py-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs hover:bg-amber-200 transition-colors"
                >
                  Request Review
                </button>
                <button
                  type="button"
                  onClick={() => handlePublish('Active')}
                  className="px-5 py-2.5 rounded-xl bg-forest text-white font-bold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20 flex items-center gap-1.5"
                >
                  <Sparkles size={14} />
                  <span>{isEditMode ? 'Publish New Version' : 'Publish Scheme'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
