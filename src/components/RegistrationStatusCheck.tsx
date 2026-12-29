import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  CONFERENCE_CODE_KEY,
  DEFAULT_CONFERENCE_CODE,
  FEE_STRUCTURE_URL,
  LAST_REGISTRATION_ID_KEY,
  REGISTRATION_STATUS_URL,
  formatAmount,
  formatDate,
  isSafeHttpsUrl,
  normalizePhoneForCompare,
  parseBackendErrors,
  validateEmail,
  validatePhoneNumber,
  type Currency,
} from '../utils/registrationApi';
import { ToastViewport, type ToastItem, type ToastVariant } from './Toast';

type ApiRecord = Record<string, unknown>;
type LookupMode = 'registration_id' | 'mobile_email';

const COUNTRY_OPTIONS = [
  ['IN', 'India (IN)'],
  ['US', 'United States (US)'],
  ['GB', 'United Kingdom (GB)'],
  ['AE', 'United Arab Emirates (AE)'],
  ['SG', 'Singapore (SG)'],
  ['AU', 'Australia (AU)'],
  ['CA', 'Canada (CA)'],
  ['NP', 'Nepal (NP)'],
  ['BD', 'Bangladesh (BD)'],
  ['LK', 'Sri Lanka (LK)'],
  ['DE', 'Germany (DE)'],
  ['FR', 'France (FR)'],
  ['JP', 'Japan (JP)'],
] as const;

const inputClass = (invalid?: boolean) =>
  `w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border rounded-md text-[#171A21] placeholder:text-[#7A808E] focus:bg-white focus:outline-none transition-colors disabled:opacity-60 ${
    invalid ? 'border-[#A84426] focus:border-[#A84426]' : 'border-[#D8CFBE] focus:border-[#183D7A]'
  }`;

function readString(obj: ApiRecord, keys: string[]): string {
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  }
  return '';
}

function readPaymentUrl(obj: ApiRecord): string {
  const candidates = [
    obj.payment_url,
    obj.checkout_url,
    obj.redirect_url,
    obj.payment_link,
    typeof obj.payment === 'object' && obj.payment
      ? (obj.payment as ApiRecord).payment_url ?? (obj.payment as ApiRecord).checkout_url
      : undefined,
  ];
  for (const c of candidates) {
    if (isSafeHttpsUrl(c)) return c;
  }
  return '';
}

function isPaymentCompleted(obj: ApiRecord): boolean {
  if (obj.is_paid === true || obj.payment_completed === true) return true;
  const paymentObj =
    typeof obj.payment === 'object' && obj.payment ? (obj.payment as ApiRecord) : null;
  const rawStatus = [
    obj.payment_status,
    paymentObj?.status,
    obj.fee_status,
  ]
    .filter((v): v is string => typeof v === 'string')
    .join(' ')
    .toLowerCase();
  return /\b(paid|completed|succeeded|success|captured|verified|settled)\b/.test(rawStatus);
}

function unwrapRegistration(body: unknown): ApiRecord | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const rec = body as ApiRecord;
  if (rec.registration && typeof rec.registration === 'object' && !Array.isArray(rec.registration)) {
    return rec.registration as ApiRecord;
  }
  if (rec.data && typeof rec.data === 'object' && !Array.isArray(rec.data)) {
    return rec.data as ApiRecord;
  }
  return rec;
}

const KNOWN_KEYS = new Set([
  'id',
  'conference_code',
  'captcha_token',
  'temporary_registration_no',
  'registration_id',
  'registration_number',
  'reference',
  'status',
  'registration_status',
  'payment_status',
  'fee_status',
  'is_paid',
  'payment_completed',
  'payment',
  'payment_url',
  'checkout_url',
  'redirect_url',
  'payment_link',
  'category',
  'category_code',
  'category_name',
  'slab_code',
  'slab_label',
  'title',
  'full_name',
  'age',
  'gender',
  'designation',
  'designation_other',
  'email',
  'contact_number',
  'mobile',
  'mobile_number',
  'phone',
  'address',
  'city',
  'state',
  'pin_code',
  'postal_code',
  'country',
  'institution_name',
  'institution_address',
  'institution_city',
  'institution_state',
  'institution_country',
  'iapsm_member',
  'iapsm_membership_number',
  'medical_registration_number',
  'medical_registration_state',
  'medical_registration_country',
  'food_preference',
  'accompanying_persons',
  'accompanying_count',
  'student_proof',
  'student_proof_url',
  'currency',
  'delegate_amount',
  'accompanying_amount',
  'base_amount',
  'gst_amount',
  'total_amount',
  'amount_paid',
  'transaction_reference',
  'utr',
  'created_at',
  'updated_at',
  'submitted_at',
  'declaration_accepted',
]);

