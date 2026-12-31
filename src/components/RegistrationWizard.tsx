import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CreditCard,
  Eye,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CONFERENCE_CODE_KEY,
  FEE_STRUCTURE_URL,
  LAST_REGISTRATION_ID_KEY,
  SUBMIT_URL,
  formatAmount,
  formatDate,
  formatSize,
  isSafeHttpsUrl,
  parseBackendErrors,
  validateEmail,
  validatePhoneNumber,
  type Currency,
} from '../utils/registrationApi';
import { ToastViewport, type ToastItem, type ToastVariant } from './Toast';

// ---------------------------------------------------------------------------
// API configuration. Fees and submission MUST use the same server.
// ---------------------------------------------------------------------------
const SUBMIT_TIMEOUT_MS = 60_000;
const DEFAULT_PROOF_BYTES = 10 * 1024 * 1024;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

interface ApiFee {
  id: string;
  slab_code: string;
  currency: Currency;
  total_amount: string;
  base_amount: string | null;
  gst_amount: string | null;
  gst_rate_percent: string | null;
  fee_version: string;
  ends_at: string;
  is_current: boolean;
  available_for_registration: boolean;
}

interface ApiRow {
  code: string;
  name: string;
  group_code: string;
  kind: 'DELEGATE' | 'ACCOMPANYING';
  currency: Currency;
  available_for_registration: boolean;
  membership_required: boolean;
  minimum_age: number | null;
  requires_student_proof: boolean;
  student_proof_max_bytes: number | null;
  eligibility: string;
  fees: ApiFee[];
}

interface FeeStructure {
  conference_code: string;
  testing_mode: boolean;
  registration_window: { opens_at: string; closes_at: string; is_open: boolean };
  slabs: { code: string; label: string }[];
  groups: { code: string; label: string; row_codes: string[] }[];
  rows: ApiRow[];
  calculation: { max_accompanying_persons: number; live_payments_enabled: boolean; gst_note?: string };
}

async function fetchFeeStructure(signal?: AbortSignal): Promise<FeeStructure> {
  const res = await fetch(FEE_STRUCTURE_URL, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  });
  if (!res.ok) throw new Error(`Fee structure HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data?.rows) || !data.registration_window || !data.calculation) {
    throw new Error('Unexpected fee structure response');
  }
  return data as FeeStructure;
}

const currentFee = (row?: ApiRow | null) =>
  row?.available_for_registration
    ? row.fees.find((f) => f.is_current && f.available_for_registration) ?? null
    : null;

const accompanyingRow = (data: FeeStructure, currency: Currency) =>
  data.rows.find((r) => r.kind === 'ACCOMPANYING' && r.currency === currency) ?? null;

const isNonIapsm = (row: ApiRow) => /non[\s_-]*iapsm/i.test(`${row.code} ${row.name}`);

// ---------------------------------------------------------------------------
// Static reference data, kept only because PortalView.tsx imports it.
// The registration form does NOT use it.
// ---------------------------------------------------------------------------
export const REFERENCE_FEE_SLABS = [
  { index: 0 as const, label: 'Early Bird (14 Apr – 15 Aug 2027)', short: 'Early Bird', dates: '14 Apr–15 Aug 2027' },
  { index: 1 as const, label: 'Regular Slab (16 Aug – 30 Dec 2027)', short: 'Regular Slab', dates: '16 Aug–30 Dec 2027' },
  { index: 2 as const, label: 'Spot Registration', short: 'Spot Registration', dates: 'At Conference Desk' },
] as const;

interface FeeTriple {
  base: number;
  total: number;
}

interface RefCategory {
  id: string;
  group: 'National Delegates' | 'Post Graduate Students' | 'Others' | 'International';
  label: string;
  displayLabel: string;
  currency: Currency;
  requiresPgProof?: boolean;
  defaultMember?: 'yes' | 'no';
  forceMemberStatus?: boolean;
  fees: [FeeTriple, FeeTriple, FeeTriple];
  feeSource?: 'api' | 'reference';
  feeVersion?: string;
  feeEndsAt?: string;
  eligibility?: string;
}

export const REFERENCE_FEE_CATEGORIES: RefCategory[] = [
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
    displayLabel: 'International delegate / accompanying (USD)',
    currency: 'USD',
    fees: [
      { base: 450, total: 450 },
      { base: 550, total: 550 },
      { base: 650, total: 650 },
    ],
  },
];

const TITLE_OPTIONS = ['Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Prof.'];
const DESIGNATION_OPTIONS = [
  'Professor',
  'Additional Professor',
  'Associate Professor',
  'Assistant Professor',
  'Senior resident',
  'PG Students',
  'Other',
];
const INDIA_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const INITIAL_FORM = {
  categoryId: '',
  nameTitle: '',
  fullName: '',
  age: '',
  gender: '',
  designationPreset: '',
  designationOther: '',
  addressLine: '',
  addressPin: '',
  city: '',
  state: '',
  country: '',
  contactNumber: '',
  email: '',
  institutionName: '',
  institutionAddress: '',
  institutionCity: '',
  institutionState: '',
  institutionCountry: '',
  iapsmMember: '',
  iapsmMembershipNumber: '',
  medicalRegistrationNumber: '',
  medicalRegistrationState: '',
  medicalRegistrationCountry: '',
  foodPreference: '',
  accompanyingPersons: '',
  accompanyingCount: '',
  declarationAccepted: false,
};

type FormState = typeof INITIAL_FORM;
type TextKey = Exclude<keyof FormState, 'declarationAccepted'>;

const inputClass = (invalid?: boolean) =>
  `w-full px-3.5 py-2.5 text-base leading-normal bg-[#FAF8F4] border rounded-md text-[#171A21] placeholder:text-[#6B7280] focus:bg-white focus:outline-none transition-colors disabled:opacity-60 ${
    invalid ? 'border-[#A84426] focus:border-[#A84426]' : 'border-[#CFC5B2] focus:border-[#183D7A]'
  }`;

function Field(props: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 space-y-1.5 ${props.className ?? ''}`}>
      <label htmlFor={props.htmlFor} className="block text-sm font-semibold text-[#171A21] leading-snug">
        {props.label} *
      </label>
      {props.children}
      {props.hint && <p className="text-[13px] text-[#4A505E] leading-snug">{props.hint}</p>}
      {props.error && (
        <p role="alert" className="text-[13px] text-[#A84426] font-medium leading-snug break-words">
          {props.error}
        </p>
      )}
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4 pt-6 border-t border-[#EFEAE0]">
      <h3 className="text-xl sm:text-2xl font-bold text-[#171A21] tracking-normal">
        {title}
      </h3>
      {children}
    </section>
  );
}

