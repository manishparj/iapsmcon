import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ChevronDown, Lock, X } from 'lucide-react';
import { WORKSHOP_TRACK_OPTIONS } from '../data/conferenceData';

interface FeeTriple {
  base: number;
  total: number;
}

interface RefCategory {
  id: string;
  group: 'National Delegates' | 'Post Graduate Students' | 'Others' | 'International';
  label: string;
  displayLabel: string;
  currency: 'INR' | 'USD';
  fees: [FeeTriple, FeeTriple, FeeTriple]; // [Early Bird, Regular Slab, Spot Registration]
}

export const REFERENCE_FEE_SLABS = [
  { index: 0 as const, label: 'Early Bird (14 Apr – 15 Aug 2027)', short: 'Early Bird', dates: '14 Apr–15 Aug 2027' },
  { index: 1 as const, label: 'Regular Slab (16 Aug – 30 Dec 2027)', short: 'Regular Slab', dates: '16 Aug–30 Dec 2027' },
  { index: 2 as const, label: 'Spot Registration', short: 'Spot Registration', dates: 'At Conference Desk' },
] as const;

export const REFERENCE_FEE_CATEGORIES: RefCategory[] = [
  {
    id: 'nat-iapsm',
    group: 'National Delegates',
    label: 'IAPSM Members',
    displayLabel: 'IAPSM Members',
    currency: 'INR',
    fees: [
      { base: 10500, total: 12390 },
      { base: 12000, total: 14160 },
      { base: 13000, total: 15340 },
    ],
  },
  {
    id: 'nat-iapsm-70',
    group: 'National Delegates',
    label: 'IAPSM Members ≥ 70 years',
    displayLabel: 'IAPSM Members ≥ 70 years',
    currency: 'INR',
    fees: [
      { base: 10000, total: 11800 },
      { base: 11000, total: 12980 },
      { base: 12000, total: 14160 },
    ],
  },
  {
    id: 'nat-non-member',
    group: 'National Delegates',
    label: 'Non-IAPSM Members',
    displayLabel: 'Non-IAPSM Members',
    currency: 'INR',
    fees: [
      { base: 12500, total: 14750 },
      { base: 14000, total: 16520 },
      { base: 15000, total: 17700 },
    ],
  },
  {
    id: 'pg-iapsm',
    group: 'Post Graduate Students',
    label: 'IAPSM Member',
    displayLabel: 'PG Student · IAPSM Member',
    currency: 'INR',
    fees: [
      { base: 9000, total: 10620 },
      { base: 11000, total: 12980 },
      { base: 12000, total: 14160 },
    ],
  },
  {
    id: 'pg-non-member',
    group: 'Post Graduate Students',
    label: 'Non-IAPSM Member',
    displayLabel: 'PG Student · Non-IAPSM Member',
    currency: 'INR',
    fees: [
      { base: 11500, total: 13570 },
      { base: 13500, total: 15930 },
      { base: 14500, total: 17110 },
    ],
  },
  {
    id: 'accompanying',
    group: 'Others',
    label: 'Accompanying Persons / Co-Delegates',
    displayLabel: 'Accompanying Persons / Co-Delegates',
    currency: 'INR',
    fees: [
      { base: 9500, total: 11210 },
      { base: 11000, total: 12980 },
      { base: 12000, total: 14160 },
    ],
  },
  {
    id: 'international',
    group: 'International',
    label: 'Foreign Delegates / Accompanying Persons',
    displayLabel: 'Foreign Delegates / Accompanying Persons',
    currency: 'USD',
    fees: [
      { base: 450, total: 450 },
      { base: 550, total: 550 },
      { base: 650, total: 650 },
    ],
  },
];

const WORKSHOP_BASE_INR = 1500;
const addGst = (amount: number) => Math.round((amount * 118) / 100);
const WORKSHOP_TOTAL_INR = addGst(WORKSHOP_BASE_INR); // ₹1,770

const formatInr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const formatUsd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const formatMoney = (amount: number, currency: 'INR' | 'USD') =>
  currency === 'USD' ? formatUsd.format(amount) : formatInr.format(amount);