function DetailSection({
  title,
  items,
}: {
  title: string;
  items: [string, string][];
}) {
  const visible = items.filter(([, value]) => value.trim().length > 0);
  if (visible.length === 0) return null;
  return (
    <div className="space-y-2.5">
      <h4 className="font-serif text-lg font-semibold text-[#171A21] border-b border-[#EFEAE0] pb-1.5">
        {title}
      </h4>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
        {visible.map(([label, value]) => (
          <div key={label} className="min-w-0 space-y-0.5">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-[#525866]">
              {label}
            </dt>
            <dd className="text-[#171A21] break-words leading-snug">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function RegistrationStatusCheck() {
  const [mode, setMode] = useState<LookupMode>('registration_id');
  const [conferenceCode, setConferenceCode] = useState(DEFAULT_CONFERENCE_CODE);
  const [tempRegNo, setTempRegNo] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('IN');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [record, setRecord] = useState<ApiRecord | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toastSeq = useRef(0);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const pushToast = useCallback((variant: ToastVariant, message: string, title?: string) => {
    const id = ++toastSeq.current;
    setToasts((prev) => [...prev.slice(-3), { id, variant, message, title }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    try {
      const savedReg = window.localStorage.getItem(LAST_REGISTRATION_ID_KEY);
      if (savedReg) setTempRegNo(savedReg);
      const savedCode = window.localStorage.getItem(CONFERENCE_CODE_KEY);
      if (savedCode) setConferenceCode(savedCode);
    } catch {
      // Ignore storage access errors
    }

    // Refresh conference_code from live fee-structure if reachable.
    const controller = new AbortController();
    fetch(FEE_STRUCTURE_URL, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && typeof json.conference_code === 'string' && json.conference_code.trim()) {
          const code = json.conference_code.trim();
          setConferenceCode(code);
          try {
            window.localStorage.setItem(CONFERENCE_CODE_KEY, code);
          } catch {
            // Ignore storage access errors
          }
        }
      })
      .catch(() => {
        // Fallback silently to DEFAULT_CONFERENCE_CODE
      });
    return () => controller.abort();
  }, []);

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const switchMode = (nextMode: LookupMode) => {
    setMode(nextMode);
    setErrors({});
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (mode === 'registration_id') {
      if (!tempRegNo.trim()) {
        next.registrationId = 'Please enter your Temporary Registration No.';
      }
    } else {
      const phoneErr = validatePhoneNumber(mobile, country !== 'IN');
      if (phoneErr) next.contactNumber = phoneErr;
      const emailErr = validateEmail(email);
      if (emailErr) next.email = emailErr;
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      pushToast('error', Object.values(next)[0], 'Check Details');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setRecord(null);
    const trimmedId = tempRegNo.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedMobile = mobile.trim();

    const payload = {
      conference_code: conferenceCode,
      temporary_registration_no: mode === 'registration_id' ? trimmedId : '',
      mobile: mode === 'mobile_email' ? trimmedMobile : '',
      email: mode === 'mobile_email' ? trimmedEmail : '',
      country,
      captcha_token: '',
    };

    try {
      const res = await fetch(REGISTRATION_STATUS_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let body: unknown = rawText;
      try {
        body = rawText ? JSON.parse(rawText) : null;
      } catch {
        // Non-JSON response
      }

      if (!res.ok) {
        const parsed = parseBackendErrors(
          body,
          res.status === 404
            ? 'No registration found for the details provided.'
            : `Unable to fetch registration status (HTTP ${res.status}).`,
        );
        if (Object.keys(parsed.fieldErrors).length > 0) {
          setErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
        }
        pushToast('error', parsed.generalMessage, 'Lookup Failed');
        return;
      }

      const data = unwrapRegistration(body);
      if (!data) {
        pushToast('error', 'Unexpected response received from server.', 'Lookup Failed');
        return;
      }

      if (mode === 'mobile_email') {
        const recordEmail = readString(data, ['email']).toLowerCase();
        const recordPhone = readString(data, [
          'contact_number',
          'mobile',
          'mobile_number',
          'phone',
        ]);
        const mismatchErrors: Record<string, string> = {};
        if (recordEmail && recordEmail !== trimmedEmail) {
          mismatchErrors.email = 'Email does not match this registration record.';
        }
        if (
          recordPhone &&
          normalizePhoneForCompare(recordPhone) !== normalizePhoneForCompare(trimmedMobile)
        ) {
          mismatchErrors.contactNumber = 'Mobile number does not match this registration record.';
        }
        if (Object.keys(mismatchErrors).length > 0) {
          setErrors(mismatchErrors);
          pushToast(
            'error',
            'The email or mobile number entered does not match the registration record.',
            'Verification Failed',
          );
          return;
        }
      }

      setRecord(data);
      pushToast('success', 'Registration details loaded successfully.', 'Record Found');
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch {
      pushToast(
        'error',
        'Could not connect to the registration server. Please check your internet connection and try again.',
        'Network Error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToPayment = () => {
    if (!record) return;
    const url = readPaymentUrl(record);
    if (url) {
      window.location.assign(url);
      return;
    }
    pushToast(
      'info',
      'Online payment link is not yet available for this registration. Please try again once live payments are enabled or contact the conference secretariat.',
      'Payment Pending',
    );
  };

  const handleReset = () => {
    setRecord(null);
    setErrors({});
  };

  const currency: Currency =
    record && readString(record, ['currency']).toUpperCase() === 'USD' ? 'USD' : 'INR';
  const paid = record ? isPaymentCompleted(record) : false;
  const paymentObj =
    record && typeof record.payment === 'object' && record.payment
      ? (record.payment as ApiRecord)
      : null;
  const refId = record
    ? readString(record, [
        'temporary_registration_no',
        'registration_number',
        'registration_id',
        'reference',
        'id',
      ]) || tempRegNo.trim()
    : '';
  const paymentStatusLabel = record
    ? readString(record, ['payment_status', 'fee_status']) ||
      readString(paymentObj ?? {}, ['status']) ||
      (paid ? 'Paid' : 'Pending')
    : '';
  const regStatusLabel = record
    ? readString(record, ['registration_status', 'status']) || 'Submitted'
    : '';

  const extraFields: [string, string][] = record
    ? Object.entries(record)
        .filter(([key, val]) => {
          if (KNOWN_KEYS.has(key)) return false;
          if (val === null || val === undefined || val === '') return false;
          return typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean';
        })
        .map(([key, val]) => [
          key.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()),
          typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val),
        ])
    : [];

  return (
    <section
      id="status"
      aria-labelledby="status-heading"
      className="scroll-mt-32 space-y-6"
    >
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />

      <form
        noValidate
        onSubmit={handleSubmit}
        className="bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-8 space-y-6 shadow-sm"
      >
        <div className="border-b border-[#EFEAE0] pb-4 space-y-1.5">
          <p className="font-mono text-xs tracking-widest uppercase text-[#B07C25] font-semibold">
            55th Annual National Conference of IAPSM · Registration Lookup
          </p>
          <h2
            id="status-heading"
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21]"
          >
            Check Registration &amp; Payment Status
          </h2>
          <p className="text-xs sm:text-sm text-[#525866] leading-relaxed max-w-2xl">
            Look up your registration using either your{' '}
            <strong>Temporary Registration No.</strong> or your registered{' '}
            <strong>Mobile Number &amp; Email</strong> to view complete details and proceed to
            payment if pending.
          </p>
        </div>

        {/* Lookup Mode Selector */}
        <div
          role="tablist"
          aria-label="Lookup method"
          className="inline-grid grid-cols-2 w-full sm:w-auto rounded-lg border border-[#D8CFBE] bg-[#FAF8F4] p-1 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'registration_id'}
            onClick={() => switchMode('registration_id')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'registration_id'
                ? 'bg-[#183D7A] text-white shadow-xs'
                : 'text-[#3E434E] hover:text-[#183D7A]'
            }`}
          >
            Registration No.
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'mobile_email'}
            onClick={() => switchMode('mobile_email')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'mobile_email'
                ? 'bg-[#183D7A] text-white shadow-xs'
                : 'text-[#3E434E] hover:text-[#183D7A]'
            }`}
          >
            Mobile + Email
          </button>
        </div>

        {mode === 'registration_id' ? (
          <div className="max-w-md space-y-1.5">
            <label htmlFor="status-regId" className="block text-xs font-medium text-[#171A21]">
              Temporary Registration No. *
            </label>
            <input
              id="status-regId"
              type="text"
              value={tempRegNo}
              onChange={(e) => {
                setTempRegNo(e.target.value);
                clearError('registrationId');
              }}
              placeholder="e.g. TMP-2028-FCACF1B99442"
              required
              className={`${inputClass(Boolean(errors.registrationId))} font-mono`}
            />
            {errors.registrationId && (
              <p role="alert" className="text-xs text-[#A84426]">
                {errors.registrationId}
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="status-country" className="block text-xs font-medium text-[#171A21]">
                Country *
              </label>
              <select
                id="status-country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  clearError('country');
                  clearError('contactNumber');
                }}
                className={inputClass(Boolean(errors.country))}
              >
                {COUNTRY_OPTIONS.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              {errors.country && (
                <p role="alert" className="text-xs text-[#A84426]">
                  {errors.country}
                </p>
              )}
            </div>

            <div className="min-w-0 space-y-1.5">
              <label htmlFor="status-mobile" className="block text-xs font-medium text-[#171A21]">
                Mobile Number *
              </label>
              <input
                id="status-mobile"
                type="tel"
                inputMode="tel"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  clearError('contactNumber');
                }}
                onBlur={() => {
                  if (mobile.trim()) {
                    const err = validatePhoneNumber(mobile, country !== 'IN');
                    if (err) setErrors((prev) => ({ ...prev, contactNumber: err }));
                  }
                }}
                placeholder={country === 'IN' ? 'e.g. 9876543210' : 'e.g. +1 4155552671'}
                required
                className={inputClass(Boolean(errors.contactNumber))}
              />
              <p className="text-[11px] text-[#525866]">
                {country === 'IN'
                  ? '10-digit Indian mobile or +91 number'
                  : 'Include +country code (e.g. +1, +44, +971)'}
              </p>
              {errors.contactNumber && (
                <p role="alert" className="text-xs text-[#A84426]">
                  {errors.contactNumber}
                </p>
              )}
            </div>

            <div className="min-w-0 space-y-1.5">
              <label htmlFor="status-email" className="block text-xs font-medium text-[#171A21]">
                Email Address *
              </label>
              <input
                id="status-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value.toLowerCase());
                  clearError('email');
                }}
                onBlur={() => {
                  if (email.trim()) {
                    const err = validateEmail(email);
                    if (err) setErrors((prev) => ({ ...prev, email: err }));
                  }
                }}
                placeholder="name@example.com"
                required
                className={`${inputClass(Boolean(errors.email))} lowercase`}
              />
              {errors.email && (
                <p role="alert" className="text-xs text-[#A84426]">
                  {errors.email}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#EFEAE0]">
          <p className="text-xs text-[#525866] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#0E6B6B] shrink-0" aria-hidden="true" />
            Search using Temporary Registration No. or Mobile Number with Email.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
            {record && (
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#183D7A] border border-[#183D7A] hover:bg-[#F4F0E7] rounded-md transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Clear Result
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] disabled:opacity-60 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4" aria-hidden="true" />
              )}
              {loading ? 'Checking Status…' : 'Check Status'}
            </button>
          </div>
        </div>
      </form>

      {/* Complete Registration Details Result Card */}
      {record && (
        <div
          ref={resultRef}
          className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm scroll-mt-24"
        >
          {/* Status Summary Header */}
          <div className="bg-[#0D172A] text-white p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="font-mono text-xs uppercase tracking-widest text-[#E8C57B] break-all">
                Registration No. · {refId || '—'}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white break-words">
                {[readString(record, ['title']), readString(record, ['full_name'])]
                  .filter(Boolean)
                  .join(' ') || 'Delegate Registration'}
              </h3>
              <p className="text-xs sm:text-sm text-white/80">
                {readString(record, ['category_name', 'category', 'category_code'])}
                {readString(record, ['slab_label', 'slab_code'])
                  ? ` · ${readString(record, ['slab_label', 'slab_code'])}`
                  : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white/10 border border-white/20 text-white">
                {regStatusLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                  paid
                    ? 'bg-[#0E6B47] text-white border border-[#2BA073]'
                    : 'bg-[#B07C25] text-white border border-[#E8C57B]'
                }`}
              >
                {paid ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                Payment: {paymentStatusLabel}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-8 space-y-6">
            <DetailSection
              title="Personal & Contact Details"
              items={[
                ['Temporary Reg. No.', readString(record, ['temporary_registration_no'])],
                ['Registration No.', readString(record, ['registration_number', 'registration_id'])],
                ['Full Name', [readString(record, ['title']), readString(record, ['full_name'])].filter(Boolean).join(' ')],
                ['Age', readString(record, ['age']) ? `${readString(record, ['age'])} years` : ''],
                ['Gender', readString(record, ['gender'])],
                ['Designation', readString(record, ['designation', 'designation_other'])],
                ['Email Address', readString(record, ['email'])],
                ['Mobile / WhatsApp', readString(record, ['contact_number', 'mobile', 'mobile_number', 'phone'])],
                [
                  'Address',
                  [
                    readString(record, ['address']),
                    readString(record, ['city']),
                    readString(record, ['state']),
                    readString(record, ['pin_code', 'postal_code']),
                    readString(record, ['country']) || (currency === 'INR' ? 'India' : ''),
                  ]
                    .filter(Boolean)
                    .join(', '),
                ],
                [
                  'Submitted On',
                  readString(record, ['submitted_at', 'created_at'])
                    ? formatDate(readString(record, ['submitted_at', 'created_at']))
                    : '',
                ],
              ]}
            />

            <DetailSection
              title="Affiliation, Membership & Medical Registration"
              items={[
                ['Institution Name', readString(record, ['institution_name'])],
                [
                  'Institution Address',
                  [
                    readString(record, ['institution_address']),
                    readString(record, ['institution_city']),
                    readString(record, ['institution_state']),
                    readString(record, ['institution_country']),
                  ]
                    .filter(Boolean)
                    .join(', '),
                ],
                ['IAPSM Member', readString(record, ['iapsm_member'])],
                ['IAPSM Membership No.', readString(record, ['iapsm_membership_number'])],
                ['Medical Reg. No.', readString(record, ['medical_registration_number'])],
                [
                  'Issuing State / Country',
                  [
                    readString(record, ['medical_registration_state']),
                    readString(record, ['medical_registration_country']),
                  ]
                    .filter(Boolean)
                    .join(', '),
                ],
                ['Food Preference', readString(record, ['food_preference'])],
                [
                  'Accompanying Persons',
                  readString(record, ['accompanying_count']) &&
                  Number(readString(record, ['accompanying_count'])) > 0
                    ? `Yes (${readString(record, ['accompanying_count'])})`
                    : readString(record, ['accompanying_persons']) || 'No',
                ],
              ]}
            />

            <DetailSection
              title="Fee & Payment Summary"
              items={[
                [
                  'Delegate Amount',
                  readString(record, ['delegate_amount'])
                    ? formatAmount(readString(record, ['delegate_amount']), currency)
                    : '',
                ],
                [
                  'Accompanying Amount',
                  readString(record, ['accompanying_amount']) &&
                  Number(readString(record, ['accompanying_amount'])) > 0
                    ? formatAmount(readString(record, ['accompanying_amount']), currency)
                    : '',
                ],
                [
                  'Base Amount',
                  readString(record, ['base_amount'])
                    ? formatAmount(readString(record, ['base_amount']), currency)
                    : '',
                ],
                [
                  'GST Amount',
                  readString(record, ['gst_amount'])
                    ? formatAmount(readString(record, ['gst_amount']), currency)
                    : '',
                ],
                [
                  'Total Amount',
                  readString(record, ['total_amount'])
                    ? formatAmount(readString(record, ['total_amount']), currency)
                    : '',
                ],
                [
                  'Amount Paid',
                  readString(record, ['amount_paid'])
                    ? formatAmount(readString(record, ['amount_paid']), currency)
                    : '',
                ],
                [
                  'Transaction Ref / UTR',
                  readString(record, ['transaction_reference', 'utr']) ||
                    readString(paymentObj ?? {}, ['transaction_reference', 'reference', 'utr']),
                ],
              ]}
            />

            {extraFields.length > 0 && (
              <DetailSection title="Additional Details" items={extraFields} />
            )}

            {/* Payment Action Area */}
            {paid ? (
              <div
                role="status"
                className="bg-[#EFF8F1] border border-[#8EC69E] rounded-lg px-4 py-4 flex items-start gap-3 text-sm text-[#1D4E2A]"
              >
                <CheckCircle2 className="w-5 h-5 text-[#0E6B47] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  <strong>Payment Completed.</strong> Your registration and payment are confirmed.
                  Keep your Registration No. (<span className="font-mono font-semibold">{refId}</span>)
                  for conference check-in.
                </p>
              </div>
            ) : (
              <div className="bg-[#FDF6E7] border border-[#E6CA8A] rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-[#4D3407]">Payment Pending</p>
                  <p className="text-xs sm:text-sm text-[#6E4B0C] leading-relaxed">
                    Your registration is recorded, but payment has not been completed yet. Click
                    below to proceed to payment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0E6B6B] hover:bg-[#0A5454] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <CreditCard className="w-4 h-4" aria-hidden="true" />
                  Proceed to Payment
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