export function RegistrationWizard() {
  const [data, setData] = useState<FeeStructure | null>(null);
  const [apiError, setApiError] = useState('');
  const [apiLoading, setApiLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('');
  const [profilePhotoError, setProfilePhotoError] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofError, setProofError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');
  const [paymentUrl, setPaymentUrl] = useState('');
  const [livePaymentsEnabled, setLivePaymentsEnabled] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const submittingRef = useRef(false);
  const backButtonRef = useRef<HTMLButtonElement | null>(null);
  const errorBannerRef = useRef<HTMLDivElement | null>(null);
  const toastSeq = useRef(0);

  const pushToast = useCallback((variant: ToastVariant, message: string, title?: string) => {
    const id = ++toastSeq.current;
    setToasts((prev) => [...prev.slice(-3), { id, variant, message, title }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (!profilePhoto) {
      setProfilePhotoPreview('');
      return;
    }
    const url = URL.createObjectURL(profilePhoto);
    setProfilePhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [profilePhoto]);

  useEffect(() => {
    const controller = new AbortController();
    setApiLoading(true);
    setApiError('');
    fetchFeeStructure(controller.signal)
      .then((res) => {
        setData(res);
        setLivePaymentsEnabled(Boolean(res.calculation.live_payments_enabled));
        if (res.conference_code) {
          try {
            window.localStorage.setItem(CONFERENCE_CODE_KEY, res.conference_code);
          } catch {
            // Ignore storage error
          }
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          const msg = `Could not load delegate categories and fees (${err.message}).`;
          setApiError(msg);
          pushToast('error', msg, 'Fee Structure Error');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setApiLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey, pushToast]);

  useEffect(() => {
    if (!reviewOpen) return;
    backButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submittingRef.current) setReviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reviewOpen]);

  // ---- Everything below is derived from the API response ----
  const delegateRows = data?.rows.filter((r) => r.kind === 'DELEGATE' && currentFee(r)) ?? [];
  const category = delegateRows.find((r) => r.code === form.categoryId) ?? null;
  const fee = currentFee(category);
  const guestRow = data && category ? accompanyingRow(data, category.currency) : null;
  const guestFee = currentFee(guestRow);
  const slabLabel = data?.slabs.find((s) => s.code === fee?.slab_code)?.label ?? fee?.slab_code ?? '';
  const maxGuests = data?.calculation.max_accompanying_persons ?? 0;
  const isOpen = Boolean(data?.registration_window.is_open);

  const isInternational = category?.currency === 'USD';
  const requiresProof = Boolean(category?.requires_student_proof);
  const maxProofBytes = category?.student_proof_max_bytes ?? DEFAULT_PROOF_BYTES;
  const forcedMember = category?.membership_required ? 'yes' : category && isNonIapsm(category) ? 'no' : '';

  const guestCount = form.accompanyingPersons === 'yes' ? Number(form.accompanyingCount) || 0 : 0;
  const total =
    (Math.round(Number(fee?.total_amount ?? 0) * 100) +
      guestCount * Math.round(Number(guestFee?.total_amount ?? 0) * 100)) / 100;
  const designation =
    form.designationPreset === 'Other' ? form.designationOther.trim() : form.designationPreset;

  const clearErrors = (...keys: string[]) =>
    setErrors((prev) => {
      const next = { ...prev };
      keys.forEach((k) => delete next[k]);
      return next;
    });

  const validateSingleField = (
    key: string,
    state: FormState = form,
    ctx: {
      row?: ApiRow | null;
      intl?: boolean;
      guestFeeVal?: ApiFee | null;
      photo?: File | null;
      proof?: File | null;
    } = {},
  ): string => {
    const activeRow = ctx.row !== undefined ? ctx.row : category;
    const intl = ctx.intl !== undefined ? ctx.intl : Boolean(isInternational);
    const activeGuestFee = ctx.guestFeeVal !== undefined ? ctx.guestFeeVal : guestFee;
    const activePhoto = ctx.photo !== undefined ? ctx.photo : profilePhoto;
    const activeProof = ctx.proof !== undefined ? ctx.proof : proofFile;
    const activeGuests =
      state.accompanyingPersons === 'yes' ? Number(state.accompanyingCount) || 0 : 0;

    switch (key) {
      case 'categoryId':
        return state.categoryId.trim() ? '' : 'Delegate category is required.';
      case 'nameTitle':
        return state.nameTitle.trim() ? '' : 'Title is required.';
      case 'fullName': {
        const val = state.fullName.trim();
        if (!val) return 'Full name is required.';
        if (val.length < 2) return 'Full name must be at least 2 characters.';
        if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(val)) {
          return 'Full name should contain only letters, spaces, dots, hyphens, or apostrophes.';
        }
        return '';
      }
      case 'age': {
        if (!state.age.trim()) return 'Age is required.';
        const ageNum = Number(state.age);
        if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
          return 'Age must be a whole number between 1 and 120.';
        }
        if (activeRow?.minimum_age && ageNum < activeRow.minimum_age) {
          return `This category requires age ${activeRow.minimum_age} or above.`;
        }
        return '';
      }
      case 'gender':
        return state.gender.trim() ? '' : 'Gender is required.';
      case 'designationPreset':
        return state.designationPreset.trim() ? '' : 'Designation is required.';
      case 'designationOther':
        if (state.designationPreset === 'Other' && !state.designationOther.trim()) {
          return 'Please enter your designation.';
        }
        return '';
      case 'addressLine':
        if (!state.addressLine.trim()) return 'Address is required.';
        if (state.addressLine.trim().length < 5) return 'Please enter your complete street address.';
        return '';
      case 'city':
        return state.city.trim() ? '' : 'City is required.';
      case 'state':
        return state.state.trim() ? '' : intl ? 'State / Province is required.' : 'State is required.';
      case 'addressPin': {
        const val = state.addressPin.trim();
        if (!val) return intl ? 'Postal code is required.' : 'PIN code is required.';
        if (!intl && !/^\d{6}$/.test(val)) return 'Indian PIN code must be exactly 6 digits.';
        if (intl && val.length < 3) return 'Enter a valid postal code.';
        return '';
      }
      case 'country':
        return intl && !state.country.trim() ? 'Country is required.' : '';
      case 'contactNumber':
        return validatePhoneNumber(state.contactNumber, intl);
      case 'email':
        return validateEmail(state.email);
      case 'institutionName':
        return state.institutionName.trim() ? '' : 'Institution name is required.';
      case 'institutionCity':
        return state.institutionCity.trim() ? '' : 'Institution city is required.';
      case 'institutionState':
        return state.institutionState.trim() ? '' : 'Institution state is required.';
      case 'institutionCountry':
        return intl && !state.institutionCountry.trim() ? 'Institution country is required.' : '';
      case 'institutionAddress':
        if (!state.institutionAddress.trim()) return 'Institution address is required.';
        if (state.institutionAddress.trim().length < 5) {
          return 'Please enter the complete institution address with PIN.';
        }
        return '';
      case 'iapsmMember':
        return state.iapsmMember.trim() ? '' : 'IAPSM membership status is required.';
      case 'iapsmMembershipNumber':
        if (state.iapsmMember === 'yes' && !state.iapsmMembershipNumber.trim()) {
          return 'IAPSM membership number is required for members.';
        }
        return '';
      case 'medicalRegistrationNumber':
        return state.medicalRegistrationNumber.trim()
          ? ''
          : 'Medical registration number is required.';
      case 'medicalRegistrationState':
        return state.medicalRegistrationState.trim()
          ? ''
          : 'Medical registration issuing state is required.';
      case 'medicalRegistrationCountry':
        return intl && !state.medicalRegistrationCountry.trim()
          ? 'Medical registration country is required.'
          : '';
      case 'foodPreference':
        return state.foodPreference.trim() ? '' : 'Food preference is required.';
      case 'accompanyingPersons':
        if (!state.accompanyingPersons.trim()) {
          return 'Accompanying persons (Yes or No) is required.';
        }
        if (state.accompanyingPersons === 'yes' && !activeGuestFee) {
          return 'Accompanying-person registration is not available right now.';
        }
        return '';
      case 'accompanyingCount':
        if (state.accompanyingPersons === 'yes') {
          if (!state.accompanyingCount.trim()) {
            return `Enter the number of accompanying persons (1 to ${maxGuests}).`;
          }
          if (!Number.isInteger(activeGuests) || activeGuests < 1 || activeGuests > maxGuests) {
            return `Enter a number from 1 to ${maxGuests}.`;
          }
        }
        return '';
      case 'profilePhoto':
        return activePhoto ? '' : 'Profile photo is required.';
      case 'studentProof':
        if (activeRow?.requires_student_proof && !activeProof) {
          return 'Please upload your student status proof.';
        }
        return '';
      case 'declarationAccepted':
        return state.declarationAccepted ? '' : 'Please accept the declaration.';
      default:
        return '';
    }
  };

  const applyFieldError = (key: string, msg: string) => {
    setErrors((prev) => {
      if (!msg) {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      if (prev[key] === msg) return prev;
      return { ...prev, [key]: msg };
    });
  };

  const touchAndValidate = (key: string, nextForm: FormState = form) => {
    setTouched((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    const msg = validateSingleField(key, nextForm);
    applyFieldError(key, msg);
  };

  const update = (key: keyof FormState, value: string | boolean) => {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    if (touched[key] || errors[key] || key === 'declarationAccepted') {
      const msg = validateSingleField(key, nextForm);
      applyFieldError(key, msg);
    }
    if (key === 'designationPreset' && value !== 'Other') {
      clearErrors('designationOther');
    }
    if (key === 'accompanyingPersons' && value !== 'yes') {
      clearErrors('accompanyingCount');
    }
  };

  const changeCategory = (code: string) => {
    const row = delegateRows.find((r) => r.code === code);
    const wasInternational = isInternational;
    const nowInternational = row?.currency === 'USD';
    setForm((prev) => {
      const member = row?.membership_required ? 'yes' : row && isNonIapsm(row) ? 'no' : '';
      return {
        ...prev,
        categoryId: code,
        iapsmMember: member,
        iapsmMembershipNumber: member === 'no' ? '' : prev.iapsmMembershipNumber,
        ...(wasInternational !== nowInternational
          ? { state: '', institutionState: '', medicalRegistrationState: '', addressPin: '' }
          : {}),
      };
    });
    setProofFile(null);
    setProofError('');
    setErrors({});
    setTouched({});
  };

  const changeProfilePhoto = (file: File | null) => {
    setProfilePhotoError('');
    if (!file) {
      setProfilePhoto(null);
      clearErrors('profilePhoto');
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
      const msg = 'Only JPG, PNG, or WebP images are accepted for profile photo.';
      setProfilePhoto(null);
      setProfilePhotoError(msg);
      pushToast('error', msg, 'Invalid Photo');
    } else if (file.size > MAX_PHOTO_BYTES) {
      const msg = `Photo is ${formatSize(file.size)}. Maximum allowed size is ${formatSize(MAX_PHOTO_BYTES)}.`;
      setProfilePhoto(null);
      setProfilePhotoError(msg);
      pushToast('error', msg, 'Photo Too Large');
    } else {
      setProfilePhoto(file);
      clearErrors('profilePhoto');
    }
  };

  const changeProof = (file: File | null) => {
    setProofFile(null);
    setProofError('');
    if (!file) return;
    if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
      const msg = 'Only PDF, JPG, or PNG files are accepted.';
      setProofError(msg);
      pushToast('error', msg, 'Invalid File');
    } else if (file.size > maxProofBytes) {
      const msg = `File is ${formatSize(file.size)}. The maximum is ${formatSize(maxProofBytes)}.`;
      setProofError(msg);
      pushToast('error', msg, 'File Too Large');
    } else {
      setProofFile(file);
      clearErrors('studentProof');
    }
  };

  const focusField = (fieldKey: string) => {
    const idMap: Record<string, string> = {
      declarationAccepted: 'reg-declaration',
      iapsmMember: 'reg-iapsm-yes',
      profilePhoto: 'reg-profilePhoto-card',
    };
    const el = document.getElementById(idMap[fieldKey] ?? `reg-${fieldKey}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
        el.focus({ preventScroll: true });
      }
    } else {
      errorBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const jumpToEdit = (sectionId: string, fieldKey?: string) => {
    setReviewOpen(false);
    setTimeout(() => {
      if (fieldKey) {
        focusField(fieldKey);
        return;
      }
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const validate = () => {
    const keysToValidate = [
      'categoryId',
      'accompanyingPersons',
      ...(form.accompanyingPersons === 'yes' ? ['accompanyingCount'] : []),
      'profilePhoto',
      'nameTitle',
      'fullName',
      'age',
      'gender',
      'designationPreset',
      ...(form.designationPreset === 'Other' ? ['designationOther'] : []),
      'contactNumber',
      'email',
      'addressLine',
      'city',
      'state',
      'addressPin',
      ...(isInternational ? ['country'] : []),
      'institutionName',
      'institutionCity',
      'institutionState',
      ...(isInternational ? ['institutionCountry'] : []),
      'institutionAddress',
      'iapsmMember',
      ...(form.iapsmMember === 'yes' ? ['iapsmMembershipNumber'] : []),
      'medicalRegistrationNumber',
      'medicalRegistrationState',
      ...(isInternational ? ['medicalRegistrationCountry'] : []),
      'foodPreference',
      ...(requiresProof ? ['studentProof'] : []),
      'declarationAccepted',
    ];

    const e: Record<string, string> = {};
    const allTouched: Record<string, boolean> = {};
    keysToValidate.forEach((key) => {
      allTouched[key] = true;
      const msg = validateSingleField(key);
      if (msg) e[key] = msg;
    });

    setTouched((prev) => ({ ...prev, ...allTouched }));
    setErrors(e);
    const keys = Object.keys(e);
    if (keys.length > 0) {
      pushToast(
        'error',
        `Please fix ${keys.length} highlighted ${keys.length === 1 ? 'field' : 'fields'} before previewing and submitting.`,
        'Validation Error',
      );
      setTimeout(() => focusField(keys[0]), 40);
      return false;
    }
    return true;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (submitSuccess) return;
    setSubmitError('');
    if (isOpen && validate()) setReviewOpen(true);
  };

  const handleProceedToPayment = () => {
    if (!submitSuccess) return;
    if (paymentUrl) {
      window.location.assign(paymentUrl);
      return;
    }
    pushToast(
      'info',
      livePaymentsEnabled
        ? 'Payment link was not returned by the server. Use Check Registration / Payment Status with your Registration ID to retry payment.'
        : `Your registration${submittedRef ? ` (${submittedRef})` : ''} is submitted. Online payment link will activate once live payments are enabled by the organisers.`,
      'Payment Pending',
    );
  };

  const submitRegistration = async () => {
    if (!category || !fee || submittingRef.current || submitSuccess) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError('');
    let sent = false;

    try {
      // Re-check the fee so the user never confirms an outdated amount.
      const latest = await fetchFeeStructure();
      const latestRow = latest.rows.find((r) => r.code === category.code);
      const latestFee = currentFee(latestRow);
      const latestGuest = currentFee(accompanyingRow(latest, category.currency));
      const changed =
        !latest.registration_window.is_open ||
        latestFee?.id !== fee.id ||
        latestFee?.total_amount !== fee.total_amount ||
        (guestCount > 0 &&
          (latestGuest?.id !== guestFee?.id || latestGuest?.total_amount !== guestFee?.total_amount));
      if (changed) {
        setData(latest);
        setLivePaymentsEnabled(Boolean(latest.calculation.live_payments_enabled));
        throw new Error('Fees or availability have changed. Please check the updated amount and confirm again.');
      }

      const payload = new FormData();
      const fields: Record<string, string> = {
        category_code: category.code,
        title: form.nameTitle,
        full_name: form.fullName.trim(),
        age: form.age,
        gender: form.gender,
        designation,
        designation_other: form.designationPreset === 'Other' ? designation : '',
        address: form.addressLine.trim(),
        pin_code: form.addressPin.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        contact_number: form.contactNumber.trim(),
        email: form.email.trim().toLowerCase(),
        institution_name: form.institutionName.trim(),
        institution_address: form.institutionAddress.trim(),
        institution_city: form.institutionCity.trim(),
        institution_state: form.institutionState.trim(),
        iapsm_member: form.iapsmMember,
        iapsm_membership_number: form.iapsmMembershipNumber.trim(),
        medical_registration_number: form.medicalRegistrationNumber.trim(),
        medical_registration_state: form.medicalRegistrationState.trim(),
        food_preference: form.foodPreference,
        accompanying_persons: form.accompanyingPersons,
        accompanying_count: String(guestCount),
        declaration_accepted: String(form.declarationAccepted),
        ...(isInternational
          ? {
              country: form.country.trim(),
              institution_country: form.institutionCountry.trim(),
              medical_registration_country: form.medicalRegistrationCountry.trim(),
            }
          : {}),
      };
      Object.entries(fields).forEach(([k, v]) => payload.append(k, v));
      if (profilePhoto) payload.append('profile_photo', profilePhoto, profilePhoto.name);
      if (requiresProof && proofFile) payload.append('student_proof', proofFile, proofFile.name);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
      sent = true;
      let response: Response;
      let text: string;
      try {
        response = await fetch(SUBMIT_URL, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: payload,
          signal: controller.signal,
        });
        text = await response.text();
      } finally {
        clearTimeout(timer);
      }
      sent = false;

      let body: unknown = text;
      try {
        body = text ? JSON.parse(text) : null;
      } catch {
        /* not JSON */
      }

      if (!response.ok) {
        const parsed = parseBackendErrors(body, `Server error (HTTP ${response.status})`);
        if (Object.keys(parsed.fieldErrors).length > 0) {
          setErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
          if (parsed.fieldErrors.studentProof) {
            setProofError(parsed.fieldErrors.studentProof);
          }
          if (parsed.fieldErrors.profilePhoto) {
            setProfilePhotoError(parsed.fieldErrors.profilePhoto);
          }
          setReviewOpen(false);
          const firstKey = Object.keys(parsed.fieldErrors)[0];
          setTimeout(() => focusField(firstKey), 80);
        }
        setSubmitError(parsed.generalMessage);
        pushToast('error', parsed.generalMessage, 'Submission Failed');
        return;
      }

      const bodyObj =
        body && typeof body === 'object' && !Array.isArray(body)
          ? (body as Record<string, unknown>)
          : {};
      const referenceRaw =
        bodyObj.temporary_registration_no ??
        bodyObj.registration_number ??
        bodyObj.registration_id ??
        bodyObj.reference ??
        bodyObj.id ??
        '';
      const reference = referenceRaw ? String(referenceRaw) : '';
      if (reference) {
        setSubmittedRef(reference);
        try {
          window.localStorage.setItem(LAST_REGISTRATION_ID_KEY, reference);
        } catch {
          // Ignore storage error
        }
      }

      const urlCandidate =
        bodyObj.payment_url ?? bodyObj.checkout_url ?? bodyObj.redirect_url ?? bodyObj.payment_link;
      if (isSafeHttpsUrl(urlCandidate)) {
        setPaymentUrl(urlCandidate);
      }
      setLivePaymentsEnabled(Boolean(latest.calculation.live_payments_enabled));

      const msg = `Registration submitted successfully${reference ? `. Reference: ${reference}` : ''}. Click "Proceed to Payment" to continue.`;
      setSubmitSuccess(msg);
      pushToast('success', msg, 'Registration Submitted');
    } catch (error) {
      const msg = sent
        ? 'No response from the server. Your registration may or may not have been received. Please check your email or Registration Status before trying again.'
        : error instanceof Error
          ? error.message
          : 'Submission failed. Please try again.';
      setSubmitError(msg);
      pushToast('error', msg, sent ? 'Timeout / No Response' : 'Submission Error');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // ---- Field renderers (live validation on blur & change) ----
  const textField = (
    key: TextKey,
    label: string,
    props: Record<string, unknown> = {},
    opts: { hint?: string; className?: string; rows?: number; onBlur?: () => void } = {},
  ) => {
    const shared = {
      id: `reg-${key}`,
      value: form[key],
      onChange: (e: { target: { value: string } }) => update(key, e.target.value),
      onBlur: () => {
        touchAndValidate(key);
        opts.onBlur?.();
      },
      'aria-invalid': Boolean(errors[key]),
      required: true,
      className: inputClass(Boolean(errors[key])),
      ...props,
    };
    return (
      <Field label={label} htmlFor={`reg-${key}`} error={errors[key]} hint={opts.hint} className={opts.className}>
        {opts.rows ? <textarea rows={opts.rows} {...shared} /> : <input type="text" {...shared} />}
      </Field>
    );
  };

  const selectField = (
    key: TextKey,
    label: string,
    options: (string | [string, string])[],
    extra: { className?: string; hint?: string } = {},
  ) => (
    <Field label={label} htmlFor={`reg-${key}`} error={errors[key]} {...extra}>
      <select
        id={`reg-${key}`}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
        onBlur={() => touchAndValidate(key)}
        aria-invalid={Boolean(errors[key])}
        required
        className={inputClass(Boolean(errors[key]))}
      >
        <option value="">Select</option>
        {options.map((o) => {
          const [value, text] = Array.isArray(o) ? o : [o, o];
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </Field>
  );

  const stateField = (key: TextKey, label: string) =>
    isInternational ? textField(key, `${label} / Province`) : selectField(key, label, INDIA_STATES);

  const genderLabel =
    form.gender === 'male' ? 'Male' : form.gender === 'female' ? 'Female' : form.gender === 'other' ? 'Other' : form.gender;
  const foodLabel =
    form.foodPreference === 'vegetarian'
      ? 'Vegetarian'
      : form.foodPreference === 'non-vegetarian'
        ? 'Non-vegetarian'
        : form.foodPreference;

  const previewSections: {
    id: string;
    sectionId: string;
    focusKey?: string;
    title: string;
    items: [string, string][];
  }[] = [
    {
      id: 'category',
      sectionId: 'reg-sec-category',
      focusKey: 'categoryId',
      title: 'Delegate Category & Accompanying Persons',
      items: [
        ['Delegate Category', category?.name ?? '—'],
        ['Fee Slab', slabLabel || '—'],
        [
          'Delegate Fee',
          category && fee
            ? `${formatAmount(fee.total_amount, category.currency)}${
                fee.base_amount
                  ? ` (${formatAmount(fee.base_amount, category.currency)} + ${formatAmount(
                      fee.gst_amount ?? 0,
                      category.currency,
                    )} GST)`
                  : ''
              }`
            : '—',
        ],
        [
          'Accompanying Persons',
          guestCount > 0 && category && guestFee
            ? `Yes — ${guestCount} (${formatAmount(guestFee.total_amount, category.currency)} each)`
            : 'No',
        ],
      ],
    },
    {
      id: 'personal',
      sectionId: 'reg-sec-personal',
      focusKey: 'fullName',
      title: 'Personal & Contact Details',
      items: [
        ['Full Name', `${form.nameTitle} ${form.fullName}`.trim()],
        ['Age / Gender', `${form.age} years · ${genderLabel}`],
        ['Designation', designation],
        ['Contact / WhatsApp', form.contactNumber],
        ['Email Address', form.email.trim().toLowerCase()],
        ['Address', form.addressLine],
        ['City', form.city],
        [isInternational ? 'State / Province' : 'State', form.state],
        [isInternational ? 'Postal Code' : 'PIN Code', form.addressPin],
        ...(isInternational ? ([['Country', form.country]] as [string, string][]) : []),
        ['Profile Photo', profilePhoto ? `${profilePhoto.name} (${formatSize(profilePhoto.size)})` : '—'],
      ],
    },
    {
      id: 'affiliation',
      sectionId: 'reg-sec-affiliation',
      focusKey: 'institutionName',
      title: 'Affiliation Details',
      items: [
        ['Institution Name', form.institutionName],
        ['Institution City', form.institutionCity],
        [isInternational ? 'Institution State / Province' : 'Institution State', form.institutionState],
        ...(isInternational ? ([['Institution Country', form.institutionCountry]] as [string, string][]) : []),
        ['Institution Address', form.institutionAddress],
      ],
    },
    {
      id: 'membership',
      sectionId: 'reg-sec-membership',
      focusKey: 'iapsmMember',
      title: 'IAPSM Membership',
      items: [
        ['Membership Status', form.iapsmMember === 'yes' ? 'IAPSM Member' : 'Not a Member'],
        ...(form.iapsmMember === 'yes'
          ? ([['Membership Number', form.iapsmMembershipNumber]] as [string, string][])
          : []),
      ],
    },
    {
      id: 'medical',
      sectionId: 'reg-sec-medical',
      focusKey: 'medicalRegistrationNumber',
      title: 'Medical Registration',
      items: [
        ['Medical Reg. Number', form.medicalRegistrationNumber],
        [isInternational ? 'Issuing State / Province' : 'Issuing State', form.medicalRegistrationState],
        ...(isInternational
          ? ([['Issuing Country', form.medicalRegistrationCountry]] as [string, string][])
          : []),
      ],
    },
    {
      id: 'food',
      sectionId: 'reg-sec-food',
      focusKey: 'foodPreference',
      title: 'Food Preference',
      items: [['Preference', foodLabel]],
    },
    ...(requiresProof
      ? [
          {
            id: 'proof',
            sectionId: 'reg-sec-proof',
            focusKey: 'studentProof',
            title: 'Student Status Proof',
            items: [
              [
                'Uploaded Proof',
                proofFile ? `${proofFile.name} (${formatSize(proofFile.size)})` : '—',
              ] as [string, string],
            ],
          },
        ]
      : []),
  ];

  const errorList = Object.entries(errors);
  const paymentEnabled = Boolean(submitSuccess);

  return (
    <article
      id="registration"
      aria-labelledby="registration-title"
      className="font-readable scroll-mt-32 space-y-6 text-[#171A21] leading-normal"
    >
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />

      <form
        id="reg-form"
        noValidate
        onSubmit={handleSubmit}
        autoComplete="off"
        className="bg-white border border-[#E0D8C8] rounded-xl p-4 sm:p-6 lg:p-10 space-y-7 sm:space-y-8 shadow-sm"
      >
        <header className="border-b border-[#EFEAE0] pb-5 space-y-2">
          <p className="text-sm font-semibold text-[#9A6A18]">
            55th Annual National Conference of IAPSM · Pre-Conf: 10th Feb 2028 · Main: 11–13th Feb 2028
          </p>
          <h2 id="registration-title" className="text-2xl sm:text-3xl font-bold text-[#171A21]">
            Delegate Registration Form
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A505E] leading-relaxed">
            Errors appear immediately as you complete each field. You will see a full preview with
            edit options before final submission.
          </p>
          {data?.testing_mode && (
            <p className="text-sm font-semibold text-[#A84426]">
              Testing mode: fees and submissions are for testing only.
            </p>
          )}
        </header>

        {errorList.length > 0 && (
          <div
            ref={errorBannerRef}
            role="alert"
            className="bg-[#FCF4F1] border border-[#E8C5B8] rounded-lg px-4 py-3.5 text-sm text-[#8B3218] space-y-2"
          >
            <p className="font-bold">
              Please fix {errorList.length} {errorList.length === 1 ? 'issue' : 'issues'} before
              previewing &amp; submitting (click any item to jump to that field):
            </p>
            <ul className="list-disc pl-5 space-y-1.5 break-words">
              {errorList.map(([key, message]) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => focusField(key)}
                    className="text-left underline decoration-[#A84426]/60 hover:text-[#66200D] cursor-pointer"
                  >
                    {message}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <section id="reg-sec-category" className="scroll-mt-24 space-y-4">
          <h3 className="text-xl sm:text-2xl font-bold text-[#171A21]">
            Delegate Category &amp; Accompanying Persons
          </h3>
          {apiLoading && (
            <p className="text-sm text-[#4A505E]" role="status">
              Loading categories and fees…
            </p>
          )}
          {apiError && (
            <p className="text-sm text-[#A84426] break-words" role="alert">
              {apiError}{' '}
              <button type="button" className="underline font-bold" onClick={() => setReloadKey((k) => k + 1)}>
                Retry
              </button>
            </p>
          )}
          {data && !isOpen && (
            <p className="text-[15px] text-[#A84426] font-medium">
              Registration is closed. Window: {formatDate(data.registration_window.opens_at)} to{' '}
              {formatDate(data.registration_window.closes_at)}.
            </p>
          )}

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              form.accompanyingPersons === 'yes' ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
            } gap-4 items-start`}
          >
            <div
              className={`min-w-0 space-y-1.5 sm:col-span-2 ${
                form.accompanyingPersons === 'yes' ? 'lg:col-span-6' : 'lg:col-span-8'
              }`}
            >
              <label htmlFor="reg-categoryId" className="block text-sm font-semibold text-[#171A21] leading-snug">
                Delegate Category *
              </label>
              <select
                id="reg-categoryId"
                aria-label="Delegate category"
                value={form.categoryId}
                onChange={(e) => changeCategory(e.target.value)}
                disabled={!isOpen || delegateRows.length === 0}
                required
                className={inputClass(Boolean(errors.categoryId))}
              >
                <option value="">Choose a delegate category</option>
                {data?.groups.map((group) => {
                  const rows = delegateRows.filter((r) => r.group_code === group.code);
                  if (!rows.length) return null;
                  return (
                    <optgroup key={group.code} label={group.label}>
                      {rows.map((r) => (
                        <option key={r.code} value={r.code}>
                          {r.name} — {formatAmount(currentFee(r)!.total_amount, r.currency)}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
              {errors.categoryId && (
                <p role="alert" className="text-[13px] text-[#A84426] font-medium">
                  {errors.categoryId}
                </p>
              )}
            </div>

            {selectField(
              'accompanyingPersons',
              'Accompanying Persons',
              [
                ['yes', 'Yes'],
                ['no', 'No'],
              ],
              {
                className:
                  form.accompanyingPersons === 'yes' ? 'lg:col-span-3' : 'sm:col-span-2 lg:col-span-4',
                hint:
                  guestFee && category
                    ? `${formatAmount(guestFee.total_amount, category.currency)} each`
                    : undefined,
              },
            )}

            {form.accompanyingPersons === 'yes' &&
              textField(
                'accompanyingCount',
                'Number',
                {
                  type: 'number',
                  min: 1,
                  max: maxGuests,
                },
                { className: 'lg:col-span-3' },
              )}
          </div>

          {category && fee && (
            <div className="bg-[#FAF8F4] border border-[#E0D8C8] rounded-lg px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div className="min-w-0 space-y-1 text-sm text-[#4A505E]">
                <p className="text-base font-bold text-[#171A21] break-words">{category.name}</p>
                <p className="break-words">
                  {slabLabel}
                  {fee.base_amount &&
                    ` · ${formatAmount(fee.base_amount, category.currency)} + ${formatAmount(fee.gst_amount ?? 0, category.currency)} GST (${Number(fee.gst_rate_percent)}%)`}
                </p>
                <p>Valid before {formatDate(fee.ends_at)}</p>
                {category.eligibility && <p>{category.eligibility}</p>}
                {requiresProof && (
                  <p className="text-[#A84426] font-semibold">
                    * Student proof required (max {formatSize(maxProofBytes)})
                  </p>
                )}
              </div>
              <p className="text-xl font-bold text-[#183D7A] tabular-nums shrink-0">
                {formatAmount(fee.total_amount, category.currency)}
              </p>
            </div>
          )}
        </section>

        <Section id="reg-sec-personal" title="Personal & Contact Details">
          {/* Profile Photo Upload (Compulsory) */}
          <div
            id="reg-profilePhoto-card"
            className={`scroll-mt-24 bg-[#FAF8F4] border rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 transition-colors ${
              profilePhotoError || errors.profilePhoto ? 'border-[#A84426]' : 'border-[#E0D8C8]'
            }`}
          >
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-[#CFC5B2] bg-white overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
              {profilePhotoPreview ? (
                <img
                  src={profilePhotoPreview}
                  alt="Uploaded delegate profile photo preview"
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#5A6270] gap-1 px-2 text-center">
                  <Camera className="w-6 h-6 text-[#183D7A]/70" aria-hidden="true" />
                  <span className="text-xs font-medium leading-tight">No Photo</span>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 w-full space-y-2 text-center sm:text-left">
              <div className="space-y-1">
                <label
                  htmlFor="reg-profilePhoto"
                  className="block text-base font-bold text-[#171A21]"
                >
                  Profile Photo *
                </label>
                <p className="text-sm text-[#4A505E] leading-relaxed">
                  Upload a clear, passport-style headshot for your conference badge &amp; delegate
                  profile (compulsory). Accepted: JPG, PNG, or WebP (max {formatSize(MAX_PHOTO_BYTES)}).
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center sm:justify-start gap-2.5 pt-1">
                <label
                  htmlFor="reg-profilePhoto"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#183D7A] bg-white border border-[#183D7A] hover:bg-[#183D7A] hover:text-white rounded-md cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  {profilePhoto ? 'Change Photo' : 'Upload Photo'}
                  <input
                    id="reg-profilePhoto"
                    type="file"
                    required
                    aria-required="true"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={(e) => {
                      changeProfilePhoto(e.target.files?.[0] ?? null);
                      e.currentTarget.value = '';
                    }}
                    className="sr-only"
                  />
                </label>

                {profilePhoto && (
                  <button
                    type="button"
                    onClick={() => changeProfilePhoto(null)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#A84426] bg-white border border-[#E8C5B8] hover:bg-[#FCF4F1] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>

              {profilePhoto && (
                <p className="text-[13px] text-[#0E6B6B] font-semibold truncate">
                  Selected: {profilePhoto.name} ({formatSize(profilePhoto.size)})
                </p>
              )}
              {(profilePhotoError || errors.profilePhoto) && (
                <p role="alert" className="text-[13px] text-[#A84426] font-medium break-words">
                  {profilePhotoError || errors.profilePhoto}
                </p>
              )}
            </div>
          </div>

          {/* Row 1: Title, Full Name, Age, Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 sm:gap-4 items-start">
            {selectField('nameTitle', 'Title', TITLE_OPTIONS, {
              className: 'sm:col-span-3 lg:col-span-2',
            })}
            {textField('fullName', 'Full Name', {}, {
              className: 'sm:col-span-9 lg:col-span-6',
            })}
            {textField(
              'age',
              'Age (Years)',
              { type: 'number', min: category?.minimum_age ?? 1, max: 120 },
              { className: 'sm:col-span-4 lg:col-span-2' },
            )}
            {selectField(
              'gender',
              'Gender',
              [['male', 'Male'], ['female', 'Female'], ['other', 'Other']],
              { className: 'sm:col-span-8 lg:col-span-2' },
            )}
          </div>

          {/* Row 2: Designation (+ Other), Mobile, Email */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              form.designationPreset === 'Other' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-3.5 sm:gap-4 items-start`}
          >
            {selectField('designationPreset', 'Designation', DESIGNATION_OPTIONS)}
            {form.designationPreset === 'Other' &&
              textField('designationOther', 'Other — Please Specify')}
            {textField(
              'contactNumber',
              'Contact (preferably WhatsApp)',
              {
                type: 'tel',
                inputMode: 'tel',
                placeholder: isInternational ? '+1 4155552671' : '9876543210 or +91 9876543210',
              },
              {
                hint: isInternational
                  ? 'Include +country code (e.g. +1, +44, +971)'
                  : '10-digit Indian mobile or +country code',
              },
            )}
            {textField(
              'email',
              'Email',
              {
                type: 'email',
                placeholder: 'name@example.com',
                className: `${inputClass(Boolean(errors.email))} lowercase`,
              },
              {
                className: form.designationPreset === 'Other' ? '' : 'sm:col-span-2 lg:col-span-1',
              },
            )}
          </div>

          {/* Row 3: Full Address */}
          {textField('addressLine', 'Address', {}, { rows: 2 })}

          {/* Row 4: City, State, PIN / Postal Code (+ Country if international) */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              isInternational ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-3.5 sm:gap-4 items-start`}
          >
            {textField('city', 'City')}
            {stateField('state', 'State')}
            {textField(
              'addressPin',
              isInternational ? 'Postal Code' : 'PIN',
              {
                maxLength: isInternational ? 12 : 6,
                inputMode: isInternational ? 'text' : 'numeric',
              },
            )}
            {isInternational && textField('country', 'Country')}
          </div>
        </Section>

        <Section id="reg-sec-affiliation" title="Affiliation Details">
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              isInternational ? 'lg:grid-cols-4' : 'lg:grid-cols-12'
            } gap-3.5 sm:gap-4 items-start`}
          >
            {textField('institutionName', 'Institution Name', {}, {
              className: isInternational ? '' : 'sm:col-span-2 lg:col-span-6',
            })}
            {textField('institutionCity', 'Institution City', {}, {
              className: isInternational ? '' : 'lg:col-span-3',
            })}
            {isInternational ? (
              <>
                {stateField('institutionState', 'Institution State')}
                {textField('institutionCountry', 'Institution Country')}
              </>
            ) : (
              <div className="min-w-0 lg:col-span-3">
                {stateField('institutionState', 'Institution State')}
              </div>
            )}
          </div>
          {textField('institutionAddress', 'Institution Address With PIN', {}, { rows: 2 })}
        </Section>

        <Section id="reg-sec-membership" title="IAPSM Membership">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <fieldset className="space-y-2 md:col-span-5">
              <legend className="text-sm font-semibold text-[#171A21]">Membership Status *</legend>
              {forcedMember && (
                <p className="text-[13px] text-[#4A505E]">Set automatically by your delegate category.</p>
              )}
              <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-1">
                {[['yes', 'Member'], ['no', 'Not a Member']].map(([value, label]) => (
                  <label key={value} className="inline-flex items-center gap-2 text-[15px] text-[#171A21] cursor-pointer">
                    <input
                      id={value === 'yes' ? 'reg-iapsm-yes' : 'reg-iapsm-no'}
                      type="radio"
                      name="iapsmMember"
                      checked={form.iapsmMember === value}
                      disabled={Boolean(forcedMember) && forcedMember !== value}
                      onChange={() => {
                        setForm((prev) => ({
                          ...prev,
                          iapsmMember: value,
                          iapsmMembershipNumber: value === 'no' ? '' : prev.iapsmMembershipNumber,
                        }));
                        clearErrors('iapsmMember', 'iapsmMembershipNumber');
                      }}
                      className="w-4 h-4 accent-[#183D7A]"
                    />
                    {label}
                  </label>
                ))}
              </div>
              {errors.iapsmMember && (
                <p role="alert" className="text-[13px] text-[#A84426] font-medium">
                  {errors.iapsmMember}
                </p>
              )}
            </fieldset>

            {form.iapsmMember === 'yes' &&
              textField('iapsmMembershipNumber', 'IAPSM Membership Number', {}, {
                className: 'md:col-span-7',
              })}
          </div>
        </Section>

        <Section id="reg-sec-medical" title="Medical Registration">
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              isInternational ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
            } gap-3.5 sm:gap-4 items-start`}
          >
            {textField('medicalRegistrationNumber', 'Medical Registration Number')}
            {stateField('medicalRegistrationState', 'Issuing State')}
            {isInternational && textField('medicalRegistrationCountry', 'Issuing Country')}
          </div>
        </Section>

        <Section id="reg-sec-food" title="Food Preference">
          <div className="max-w-sm">
            {selectField('foodPreference', 'Food Preference', [
              ['vegetarian', 'Vegetarian'],
              ['non-vegetarian', 'Non-vegetarian'],
            ])}
          </div>
        </Section>

        {category && fee && (
          <section aria-live="polite" className="bg-[#FAF8F4] border border-[#E0D8C8] rounded-xl p-4 sm:p-5 space-y-2">
            <p className="text-base font-bold text-[#171A21]">Fee Preview · {slabLabel}</p>
            <p className="text-sm sm:text-[15px] text-[#3E434E] tabular-nums break-words">
              Delegate: {formatAmount(fee.total_amount, category.currency)}
              {guestCount > 0 && guestFee &&
                ` + ${guestCount} × ${formatAmount(guestFee.total_amount, category.currency)} (Accompanying)`}
            </p>
            {!isInternational && <p className="text-[13px] text-[#4A505E]">INR amounts include GST.</p>}
            <p className="pt-1">
              <span className="text-2xl sm:text-3xl font-bold text-[#183D7A] tabular-nums">
                {formatAmount(total, category.currency)}
              </span>{' '}
              <span className="text-sm font-medium text-[#4A505E]">Total Due</span>
            </p>
          </section>
        )}

        {requiresProof && (
          <Section id="reg-sec-proof" title="Student Status Proof">
            <label className="flex items-center gap-3 px-4 py-3 max-w-lg rounded-md border border-dashed border-[#BFA982] bg-[#FAF8F4] hover:border-[#183D7A] cursor-pointer">
              <Upload className="w-4 h-4 text-[#183D7A] shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium text-[#171A21] truncate">
                {proofFile
                  ? `${proofFile.name} (${formatSize(proofFile.size)})`
                  : `Choose PDF, JPG, or PNG (max ${formatSize(maxProofBytes)})`}
              </span>
              <input
                key={form.categoryId}
                id="reg-studentProof"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => changeProof(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
            {(proofError || errors.studentProof) && (
              <p role="alert" className="text-[13px] text-[#A84426] font-medium break-words">
                {proofError || errors.studentProof}
              </p>
            )}
          </Section>
        )}

        <Section title="Declaration">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              id="reg-declaration"
              type="checkbox"
              checked={form.declarationAccepted}
              onChange={(e) => update('declarationAccepted', e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#183D7A] shrink-0"
            />
            <span className="text-sm sm:text-[15px] text-[#2F3440] leading-relaxed">
              I declare that the information provided is true and correct and I agree to abide by the
              conference rules and regulations.
            </span>
          </label>
          {errors.declarationAccepted && (
            <p role="alert" className="text-[13px] text-[#A84426] font-medium">
              {errors.declarationAccepted}
            </p>
          )}
        </Section>

        <div
          role="note"
          className="bg-[#FDF6E7] border border-[#E6CA8A] rounded-lg px-4 py-3.5 flex items-start gap-3 text-sm sm:text-[15px] text-[#5C3E08]"
        >
          <AlertTriangle className="w-5 h-5 text-[#B07C25] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Important:</strong> Please be careful with your data. Before submitting, please
            check all details carefully.
          </p>
        </div>

        {submitSuccess && (
          <div
            role="status"
            className="rounded-md border border-[#B7D8C0] bg-[#F0F8F1] px-4 py-3.5 text-sm sm:text-[15px] text-[#1E4F2A] space-y-1.5"
          >
            <p className="font-semibold">{submitSuccess}</p>
            <p className="text-sm">
              You can also check your status anytime in{' '}
              <a href="#status" className="underline font-bold text-[#183D7A]">
                Check Registration / Payment Status
              </a>
              .
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-[#EFEAE0] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 text-sm">
            <p className="text-[#4A505E]">Fields marked with * are mandatory.</p>
            {errorList.length > 0 && (
              <p className="text-[#A84426] font-semibold">
                {errorList.length} validation {errorList.length === 1 ? 'error needs' : 'errors need'} attention before preview.
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <button
              type="submit"
              disabled={!isOpen || Boolean(submitSuccess)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-[15px] font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] disabled:opacity-60 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
            >
              {submitSuccess ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
              {submitSuccess ? 'Registration Submitted' : 'Preview & Submit Registration'}
            </button>
            <button
              type="button"
              onClick={handleProceedToPayment}
              disabled={!paymentEnabled}
              title={
                paymentEnabled
                  ? 'Proceed to online payment'
                  : 'Complete and submit your registration to enable payment'
              }
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-[15px] font-semibold text-white bg-[#0E6B6B] hover:bg-[#0A5454] disabled:bg-[#9DA7B3] disabled:opacity-70 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
            >
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              Proceed to Payment
            </button>
          </div>
        </div>
      </form>

      {reviewOpen && category && fee && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reg-review-title"
          className="font-readable fixed inset-0 z-50 bg-[#0A1326]/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => !isSubmitting && setReviewOpen(false)}
        >
          <div
            className="bg-white border border-[#E0D8C8] rounded-xl max-w-3xl w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Modal Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-[#EFEAE0] bg-[#FAF8F4] flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs sm:text-[13px] font-semibold text-[#9A6A18]">
                  Final Verification
                </p>
                <h3
                  id="reg-review-title"
                  className="text-xl sm:text-2xl font-bold text-[#171A21]"
                >
                  Preview Your Registration
                </h3>
                <p className="text-sm text-[#4A505E] leading-snug">
                  Review every detail carefully. Use any <strong>Edit</strong> button to make changes
                  before final submission.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close registration preview"
                disabled={isSubmitting}
                onClick={() => setReviewOpen(false)}
                className="p-1.5 text-[#4A505E] hover:text-[#171A21] hover:bg-[#EFEAE0] rounded-md shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Full Preview Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              {/* Identity & Fee Hero Banner */}
              <div className="rounded-xl bg-[#0D172A] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {profilePhotoPreview ? (
                    <img
                      src={profilePhotoPreview}
                      alt="Delegate profile photo"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover object-top border-2 border-[#E8C57B] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                      <Camera className="w-6 h-6 text-white/70" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-lg sm:text-xl font-bold text-white break-words">
                      {form.nameTitle} {form.fullName}
                    </p>
                    <p className="text-sm text-[#E8C57B] font-medium break-words">{category.name}</p>
                    <p className="text-[13px] text-white/85">{slabLabel}</p>
                  </div>
                </div>

                <div className="sm:text-right border-t border-white/15 pt-3 sm:border-t-0 sm:pt-0 shrink-0">
                  <p className="text-xs font-semibold text-white/80">Total Due</p>
                  <p className="text-2xl font-bold text-[#E8C57B] tabular-nums">
                    {formatAmount(total, category.currency)}
                  </p>
                  {!isInternational && (
                    <p className="text-xs text-white/80">Inclusive of GST</p>
                  )}
                </div>
              </div>

              {/* Sectioned Full Details with Edit Buttons */}
              <div className="space-y-3.5">
                {previewSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="border border-[#E0D8C8] rounded-lg overflow-hidden bg-white"
                  >
                    <div className="px-4 py-3 bg-[#FAF8F4] border-b border-[#EFEAE0] flex items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-[#171A21] min-w-0">
                        {sec.title}
                      </h4>
                      {!submitSuccess && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => jumpToEdit(sec.sectionId, sec.focusKey)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-[13px] font-semibold text-[#183D7A] bg-white border border-[#CFC5B2] hover:border-[#183D7A] hover:bg-[#F4F0E7] rounded transition-colors shrink-0 disabled:opacity-50"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          Edit
                        </button>
                      )}
                    </div>
                    <dl className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                      {sec.items.map(([label, value]) => (
                        <div key={label} className="min-w-0 space-y-0.5">
                          <dt className="text-xs font-semibold text-[#525866]">
                            {label}
                          </dt>
                          <dd className="text-sm sm:text-[15px] text-[#171A21] font-medium break-words">
                            {value || '—'}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="bg-[#FDF6E7] border border-[#E6CA8A] rounded-lg px-4 py-3 flex items-start gap-2.5 text-sm text-[#5C3E08]">
                <AlertTriangle className="w-4 h-4 text-[#B07C25] shrink-0 mt-1" aria-hidden="true" />
                <p className="leading-relaxed">
                  <strong>Declaration accepted:</strong> I declare that the information shown above
                  is true and correct. Click <strong>Confirm &amp; Final Submit</strong> only after
                  verifying all details.
                </p>
              </div>

              {submitError && (
                <p role="alert" className="rounded-md border border-[#E8C5B8] bg-[#FCF4F1] px-3.5 py-2.5 text-sm text-[#8B3218] break-words">
                  Submission failed: {submitError}
                </p>
              )}
              {submitSuccess && (
                <p role="status" className="rounded-md border border-[#B7D8C0] bg-[#F0F8F1] px-3.5 py-2.5 text-sm text-[#1E4F2A] break-words">
                  {submitSuccess}
                </p>
              )}
            </div>

            {/* Sticky Modal Footer */}
            <div className="px-4 sm:px-6 py-3.5 border-t border-[#EFEAE0] bg-[#FAF8F4] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 shrink-0">
              <button
                ref={backButtonRef}
                type="button"
                onClick={() => setReviewOpen(false)}
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-5 text-[15px] font-semibold text-[#183D7A] bg-white border border-[#183D7A] hover:bg-[#F4F0E7] rounded-md disabled:opacity-60 transition-colors"
              >
                {!submitSuccess && <Pencil className="w-4 h-4" aria-hidden="true" />}
                {submitSuccess ? 'Close' : 'Edit Details'}
              </button>
              {!submitSuccess ? (
                <button
                  type="button"
                  onClick={submitRegistration}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-6 text-[15px] font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] disabled:opacity-60 disabled:cursor-not-allowed rounded-md transition-colors"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  {isSubmitting ? 'Submitting registration…' : 'Confirm & Final Submit'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-6 text-[15px] font-semibold text-white bg-[#0E6B6B] hover:bg-[#0A5454] rounded-md transition-colors"
                >
                  <CreditCard className="w-4 h-4" aria-hidden="true" />
                  Proceed to Payment
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}