export function RegistrationWizard() {
  const delegateCategories = useMemo(
    () => REFERENCE_FEE_CATEGORIES.filter((c) => c.id !== 'accompanying'),
    [],
  );
  const domesticGuest = useMemo(
    () => REFERENCE_FEE_CATEGORIES.find((c) => c.id === 'accompanying')!,
    [],
  );
  const internationalGuest = useMemo(
    () => REFERENCE_FEE_CATEGORIES.find((c) => c.id === 'international')!,
    [],
  );

  const [slabIndex, setSlabIndex] = useState<0 | 1 | 2>(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(delegateCategories[0].id);
  const [membership, setMembership] = useState('');
  const [title, setTitle] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [designation, setDesignation] = useState('');
  const [institution, setInstitution] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [food, setFood] = useState('');
  const [workshop, setWorkshop] = useState('');
  const [guestsRaw, setGuestsRaw] = useState('0');
  const [reviewOpen, setReviewOpen] = useState(false);

  const backButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (reviewOpen) {
      backButtonRef.current?.focus();
    }
  }, [reviewOpen]);

  useEffect(() => {
    if (!reviewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reviewOpen]);

  const activeCategory =
    delegateCategories.find((c) => c.id === selectedCategoryId) ?? delegateCategories[0];
  const activeSlab = REFERENCE_FEE_SLABS[slabIndex];
  const domestic = activeCategory.currency === 'INR';

  const membershipRequired = activeCategory.label.startsWith('IAPSM Member');
  const isSenior = activeCategory.label.includes('≥ 70');
  const isStudent = activeCategory.group === 'Post Graduate Students';

  const guestCount = useMemo(() => {
    const parsed = Number.parseInt(guestsRaw, 10);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.min(99, parsed);
  }, [guestsRaw]);

  const delegateFee = activeCategory.fees[slabIndex];
  const perGuest = (domestic ? domesticGuest : internationalGuest).fees[slabIndex];
  const workshopSelected = domestic && Boolean(workshop);
  const workshopTotal = workshopSelected ? WORKSHOP_TOTAL_INR : 0;
  const guestBaseTotal = perGuest.base * guestCount;
  const guestTotal = perGuest.total * guestCount;
  const taxTotal =
    delegateFee.total -
    delegateFee.base +
    (workshopSelected ? workshopTotal - WORKSHOP_BASE_INR : 0) +
    (perGuest.total - perGuest.base) * guestCount;
  const grandTotal = delegateFee.total + workshopTotal + guestTotal;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setReviewOpen(true);
  };

  const scrollToFees = () => {
    document.getElementById('fees')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D8CFBE] rounded-md text-[#171A21] placeholder:text-[#7A808E] focus:border-[#183D7A] focus:bg-white focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed';

  return (
    <article
      id="registration"
      aria-labelledby="registration-title"
      className="scroll-mt-32 space-y-6"
    >
      {/* Top Fee Slab Preview Bar */}
      <div className="bg-white border border-[#E0D8C8] rounded-lg px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label
          htmlFor="reg-slab"
          className="text-xs font-semibold uppercase tracking-wider text-[#525866]"
        >
          Fee slab preview
        </label>
        <select
          id="reg-slab"
          value={slabIndex}
          onChange={(e) => setSlabIndex(Number(e.target.value) as 0 | 1 | 2)}
          className="w-full sm:w-auto sm:min-w-[290px] px-3.5 py-2 text-sm font-medium bg-[#FAF8F4] border border-[#D8CFBE] rounded-md text-[#171A21] focus:border-[#183D7A] focus:bg-white focus:outline-none"
        >
          {REFERENCE_FEE_SLABS.map((slab) => (
            <option key={slab.index} value={slab.index}>
              {slab.label}
            </option>
          ))}
        </select>
      </div>

      {/* Registration Edition & Host Banner */}
      <header className="bg-[#0D172A] text-white border border-[#24324E] rounded-xl p-5 sm:p-8 space-y-3 shadow-lg">
        <p className="font-mono text-xs tracking-widest uppercase text-[#E8C57B]">
          55th Annual National Conference of IAPSM · 11–14 February 2028
        </p>
        <h2
          id="registration-title"
          tabIndex={-1}
          className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-white"
        >
          Online Registration &amp; Payment
        </h2>
        <p className="text-sm text-white/85 leading-relaxed max-w-3xl">
          Jointly hosted by{' '}
          <strong className="text-white font-semibold">
            ICMR–National Institute of Health Research (ICMR–NIHR)
          </strong>{' '}
          and the{' '}
          <strong className="text-white font-semibold">
            Department of Community Medicine, Dr. SNMC, Jodhpur
          </strong>
        </p>
        <p className="font-mono text-xs text-[#E8C57B] pt-1">{activeSlab.label}</p>
      </header>

      {/* Preview Notice */}
      <p className="bg-[#F4F0E7] border border-[#E0D8C8] rounded-lg px-4 sm:px-5 py-3 text-xs sm:text-sm text-[#3E434E] leading-relaxed">
        <strong className="text-[#171A21]">Registration preview.</strong> Use sample details to
        review your fees. Live submissions and payments are pending.
      </p>

      {/* Main Two-Column Registration Form & Sticky Live Fee Summary */}
      <form
        id="reg-form"
        onSubmit={handleSubmit}
        autoComplete="off"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-8 space-y-6">
          {/* SECTION 1: Select Registration Category */}
          <fieldset className="bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-7 space-y-5">
            <legend className="sr-only">1. Select Registration Category</legend>
            <div className="flex items-center gap-3 border-b border-[#EFEAE0] pb-3.5">
              <span className="font-mono text-xs font-bold w-7 h-7 rounded-md bg-[#183D7A] text-white inline-flex items-center justify-center shrink-0">
                1
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                Select Registration Category
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-[#525866]">
              Indian delegate rates include 18% GST.{' '}
              <button
                type="button"
                onClick={scrollToFees}
                className="font-semibold text-[#183D7A] hover:underline"
              >
                View all fees and guidelines
              </button>
              .
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {delegateCategories.map((cat) => {
                const isSelected = cat.id === activeCategory.id;
                const fee = cat.fees[slabIndex];
                return (
                  <label
                    key={cat.id}
                    className={`cursor-pointer p-4 rounded-lg border transition-colors flex items-start gap-3 ${
                      isSelected
                        ? 'bg-[#F4F0E7] border-[#183D7A] shadow-sm'
                        : 'bg-white border-[#E0D8C8] hover:border-[#183D7A]/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={cat.id}
                      checked={isSelected}
                      onChange={() => setSelectedCategoryId(cat.id)}
                      className="mt-1 accent-[#183D7A] shrink-0"
                    />
                    <span className="flex-1 min-w-0 space-y-1">
                      <span className="block text-[11px] text-[#0E6B6B] font-medium">
                        {cat.group}
                      </span>
                      <span className="block text-sm font-semibold text-[#171A21] leading-snug">
                        {cat.displayLabel}
                      </span>
                      <span className="block font-mono text-xs font-semibold text-[#183D7A] tabular-nums">
                        {formatMoney(fee.total, cat.currency)}{' '}
                        <span className="font-normal text-[#525866]">
                          {cat.currency === 'INR'
                            ? `(${formatMoney(fee.base, 'INR')} + GST)`
                            : '(USD)'}
                        </span>
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {membershipRequired && (
              <div className="pt-2">
                <label className="block space-y-1.5 max-w-md">
                  <span className="text-xs font-semibold text-[#171A21]">
                    IAPSM Life / Provisional Membership Number *
                  </span>
                  <input
                    id="reg-membership"
                    name="membership"
                    type="text"
                    required
                    maxLength={40}
                    value={membership}
                    onChange={(e) => setMembership(e.target.value)}
                    placeholder="e.g. L-1234"
                    className={inputClass}
                  />
                </label>
              </div>
            )}

            {isSenior && (
              <p className="text-xs text-[#183D7A] bg-[#FAF8F4] border border-[#E0D8C8] rounded-md px-4 py-2.5">
                Proof of age will be required for the 70+ category when registration opens.
              </p>
            )}

            {isStudent && (
              <p className="text-xs text-[#A84426] bg-[#FCF4F1] border border-[#E8C5B8] rounded-md px-4 py-2.5">
                Post Graduate Students must provide an Authentication Certificate from their HoD
                when registration opens.
              </p>
            )}
          </fieldset>

          {/* SECTION 2: Delegate Information */}
          <fieldset className="bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-7 space-y-5">
            <legend className="sr-only">2. Delegate Information</legend>
            <div className="flex items-center gap-3 border-b border-[#EFEAE0] pb-3.5">
              <span className="font-mono text-xs font-bold w-7 h-7 rounded-md bg-[#183D7A] text-white inline-flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                Delegate Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Title *</span>
                <select
                  name="title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select title</option>
                  <option value="Dr.">Dr.</option>
                  <option value="Prof.">Prof.</option>
                  <option value="Mr.">Mr.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Mx.">Mx.</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">First Name *</span>
                <input
                  name="firstName"
                  type="text"
                  required
                  maxLength={80}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Last Name *</span>
                <input
                  name="lastName"
                  type="text"
                  required
                  maxLength={80}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Gender *</span>
                <select
                  name="gender"
                  required
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Email Address *</span>
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Mobile / WhatsApp *</span>
                <input
                  name="mobile"
                  type="tel"
                  inputMode="tel"
                  required
                  maxLength={30}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Designation *</span>
                <input
                  name="designation"
                  type="text"
                  required
                  maxLength={120}
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">
                  Institution / Medical College *
                </span>
                <input
                  name="institution"
                  type="text"
                  required
                  maxLength={150}
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">City *</span>
                <input
                  name="city"
                  type="text"
                  required
                  maxLength={100}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">State / UT / Region *</span>
                <input
                  name="region"
                  type="text"
                  required
                  maxLength={100}
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]">
                <span className="text-xs font-medium text-[#171A21]">Food Preference *</span>
                <select
                  name="food"
                  required
                  value={food}
                  onChange={(e) => setFood(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select preference</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Jain">Jain</option>
                </select>
              </label>
            </div>
          </fieldset>

          {/* SECTION 3: Pre-Conference Workshop */}
          <fieldset className="bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-7 space-y-4">
            <legend className="sr-only">3. Pre-Conference Workshop</legend>
            <div className="flex items-center gap-3 border-b border-[#EFEAE0] pb-3.5">
              <span className="font-mono text-xs font-bold w-7 h-7 rounded-md bg-[#183D7A] text-white inline-flex items-center justify-center shrink-0">
                3
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                Pre-Conference Workshop
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-[#525866]">
              11 February 2028 · 9:00 AM IST. Track options and fees are shown for preview.
            </p>

            <label className="block space-y-1.5 max-w-xl">
              <span className="text-xs font-medium text-[#171A21]">Optional workshop track</span>
              <select
                id="reg-workshop"
                name="workshop"
                disabled={!domestic}
                value={domestic ? workshop : ''}
                onChange={(e) => setWorkshop(e.target.value)}
                className={inputClass}
              >
                <option value="">No pre-conference workshop</option>
                {WORKSHOP_TRACK_OPTIONS.map((track) => (
                  <option key={track} value={track}>
                    {track}
                  </option>
                ))}
              </select>
            </label>

            <p className="text-xs text-[#0E6B6B] font-medium tabular-nums">
              {domestic
                ? `${formatInr.format(WORKSHOP_TOTAL_INR)} per workshop, including GST.`
                : 'International workshop pricing is pending.'}
            </p>
          </fieldset>

          {/* SECTION 4: Accompanying Persons / Co-Delegates */}
          <fieldset className="bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-7 space-y-4">
            <legend className="sr-only">4. Accompanying Persons / Co-Delegates</legend>
            <div className="flex items-center gap-3 border-b border-[#EFEAE0] pb-3.5">
              <span className="font-mono text-xs font-bold w-7 h-7 rounded-md bg-[#183D7A] text-white inline-flex items-center justify-center shrink-0">
                4
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                Accompanying Persons / Co-Delegates
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-[#525866]">
              Accompanying persons do not receive a delegate kit.
            </p>

            <label className="block space-y-1.5 max-w-xs">
              <span className="text-xs font-medium text-[#171A21]">
                Number of accompanying persons
              </span>
              <input
                id="reg-guests"
                name="guests"
                type="number"
                min={0}
                max={99}
                step={1}
                required
                value={guestsRaw}
                onChange={(e) => setGuestsRaw(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </label>

            <p className="text-xs text-[#0E6B6B] font-medium tabular-nums">
              {formatMoney(perGuest.total, activeCategory.currency)} per person for this slab.
            </p>
          </fieldset>

          {/* SECTION 5: Payment & Transaction Details */}
          <fieldset className="bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-7 space-y-5">
            <legend className="sr-only">5. Payment &amp; Transaction Details</legend>
            <div className="flex items-center gap-3 border-b border-[#EFEAE0] pb-3.5">
              <span className="font-mono text-xs font-bold w-7 h-7 rounded-md bg-[#183D7A] text-white inline-flex items-center justify-center shrink-0">
                5
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                Payment &amp; Transaction Details
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-[#183D7A] bg-[#F4F0E7] border border-[#E0D8C8] rounded-md px-4 py-3 flex items-start gap-2.5">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#183D7A]" aria-hidden="true" />
              <span>
                Payment is pending. The organizers will publish the official UPI or bank details
                before accepting fees.
              </span>
            </p>

            {/* Expandable Payment Method Information */}
            <div className="space-y-2.5" aria-label="Payment method information">
              <details className="group border border-[#E0D8C8] rounded-lg bg-[#FAF8F4] px-4 py-3">
                <summary className="cursor-pointer flex items-center justify-between text-sm font-semibold text-[#171A21] list-none">
                  <span>UPI / QR scan</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#525866] transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-xs sm:text-sm text-[#525866] pt-2.5 mt-2 border-t border-[#E0D8C8]">
                  The conference QR code will be available here once approved.
                </p>
              </details>

              <details className="group border border-[#E0D8C8] rounded-lg bg-[#FAF8F4] px-4 py-3">
                <summary className="cursor-pointer flex items-center justify-between text-sm font-semibold text-[#171A21] list-none">
                  <span>Bank transfer</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#525866] transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-xs sm:text-sm text-[#525866] pt-2.5 mt-2 border-t border-[#E0D8C8]">
                  Bank account and international wire-transfer instructions will be published once
                  confirmed.
                </p>
              </details>
            </div>

            {/* Disabled Payment Entry Fields matching reference */}
            <fieldset disabled className="space-y-4 pt-2 opacity-65">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#171A21]">Payment Mode</span>
                  <select className={inputClass}>
                    <option>Select payment mode</option>
                    <option>UPI / QR Scan</option>
                    <option>Bank Transfer (NEFT / RTGS / IMPS)</option>
                    <option>International Wire Transfer</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#171A21]">
                    Transaction Reference / UTR
                  </span>
                  <input type="text" className={inputClass} />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#171A21]">Date of Payment</span>
                  <input type="date" className={inputClass} />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#171A21]">Amount Paid</span>
                  <input type="text" inputMode="decimal" className={inputClass} />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">
                  Payment Receipt (PDF, JPG, PNG)
                </span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="block w-full text-xs text-[#525866] file:mr-3 file:py-2 file:px-3.5 file:rounded-md file:border file:border-[#D8CFBE] file:bg-[#FAF8F4] file:text-xs file:font-medium file:text-[#171A21]"
                />
              </label>
            </fieldset>
          </fieldset>
        </div>

        {/* Sticky Live Fee Summary Sidebar */}
        <aside
          aria-labelledby="reg-summary-title"
          className="lg:col-span-4 lg:sticky lg:top-16 bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-6 space-y-5 shadow-md"
        >
          <div className="flex items-baseline justify-between gap-2 border-b border-[#EFEAE0] pb-3.5">
            <h3
              id="reg-summary-title"
              className="font-serif text-xl font-semibold text-[#171A21]"
            >
              Live Fee Summary
            </h3>
            <span className="font-mono text-xs font-semibold text-[#0E6B6B]">
              {activeCategory.currency}
            </span>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#525866]">Category</dt>
              <dd className="text-right font-medium text-[#171A21]">{activeCategory.label}</dd>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#525866]">Conference base fee</dt>
              <dd className="font-mono text-[#171A21] tabular-nums whitespace-nowrap">
                {formatMoney(delegateFee.base, activeCategory.currency)}
              </dd>
            </div>

            {workshopSelected && (
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#525866]">Workshop</dt>
                <dd className="font-mono text-[#171A21] tabular-nums whitespace-nowrap">
                  {formatMoney(WORKSHOP_BASE_INR, 'INR')}
                </dd>
              </div>
            )}

            {guestCount > 0 && (
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#525866]">
                  Accompanying persons ({guestCount})
                </dt>
                <dd className="font-mono text-[#171A21] tabular-nums whitespace-nowrap">
                  {formatMoney(guestBaseTotal, activeCategory.currency)}
                </dd>
              </div>
            )}

            {domestic && (
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#525866]">GST (18%)</dt>
                <dd className="font-mono text-[#171A21] tabular-nums whitespace-nowrap">
                  {formatMoney(taxTotal, 'INR')}
                </dd>
              </div>
            )}
          </dl>

          <div className="pt-4 border-t border-[#E0D8C8] flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-[#171A21]">Total payable</span>
            <output
              aria-live="polite"
              className="font-mono text-2xl font-bold text-[#183D7A] tabular-nums"
            >
              {formatMoney(grandTotal, activeCategory.currency)}
            </output>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap"
          >
            Review registration
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <p className="text-xs text-center text-[#525866]">Preview only. Nothing is submitted.</p>
        </aside>
      </form>

      {/* Accessible Registration Review Modal */}
      {reviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reg-review-title"
          className="fixed inset-0 z-50 bg-[#0A1326]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReviewOpen(false)}
        >
          <div
            className="bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EFEAE0] pb-3">
              <h3
                id="reg-review-title"
                className="font-serif text-2xl font-semibold text-[#171A21]"
              >
                Registration review
              </h3>
              <button
                type="button"
                aria-label="Close review dialog"
                onClick={() => setReviewOpen(false)}
                className="p-1 text-[#525866] hover:text-[#171A21] rounded-md"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#171A21]">
              <p className="font-semibold leading-relaxed">
                {[title, firstName, lastName].filter(Boolean).join(' ')} · {activeCategory.label} ·{' '}
                <span className="font-mono text-[#183D7A] tabular-nums">
                  {formatMoney(grandTotal, activeCategory.currency)}
                </span>
              </p>

              <dl className="bg-[#FAF8F4] border border-[#E0D8C8] rounded-lg p-4 space-y-1.5 text-xs text-[#3E434E]">
                <div className="flex justify-between gap-2">
                  <dt>Fee Slab</dt>
                  <dd className="font-medium text-[#171A21] text-right">{activeSlab.label}</dd>
                </div>
                {membershipRequired && membership && (
                  <div className="flex justify-between gap-2">
                    <dt>IAPSM Membership</dt>
                    <dd className="font-mono text-[#171A21]">{membership}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt>Institution</dt>
                  <dd className="text-right text-[#171A21]">{institution || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Food Preference</dt>
                  <dd className="text-[#171A21]">{food || '—'}</dd>
                </div>
                {workshopSelected && (
                  <div className="flex justify-between gap-2">
                    <dt>Workshop</dt>
                    <dd className="text-right text-[#171A21]">{workshop}</dd>
                  </div>
                )}
                {guestCount > 0 && (
                  <div className="flex justify-between gap-2">
                    <dt>Accompanying Persons</dt>
                    <dd className="font-mono text-[#171A21] tabular-nums">{guestCount}</dd>
                  </div>
                )}
              </dl>

              <p className="text-xs text-[#525866] leading-relaxed">
                This preview has not submitted a registration or taken a payment.
              </p>
            </div>

            <button
              ref={backButtonRef}
              type="button"
              onClick={() => setReviewOpen(false)}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors"
            >
              Back to registration
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
