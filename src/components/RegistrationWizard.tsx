import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, Check, Upload, X } from 'lucide-react';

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
  requiresPgProof?: boolean;
  defaultMember?: 'yes' | 'no';
  forceMemberStatus?: boolean;
  fees: [FeeTriple, FeeTriple, FeeTriple]; // API fees are repeated across slabs until separate slabs are provided.
  feeSource?: 'api' | 'reference';
  feeVersion?: string;
  feeEndsAt?: string;
  eligibility?: string;
}

export const REFERENCE_FEE_SLABS = [
  {
    index: 0 as const,
    label: 'Early Bird (14 Apr – 15 Aug 2027)',
    short: 'Early Bird',
    dates: '14 Apr–15 Aug 2027',
  },
  {
    index: 1 as const,
    label: 'Regular Slab (16 Aug – 30 Dec 2027)',
    short: 'Regular Slab',
    dates: '16 Aug–30 Dec 2027',
  },
  {
    index: 2 as const,
    label: 'Spot Registration',
    short: 'Spot Registration',
    dates: 'At Conference Desk',
  },
] as const;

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

const TITLE_OPTIONS = ['Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Prof.'] as const;

const DESIGNATION_OPTIONS = [
  'Professor',
  'Additional Professor',
  'Associate Professor',
  'Assistant Professor',
  'Senior resident',
  'PG Students',
  'Other',
] as const;

const INDIA_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

const INDIA_STATES_SET = new Set<string>(INDIA_STATES);
const MAX_PROOF_BYTES = 500 * 1024; // 500 KB

function getCurrentSlabIndexIst(): 0 | 1 | 2 {
  try {
    const istDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    if (istDate <= '2027-08-15') return 0;
    if (istDate <= '2027-12-30') return 1;
    return 2;
  } catch {
    return 0;
  }
}

const formatAmount = (amount: number, currency: 'INR' | 'USD') =>
  `${currency === 'INR' ? '₹' : '$'}${amount.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US')}`;

interface FormState {
  categoryId: string;
  nameTitle: string;
  fullName: string;
  age: string;
  gender: string;
  designationPreset: string;
  designationOther: string;
  addressLine: string;
  addressPin: string;
  city: string;
  state: string;
  contactNumber: string;
  email: string;
  institutionName: string;
  institutionAddress: string;
  institutionCity: string;
  institutionState: string;
  iapsmMember: '' | 'yes' | 'no';
  iapsmMembershipNumber: string;
  medicalRegistrationNumber: string;
  medicalRegistrationState: string;
  foodPreference: string;
  accompanyingPersons: '' | 'yes' | 'no';
  accompanyingCount: string;
  declarationAccepted: boolean;
}

const INITIAL_FORM: FormState = {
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
  contactNumber: '',
  email: '',
  institutionName: '',
  institutionAddress: '',
  institutionCity: '',
  institutionState: '',
  iapsmMember: '',
  iapsmMembershipNumber: '',
  medicalRegistrationNumber: '',
  medicalRegistrationState: '',
  foodPreference: '',
  accompanyingPersons: '',
  accompanyingCount: '',
  declarationAccepted: false,
};

export function RegistrationWizard() {

const API_BASE = 'https://api-iapsmcon.tallylink.in:8443/api/v1/registration';

interface ApiCategory {
  code: string;
  name: string;
  eligibility: string;
  membership_required: boolean;
}

interface ApiFee {
  category_code: string;
  amount: string;
  currency: 'INR' | 'USD';
  fee_version: string;
  ends_at: string;
}

   // ---- API state ----
  const [apiCategories, setApiCategories] = useState<ApiCategory[] | null>(null);
  const [apiFees, setApiFees] = useState<ApiFee[] | null>(null);
  const [apiError, setApiError] = useState<string>('');
  const [apiLoading, setApiLoading] = useState(true);

  // Supports both plain arrays and common API envelopes, including DRF pagination.
  const extractApiArray = <T,>(payload: unknown, candidateKeys: string[]): T[] => {
    if (Array.isArray(payload)) return payload as T[];
    if (!payload || typeof payload !== 'object') return [];

    const record = payload as Record<string, unknown>;
    for (const key of candidateKeys) {
      const value = record[key];
      if (Array.isArray(value)) return value as T[];
    }

    // Some APIs wrap the actual response inside { data: ... }.
    if (record.data && typeof record.data === 'object') {
      return extractApiArray<T>(record.data, candidateKeys);
    }
    return [];
  };

  useEffect(() => {
    let cancelled = false;

    async function loadApiData() {
      setApiLoading(true);
      setApiError('');
      try {
        const [catRes, feeRes] = await Promise.all([
          fetch(`${API_BASE}/categories/`, { headers: { Accept: 'application/json' } }),
          fetch(`${API_BASE}/fees/`, { headers: { Accept: 'application/json' } }),
        ]);
        if (!catRes.ok) throw new Error(`Categories HTTP ${catRes.status}`);
        if (!feeRes.ok) throw new Error(`Fees HTTP ${feeRes.status}`);

        const [catPayload, feePayload] = await Promise.all([catRes.json(), feeRes.json()]);
        // Categories may be [] or { count, next, previous, results: [] }.
        // Fees may be [] or { conference_code, fees: [] }.
        const cats = extractApiArray<ApiCategory>(catPayload, ['results', 'categories', 'data']);
        const fees = extractApiArray<ApiFee>(feePayload, ['fees', 'results', 'data']);

        if (!cats.length || !fees.length) {
          const catShape = Array.isArray(catPayload) ? 'array' : Object.keys((catPayload ?? {}) as object).join(', ') || typeof catPayload;
          const feeShape = Array.isArray(feePayload) ? 'array' : Object.keys((feePayload ?? {}) as object).join(', ') || typeof feePayload;
          throw new Error(`No category/fee records found. Categories response keys: [${catShape}]; fees response keys: [${feeShape}].`);
        }

        const validCats = cats.filter((item) => item && typeof item.code === 'string' && typeof item.name === 'string');
        const validFees = fees.filter((item) => item && typeof item.category_code === 'string' && item.amount !== undefined);
        if (!validCats.length || !validFees.length) {
          throw new Error('API data fields do not match the expected category (code, name) and fee (category_code, amount) fields.');
        }

        if (!cancelled) {
          setApiCategories(validCats);
          setApiFees(validFees);
        }
      } catch (err) {
        if (!cancelled) {
          setApiError(
            err instanceof Error
              ? `Could not load live delegate categories and fees (${err.message}).`
              : 'Could not load live delegate categories and fees.',
          );
        }
      } finally {
        if (!cancelled) setApiLoading(false);
      }
    }

    loadApiData();
    return () => {
      cancelled = true;
    };
  }, []);

  const delegateCategories = useMemo<RefCategory[]>(() => {
    // Delegate categories and fees are sourced exclusively from the live API.
    if (apiCategories === null || apiFees === null) return [];

    return apiCategories.flatMap((category) => {
      const apiFee = apiFees.find((fee) => fee.category_code === category.code);
      if (!apiFee) return [];

      const amount = Number(apiFee.amount);
      if (!Number.isFinite(amount) || amount < 0) return [];

      const currency = apiFee.currency === 'USD' ? 'USD' : 'INR';
      const feeTriple = { base: amount, total: amount };
      const categoryText = `${category.code} ${category.name} ${category.eligibility ?? ''}`.toLowerCase();
      const isPgCategory = /post.?graduate|\bpg\b|pg student|pg resident/.test(categoryText);
      const group: RefCategory['group'] = isPgCategory
        ? 'Post Graduate Students'
        : currency === 'USD'
          ? 'International'
          : 'National Delegates';
      return [{
        id: category.code,
        group,
        label: category.name,
        displayLabel: category.name,
        currency,
        requiresPgProof: isPgCategory,
        defaultMember: category.membership_required ? 'yes' : 'no',
        forceMemberStatus: /iapsm/.test(categoryText),
        eligibility: category.eligibility,
        fees: [feeTriple, feeTriple, feeTriple] as [FeeTriple, FeeTriple, FeeTriple],
        feeSource: 'api' as const,
        feeVersion: apiFee.fee_version,
        feeEndsAt: apiFee.ends_at,
      }];
    });
  }, [apiCategories, apiFees]);
  const domesticGuest = useMemo(
    () => REFERENCE_FEE_CATEGORIES.find((c) => c.id === 'accompanying')!,
    [],
  );
  const internationalGuest = useMemo(
    () => REFERENCE_FEE_CATEGORIES.find((c) => c.id === 'international')!,
    [],
  );

  const slabIndex = useMemo(() => getCurrentSlabIndexIst(), []);
  const activeSlab = REFERENCE_FEE_SLABS[slabIndex];

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [studentProofFile, setStudentProofFile] = useState<File | null>(null);
  const [studentProofError, setStudentProofError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorSummary, setErrorSummary] = useState<string[]>([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const backButtonRef = useRef<HTMLButtonElement | null>(null);
  const errorBannerRef = useRef<HTMLDivElement | null>(null);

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

  const activeCategory = useMemo(
    () => delegateCategories.find((c) => c.id === form.categoryId) ?? null,
    [delegateCategories, form.categoryId],
  );

  const requiresPgProof = Boolean(activeCategory?.requiresPgProof);
  const forceMemberStatus = Boolean(activeCategory?.forceMemberStatus);
  const isDomestic = activeCategory ? activeCategory.currency === 'INR' : true;

  const accompanyingGuestCount = useMemo(() => {
    if (form.accompanyingPersons !== 'yes') return 0;
    const parsed = Number.parseInt(form.accompanyingCount, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return 0;
    return Math.min(50, parsed);
  }, [form.accompanyingPersons, form.accompanyingCount]);

  const quote = useMemo(() => {
    if (!activeCategory) return null;
    const delegateFee = activeCategory.fees[slabIndex];
    const perGuest = (activeCategory.currency === 'INR' ? domesticGuest : internationalGuest).fees[
      slabIndex
    ];
    const accompanyingSubtotal = accompanyingGuestCount * perGuest.total;
    return {
      currency: activeCategory.currency,
      tierLabel: activeCategory.feeSource === 'api'
        ? `${activeCategory.displayLabel} · Current API fee`
        : `${activeCategory.displayLabel} · ${activeSlab.short}`,
      delegateAmount: delegateFee.total,
      accompanyingGuestCount,
      accompanyingUnitAmount: perGuest.total,
      accompanyingSubtotal,
      total: delegateFee.total + accompanyingSubtotal,
    };
  }, [activeCategory, slabIndex, activeSlab.short, domesticGuest, internationalGuest, accompanyingGuestCount]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleCategoryChange = (cat: RefCategory) => {
    setForm((prev) => ({
      ...prev,
      categoryId: cat.id,
      iapsmMember: cat.forceMemberStatus ? 'yes' : cat.defaultMember ?? prev.iapsmMember,
      iapsmMembershipNumber: cat.defaultMember === 'no' && !cat.forceMemberStatus ? '' : prev.iapsmMembershipNumber,
    }));
    if (!cat.requiresPgProof) {
      setStudentProofFile(null);
      setStudentProofError('');
    }
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.categoryId;
      delete next.studentProof;
      if (cat.defaultMember) delete next.iapsmMember;
      return next;
    });
  };

  const handleProofFileChange = (file: File | null) => {
    if (!file) {
      setStudentProofFile(null);
      setStudentProofError('');
      return;
    }
    const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const allowedExtensions = /\.(pdf|jpe?g|png)$/i;
    if (!allowedMimeTypes.includes(file.type) && !allowedExtensions.test(file.name)) {
      setStudentProofFile(null);
      setStudentProofError('Only PDF, JPG, or PNG files are accepted.');
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      setStudentProofFile(null);
      setStudentProofError(
        `Student proof file exceeds 500 KB (${(file.size / 1024).toFixed(1)} KB). Please upload a smaller file.`,
      );
      return;
    }
    setStudentProofFile(file);
    setStudentProofError('');
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.studentProof;
      return next;
    });
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!form.categoryId) {
      errors.categoryId = 'Please select a delegate category.';
    }
    if (!form.nameTitle) {
      errors.nameTitle = 'Please select a title.';
    }
    if (!form.fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    const ageRaw = form.age.trim();
    if (!ageRaw) {
      errors.age = 'Age is required.';
    } else {
      const parsedAge = Number.parseInt(ageRaw, 10);
      if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120) {
        errors.age = 'Age must be a valid number between 1 and 120.';
      }
    }
    if (!form.gender) {
      errors.gender = 'Gender is required.';
    }
    if (!form.designationPreset) {
      errors.designationPreset = 'Please select a designation.';
    }
    if (form.designationPreset === 'Other' && !form.designationOther.trim()) {
      errors.designationOther = 'Please enter your designation when "Other" is selected.';
    }
    if (!form.addressLine.trim()) {
      errors.addressLine = 'Address with PIN is required.';
    }
    const pin = form.addressPin.trim();
    if (!pin) {
      errors.addressPin = 'PIN is required.';
    } else if (!/^\d{6}$/.test(pin)) {
      errors.addressPin = 'PIN must be 6 digits for India.';
    }
    if (!form.city.trim()) {
      errors.city = 'City is required.';
    }
    if (!form.state) {
      errors.state = 'State is required.';
    } else if (!INDIA_STATES_SET.has(form.state)) {
      errors.state = 'Please select a valid state from the list.';
    }
    const contactDigits = form.contactNumber.replace(/\D/g, '');
    if (!form.contactNumber.trim()) {
      errors.contactNumber = 'Contact number is required.';
    } else if (contactDigits.length < 10) {
      errors.contactNumber = 'Contact number must include at least 10 digits.';
    }
    const emailTrimmed = form.email.trim().toLowerCase();
    if (!emailTrimmed) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!form.institutionName.trim()) {
      errors.institutionName = 'Institution name is required.';
    }
    if (!form.institutionAddress.trim()) {
      errors.institutionAddress = 'Institution address with PIN is required.';
    }
    if (!form.institutionCity.trim()) {
      errors.institutionCity = 'Institution city is required.';
    }
    if (!form.institutionState) {
      errors.institutionState = 'Institution state is required.';
    } else if (!INDIA_STATES_SET.has(form.institutionState)) {
      errors.institutionState = 'Please select a valid institution state from the list.';
    }
    if (!form.iapsmMember) {
      errors.iapsmMember = 'Please select membership status: Member or Not a Member.';
    }
    if (form.iapsmMember === 'yes' && !form.iapsmMembershipNumber.trim()) {
      errors.iapsmMembershipNumber = 'IAPSM membership number is required when you are a Member.';
    }
    if (!form.medicalRegistrationNumber.trim()) {
      errors.medicalRegistrationNumber = 'Medical registration number is required.';
    }
    if (!form.medicalRegistrationState) {
      errors.medicalRegistrationState = 'Medical registration issuing state is required.';
    } else if (!INDIA_STATES_SET.has(form.medicalRegistrationState)) {
      errors.medicalRegistrationState = 'Please select a valid issuing state from the list.';
    }
    if (!form.foodPreference) {
      errors.foodPreference = 'Food preference is required.';
    }
    if (form.accompanyingPersons !== 'yes' && form.accompanyingPersons !== 'no') {
      errors.accompanyingPersons = 'Please select whether you have accompanying persons (Yes or No).';
    }
    if (form.accompanyingPersons === 'yes') {
      const parsedCount = Number.parseInt(form.accompanyingCount || '0', 10);
      if (!Number.isFinite(parsedCount) || parsedCount < 1 || parsedCount > 50) {
        errors.accompanyingCount = 'Enter the number of accompanying persons (1 to 50).';
      }
    }
    if (requiresPgProof) {
      if (!studentProofFile) {
        errors.studentProof =
          'Postgraduate categories require a student status proof file (PDF or image, max 500 KB).';
      } else if (studentProofFile.size > MAX_PROOF_BYTES) {
        errors.studentProof = 'Student proof file exceeds 500 KB. Please upload a smaller file.';
      }
    }
    if (!form.declarationAccepted) {
      errors.declarationAccepted = 'Please accept the declaration.';
    }

    setFieldErrors(errors);
    const list = Object.values(errors);
    setErrorSummary(list);
    if (list.length > 0) {
      setTimeout(() => {
        errorBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 40);
      return false;
    }
    return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');
    if (validate()) setReviewOpen(true);
  };

  // POST all registration fields. FormData is used so the optional student-proof
  // document can be sent in the same request as the registration details.
  const submitRegistration = async () => {
    if (!activeCategory || !quote || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const payload = new FormData();
      const fields: Record<string, string> = {
        category_code: activeCategory.id,
        title: form.nameTitle,
        full_name: form.fullName.trim(),
        age: form.age,
        gender: form.gender,
        designation: form.designationPreset === 'Other' ? form.designationOther.trim() : form.designationPreset,
        designation_other: form.designationPreset === 'Other' ? form.designationOther.trim() : '',
        address: form.addressLine.trim(),
        pin_code: form.addressPin.trim(),
        city: form.city.trim(),
        state: form.state,
        contact_number: form.contactNumber.trim(),
        email: form.email.trim().toLowerCase(),
        institution_name: form.institutionName.trim(),
        institution_address: form.institutionAddress.trim(),
        institution_city: form.institutionCity.trim(),
        institution_state: form.institutionState,
        iapsm_member: form.iapsmMember,
        iapsm_membership_number: form.iapsmMembershipNumber.trim(),
        medical_registration_number: form.medicalRegistrationNumber.trim(),
        medical_registration_state: form.medicalRegistrationState,
        food_preference: form.foodPreference,
        accompanying_persons: form.accompanyingPersons,
        accompanying_count: String(accompanyingGuestCount),
        declaration_accepted: String(form.declarationAccepted),
      };

      Object.entries(fields).forEach(([key, value]) => payload.append(key, value));
      if (requiresPgProof && studentProofFile) payload.append('student_proof', studentProofFile, studentProofFile.name);

      const response = await fetch('https://api-iapsmcon.tallylink.in:8443/api/v1/registrations/', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: payload,
      });

      const responseText = await response.text();
      let responseData: any = null;
      try { responseData = responseText ? JSON.parse(responseText) : null; } catch { responseData = responseText; }

      if (!response.ok) {
        const detail = responseData && typeof responseData === 'object'
          ? (responseData.detail || responseData.message || responseData.error || JSON.stringify(responseData))
          : (typeof responseData === 'string' && responseData ? responseData : `HTTP ${response.status}`);
        throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
      }

      const reference = responseData && typeof responseData === 'object'
        ? (responseData.registration_number || responseData.registration_id || responseData.id || responseData.reference)
        : null;
      setSubmitSuccess(`Registration submitted successfully${reference ? `. Reference: ${reference}` : '.'}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Registration submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (key?: string) =>
    `w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border rounded-md text-[#171A21] placeholder:text-[#7A808E] focus:bg-white focus:outline-none transition-colors ${
      key && fieldErrors[key]
        ? 'border-[#A84426] focus:border-[#A84426]'
        : 'border-[#D8CFBE] focus:border-[#183D7A]'
    }`;

  return (
    <article
      id="registration"
      aria-labelledby="registration-title"
      className="scroll-mt-32 space-y-6"
    >
      <form
        id="reg-form"
        noValidate
        onSubmit={handleSubmit}
        autoComplete="off"
        className="bg-white border border-[#E0D8C8] rounded-xl p-5 sm:p-8 lg:p-10 space-y-8 shadow-sm"
      >
        {/* Form Title */}
        <header className="border-b border-[#EFEAE0] pb-5 space-y-2">
          <p className="font-mono text-xs tracking-widest uppercase text-[#B07C25] font-semibold">
            55th Annual National Conference of IAPSM · 11–14 February 2028
          </p>
          <h2
            id="registration-title"
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21]"
          >
            Delegate Registration Form
          </h2>
        </header>

        {/* Validation Error Summary */}
        {errorSummary.length > 0 && (
          <div
            ref={errorBannerRef}
            role="alert"
            className="bg-[#FCF4F1] border border-[#E8C5B8] rounded-lg px-4 py-3.5 text-xs sm:text-sm text-[#8B3218] space-y-1.5"
          >
            <p className="font-semibold">
              Please fix the following {errorSummary.length === 1 ? 'field' : `${errorSummary.length} fields`} before continuing:
            </p>
            <ul className="list-disc pl-5 space-y-0.5">
              {errorSummary.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 1. Delegate Category */}
        <section className="space-y-4" aria-labelledby="reg-category-heading">
          <div className="space-y-1.5">
            <h3
              id="reg-category-heading"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
            >
              Delegate Category
            </h3>
            <p className="text-xs sm:text-sm text-[#525866] leading-relaxed max-w-4xl">
              Select one of the delegate categories published by the registration API. The
              displayed delegate fee is the current API amount. Accompanying-person charges, if
              selected, continue to use the configured reference rate until an accompanying-person
              fee is published by the API.
            </p>
            {apiLoading && (
              <p className="text-xs text-[#525866]" role="status">Loading live delegate categories and fees…</p>
            )}
            {apiError && (
              <p className="text-xs text-[#A84426]" role="status">{apiError}</p>
            )}
          </div>

          <div className="space-y-3">
            <select
              id="reg-category"
              name="cat"
              value={form.categoryId}
              onChange={(e) => {
                const chosen = delegateCategories.find((c) => c.id === e.target.value);
                if (chosen) {
                  handleCategoryChange(chosen);
                } else {
                  setForm((prev) => ({ ...prev, categoryId: '' }));
                  setStudentProofFile(null);
                  setStudentProofError('');
                }
              }}
              required
              disabled={apiLoading || delegateCategories.length === 0}
              className={`${inputClass('categoryId')} max-w-full`}
            >
              <option value="">{apiLoading ? 'Loading categories…' : 'Choose a delegate category'}</option>
              {delegateCategories.map((cat) => {
                const fee = cat.fees[slabIndex];
                const feeText = cat.feeSource === 'api'
                  ? formatAmount(fee.total, cat.currency)
                  : cat.currency === 'USD'
                    ? `${formatAmount(fee.total, 'USD')} USD · ${activeSlab.short}`
                    : `${formatAmount(fee.total, 'INR')} (${formatAmount(fee.base, 'INR')} + 18% GST) · ${activeSlab.short}`;
                const proofNote = cat.requiresPgProof ? ' — Proof required (max 500 KB)' : '';
                return (
                  <option key={cat.id} value={cat.id}>
                    {cat.displayLabel} — {feeText}
                    {proofNote}
                  </option>
                );
              })}
            </select>

            {activeCategory && (
              <div className="bg-[#FAF8F4] border border-[#E0D8C8] rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold text-[#171A21] leading-snug">
                    {activeCategory.displayLabel}
                  </p>
                  <p className="text-xs text-[#525866] font-mono tabular-nums">
                    {activeCategory.feeSource === 'api'
                      ? `Current fee from API${activeCategory.feeVersion ? ` · Version ${activeCategory.feeVersion}` : ''}`
                      : activeCategory.currency === 'USD'
                        ? `USD · ${activeSlab.short}`
                        : `${formatAmount(activeCategory.fees[slabIndex].base, 'INR')} + 18% GST · ${activeSlab.short}`}
                  </p>
                  {activeCategory.eligibility && (
                    <p className="text-[11px] text-[#525866]">{activeCategory.eligibility}</p>
                  )}
                  {activeCategory.feeSource === 'api' && activeCategory.feeEndsAt && (
                    <p className="text-[11px] text-[#525866]">
                      Valid until {new Date(activeCategory.feeEndsAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })} IST
                    </p>
                  )}
                  {activeCategory.requiresPgProof && (
                    <p className="text-xs text-[#A84426] font-medium pt-0.5">
                      * Proof of student status required (max 500 KB)
                    </p>
                  )}
                </div>
                <p className="font-mono text-lg font-bold text-[#183D7A] tabular-nums shrink-0">
                  {formatAmount(activeCategory.fees[slabIndex].total, activeCategory.currency)}
                </p>
              </div>
            )}
          </div>
          {fieldErrors.categoryId && (
            <p className="text-xs text-[#A84426] font-medium">{fieldErrors.categoryId}</p>
          )}
        </section>

        {/* 2. Personal Details */}
        <section
          className="space-y-4 pt-6 border-t border-[#EFEAE0]"
          aria-labelledby="reg-personal-heading"
        >
          <h3
            id="reg-personal-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
          >
            Personal Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
            <div className="min-w-0 sm:col-span-4 md:col-span-3 space-y-1.5">
              <label htmlFor="reg-title" className="block text-xs font-medium text-[#171A21]">
                Title *
              </label>
              <select
                id="reg-title"
                value={form.nameTitle}
                onChange={(e) => updateField('nameTitle', e.target.value)}
                required
                className={inputClass('nameTitle')}
              >
                <option value="">Select title</option>
                {TITLE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#525866]">On your pass &amp; entry QR</p>
              {fieldErrors.nameTitle && (
                <p className="text-xs text-[#A84426]">{fieldErrors.nameTitle}</p>
              )}
            </div>

            <div className="min-w-0 sm:col-span-8 md:col-span-9 space-y-1.5">
              <label htmlFor="reg-fullName" className="block text-xs font-medium text-[#171A21]">
                Full Name *
              </label>
              <input
                id="reg-fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                required
                className={inputClass('fullName')}
              />
              {fieldErrors.fullName && (
                <p className="text-xs text-[#A84426]">{fieldErrors.fullName}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="reg-age" className="block text-xs font-medium text-[#171A21]">
                Age (Years) *
              </label>
              <input
                id="reg-age"
                type="number"
                min={1}
                max={120}
                value={form.age}
                onChange={(e) => updateField('age', e.target.value)}
                required
                className={`${inputClass('age')} font-mono tabular-nums`}
              />
              {fieldErrors.age && <p className="text-xs text-[#A84426]">{fieldErrors.age}</p>}
            </div>

            <div className="min-w-0 space-y-1.5">
              <label htmlFor="reg-gender" className="block text-xs font-medium text-[#171A21]">
                Gender *
              </label>
              <select
                id="reg-gender"
                value={form.gender}
                onChange={(e) => updateField('gender', e.target.value)}
                required
                className={inputClass('gender')}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {fieldErrors.gender && <p className="text-xs text-[#A84426]">{fieldErrors.gender}</p>}
            </div>

            <div className="min-w-0 sm:col-span-2 lg:col-span-1 space-y-1.5">
              <label
                htmlFor="reg-designation"
                className="block text-xs font-medium text-[#171A21]"
                title="Professor, Additional Professor, Associate Professor, Assistant Professor, Senior resident, PG Students — or Other with your own text."
              >
                Designation *
              </label>
              <select
                id="reg-designation"
                value={form.designationPreset}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    designationPreset: val,
                    designationOther: val === 'Other' ? prev.designationOther : '',
                  }));
                  if (fieldErrors.designationPreset || fieldErrors.designationOther) {
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.designationPreset;
                      if (val !== 'Other') delete next.designationOther;
                      return next;
                    });
                  }
                }}
                required
                className={inputClass('designationPreset')}
              >
                <option value="">Select Designation</option>
                {DESIGNATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#525866]">
                Professor through PG Students, or Other
              </p>
              {fieldErrors.designationPreset && (
                <p className="text-xs text-[#A84426]">{fieldErrors.designationPreset}</p>
              )}
            </div>

            {form.designationPreset === 'Other' && (
              <div className="min-w-0 sm:col-span-2 lg:col-span-3 space-y-1.5 max-w-full sm:max-w-md">
                <label
                  htmlFor="reg-designationOther"
                  className="block text-xs font-medium text-[#171A21]"
                >
                  Other — Please Specify *
                </label>
                <input
                  id="reg-designationOther"
                  type="text"
                  value={form.designationOther}
                  onChange={(e) => updateField('designationOther', e.target.value)}
                  placeholder="Type Your Designation"
                  required
                  className={inputClass('designationOther')}
                />
                {fieldErrors.designationOther && (
                  <p className="text-xs text-[#A84426]">{fieldErrors.designationOther}</p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 3. Contact Details */}
        <section
          className="space-y-4 pt-6 border-t border-[#EFEAE0]"
          aria-labelledby="reg-contact-heading"
        >
          <h3
            id="reg-contact-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
          >
            Contact Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
            <div className="sm:col-span-8 space-y-1.5">
              <label htmlFor="reg-address" className="block text-xs font-medium text-[#171A21]">
                Address With PIN *
              </label>
              <textarea
                id="reg-address"
                rows={2}
                value={form.addressLine}
                onChange={(e) => updateField('addressLine', e.target.value)}
                required
                className={inputClass('addressLine')}
              />
              {fieldErrors.addressLine && (
                <p className="text-xs text-[#A84426]">{fieldErrors.addressLine}</p>
              )}
            </div>

            <div className="sm:col-span-4 space-y-1.5">
              <label htmlFor="reg-pin" className="block text-xs font-medium text-[#171A21]">
                PIN *
              </label>
              <input
                id="reg-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={form.addressPin}
                onChange={(e) => updateField('addressPin', e.target.value)}
                required
                className={`${inputClass('addressPin')} font-mono tabular-nums`}
              />
              {fieldErrors.addressPin && (
                <p className="text-xs text-[#A84426]">{fieldErrors.addressPin}</p>
              )}
            </div>
          </div>

          <p className="text-xs text-[#525866]">
            Registration is for addresses in <strong className="text-[#171A21]">India</strong> only.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-city" className="block text-xs font-medium text-[#171A21]">
                City *
              </label>
              <input
                id="reg-city"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                required
                className={inputClass('city')}
              />
              {fieldErrors.city && <p className="text-xs text-[#A84426]">{fieldErrors.city}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-state" className="block text-xs font-medium text-[#171A21]">
                State / UT *
              </label>
              <select
                id="reg-state"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                required
                className={inputClass('state')}
              >
                <option value="">Select state</option>
                {INDIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {fieldErrors.state && <p className="text-xs text-[#A84426]">{fieldErrors.state}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-contactNumber"
                className="block text-xs font-medium text-[#171A21]"
                title="Include country code if outside India. Used for SMS and on your entry pass."
              >
                Contact (preferably WhatsApp) *
              </label>
              <input
                id="reg-contactNumber"
                type="tel"
                inputMode="tel"
                value={form.contactNumber}
                onChange={(e) => updateField('contactNumber', e.target.value)}
                required
                className={inputClass('contactNumber')}
              />
              <p className="text-[11px] text-[#525866]">
                For SMS &amp; entry pass — country code if abroad
              </p>
              {fieldErrors.contactNumber && (
                <p className="text-xs text-[#A84426]">{fieldErrors.contactNumber}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-xs font-medium text-[#171A21]">
                Email *
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value.toLowerCase())}
                required
                className={`${inputClass('email')} lowercase`}
              />
              {fieldErrors.email && <p className="text-xs text-[#A84426]">{fieldErrors.email}</p>}
            </div>
          </div>
        </section>

        {/* 4. Affiliation Details */}
        <section
          className="space-y-4 pt-6 border-t border-[#EFEAE0]"
          aria-labelledby="reg-affil-heading"
        >
          <h3
            id="reg-affil-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
          >
            Affiliation Details
          </h3>

          <div className="space-y-1.5">
            <label
              htmlFor="reg-institutionName"
              className="block text-xs font-medium text-[#171A21]"
            >
              Institution Name *
            </label>
            <input
              id="reg-institutionName"
              type="text"
              value={form.institutionName}
              onChange={(e) => updateField('institutionName', e.target.value)}
              required
              className={inputClass('institutionName')}
            />
            {fieldErrors.institutionName && (
              <p className="text-xs text-[#A84426]">{fieldErrors.institutionName}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reg-institutionAddress"
              className="block text-xs font-medium text-[#171A21]"
            >
              Institution Address With PIN *
            </label>
            <textarea
              id="reg-institutionAddress"
              rows={2}
              value={form.institutionAddress}
              onChange={(e) => updateField('institutionAddress', e.target.value)}
              required
              className={inputClass('institutionAddress')}
            />
            {fieldErrors.institutionAddress && (
              <p className="text-xs text-[#A84426]">{fieldErrors.institutionAddress}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-institutionCity"
                className="block text-xs font-medium text-[#171A21]"
              >
                Institution City *
              </label>
              <input
                id="reg-institutionCity"
                type="text"
                value={form.institutionCity}
                onChange={(e) => updateField('institutionCity', e.target.value)}
                required
                className={inputClass('institutionCity')}
              />
              {fieldErrors.institutionCity && (
                <p className="text-xs text-[#A84426]">{fieldErrors.institutionCity}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-institutionState"
                className="block text-xs font-medium text-[#171A21]"
              >
                Institution State *
              </label>
              <select
                id="reg-institutionState"
                value={form.institutionState}
                onChange={(e) => updateField('institutionState', e.target.value)}
                required
                className={inputClass('institutionState')}
              >
                <option value="">Select state</option>
                {INDIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {fieldErrors.institutionState && (
                <p className="text-xs text-[#A84426]">{fieldErrors.institutionState}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#171A21]">Country</span>
              <div
                aria-label="Country is India"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F4F0E7] border border-[#E0D8C8] rounded-md text-[#3E434E] font-medium"
              >
                India
              </div>
            </div>
          </div>
        </section>

        {/* 5. IAPSM Membership */}
        <section
          className="space-y-4 pt-6 border-t border-[#EFEAE0]"
          aria-labelledby="reg-iapsm-heading"
        >
          <h3
            id="reg-iapsm-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
          >
            IAPSM Membership
          </h3>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-[#171A21]">
              10. Membership Status *
            </legend>
            <p className="text-[11px] text-[#525866]">
              {forceMemberStatus
                ? 'IAPSM membership is required for this delegate category; Member is selected automatically.'
                : 'Membership status is pre-selected from the selected delegate category. Confirm or update it if applicable.'}
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-[#171A21]">
                <input
                  type="radio"
                  name="iapsmMember"
                  value="yes"
                  checked={form.iapsmMember === 'yes'}
                  onChange={() => updateField('iapsmMember', 'yes')}
                  className="accent-[#183D7A]"
                />
                <span>Member</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-[#171A21]">
                <input
                  type="radio"
                  name="iapsmMember"
                  value="no"
                  checked={form.iapsmMember === 'no'}
                  disabled={forceMemberStatus}
                  onChange={() => {
                    if (forceMemberStatus) return;
                    setForm((prev) => ({
                      ...prev,
                      iapsmMember: 'no',
                      iapsmMembershipNumber: '',
                    }));
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.iapsmMember;
                      delete next.iapsmMembershipNumber;
                      return next;
                    });
                  }}
                  className="accent-[#183D7A] disabled:cursor-not-allowed disabled:opacity-50"
                />
                <span>Not a Member</span>
              </label>
            </div>
            {fieldErrors.iapsmMember && (
              <p className="text-xs text-[#A84426]">{fieldErrors.iapsmMember}</p>
            )}
          </fieldset>

          {form.iapsmMember === 'yes' && (
            <div className="space-y-1.5 max-w-md">
              <label
                htmlFor="reg-membershipNumber"
                className="block text-xs font-medium text-[#171A21]"
              >
                11. IAPSM Membership Number *
              </label>
              <input
                id="reg-membershipNumber"
                type="text"
                value={form.iapsmMembershipNumber}
                onChange={(e) => updateField('iapsmMembershipNumber', e.target.value)}
                required
                placeholder="Enter Your IAPSM Membership Number"
                className={inputClass('iapsmMembershipNumber')}
              />
              {fieldErrors.iapsmMembershipNumber && (
                <p className="text-xs text-[#A84426]">{fieldErrors.iapsmMembershipNumber}</p>
              )}
            </div>
          )}
        </section>

        {/* 6. Medical Registration, Food Preference & Accompanying Persons */}
        <section
          className="space-y-5 pt-6 border-t border-[#EFEAE0]"
          aria-labelledby="reg-med-heading"
        >
          <h3
            id="reg-med-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
          >
            Medical Registration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-medRegNo"
                className="block text-xs font-medium text-[#171A21]"
              >
                Medical Registration Number *
              </label>
              <input
                id="reg-medRegNo"
                type="text"
                value={form.medicalRegistrationNumber}
                onChange={(e) => updateField('medicalRegistrationNumber', e.target.value)}
                required
                className={inputClass('medicalRegistrationNumber')}
              />
              {fieldErrors.medicalRegistrationNumber && (
                <p className="text-xs text-[#A84426]">{fieldErrors.medicalRegistrationNumber}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-medRegState"
                className="block text-xs font-medium text-[#171A21]"
              >
                Issuing State *
              </label>
              <select
                id="reg-medRegState"
                value={form.medicalRegistrationState}
                onChange={(e) => updateField('medicalRegistrationState', e.target.value)}
                required
                className={inputClass('medicalRegistrationState')}
              >
                <option value="">Select state</option>
                {INDIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {fieldErrors.medicalRegistrationState && (
                <p className="text-xs text-[#A84426]">{fieldErrors.medicalRegistrationState}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#171A21]">Country</span>
              <div
                aria-label="Country is India"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F4F0E7] border border-[#E0D8C8] rounded-md text-[#3E434E] font-medium"
              >
                India
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
            <div className="space-y-1.5">
              <label htmlFor="reg-food" className="block text-xs font-medium text-[#171A21]">
                Food Preference *
              </label>
              <select
                id="reg-food"
                value={form.foodPreference}
                onChange={(e) => updateField('foodPreference', e.target.value)}
                required
                className={inputClass('foodPreference')}
              >
                <option value="">Select</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="non-vegetarian">Non-vegetarian</option>
              </select>
              {fieldErrors.foodPreference && (
                <p className="text-xs text-[#A84426]">{fieldErrors.foodPreference}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-accomp"
                className="block text-xs font-medium text-[#171A21]"
              >
                Accompanying persons (Yes/No) *
              </label>
              <select
                id="reg-accomp"
                value={form.accompanyingPersons}
                onChange={(e) => {
                  const val = e.target.value as '' | 'yes' | 'no';
                  setForm((prev) => ({
                    ...prev,
                    accompanyingPersons: val,
                    accompanyingCount: val === 'yes' ? prev.accompanyingCount : '',
                  }));
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.accompanyingPersons;
                    if (val !== 'yes') delete next.accompanyingCount;
                    return next;
                  });
                }}
                required
                className={inputClass('accompanyingPersons')}
              >
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
              {fieldErrors.accompanyingPersons && (
                <p className="text-xs text-[#A84426]">{fieldErrors.accompanyingPersons}</p>
              )}
            </div>

            {form.accompanyingPersons === 'yes' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="reg-accompCount"
                  className="block text-xs font-medium text-[#171A21]"
                >
                  Number *
                </label>
                <input
                  id="reg-accompCount"
                  type="number"
                  min={1}
                  max={50}
                  value={form.accompanyingCount}
                  onChange={(e) => updateField('accompanyingCount', e.target.value)}
                  required
                  className={`${inputClass('accompanyingCount')} font-mono tabular-nums`}
                />
                {fieldErrors.accompanyingCount && (
                  <p className="text-xs text-[#A84426]">{fieldErrors.accompanyingCount}</p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Inline Fee Preview */}
        {quote && (
          <section
            aria-live="polite"
            className="bg-[#FAF8F4] border border-[#E0D8C8] rounded-xl p-5 space-y-1.5"
          >
            <p className="text-sm font-semibold text-[#171A21]">Fee Preview</p>
            <p className="text-xs sm:text-sm text-[#525866]">{quote.tierLabel}</p>
            <p className="text-xs sm:text-sm text-[#3E434E] font-mono tabular-nums">
              Delegate: {formatAmount(quote.delegateAmount, quote.currency)}
              {quote.accompanyingGuestCount > 0 && (
                <>
                  {' '}
                  + {quote.accompanyingGuestCount} ×{' '}
                  {formatAmount(quote.accompanyingUnitAmount, quote.currency)} (Accompanying)
                </>
              )}
            </p>
            {isDomestic && (
              <p className="text-[11px] text-[#525866]">
                {activeCategory?.feeSource === 'api'
                  ? 'Delegate fee is displayed exactly as returned by the registration API.'
                  : 'Reference INR rates are inclusive of 18% GST.'}
              </p>
            )}
            <div className="pt-1.5 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold text-[#183D7A] tabular-nums">
                {formatAmount(quote.total, quote.currency)}
              </span>
              <span className="text-xs sm:text-sm text-[#525866]">Total Due</span>
            </div>
          </section>
        )}

        {/* 7. For PG Residents (conditional) */}
        {requiresPgProof && (
          <section
            className="space-y-3 pt-6 border-t border-[#EFEAE0]"
            aria-labelledby="reg-pg-heading"
          >
            <h3
              id="reg-pg-heading"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
            >
              For PG Residents
            </h3>
            <p className="text-xs sm:text-sm text-[#525866] leading-relaxed">
              Upload proof of postgraduate student status (mandatory for this category). Each
              attachment must be <strong className="text-[#171A21]">500 KB</strong> or smaller.
            </p>

            <div className="space-y-2 max-w-lg">
              <label htmlFor="reg-studentProof" className="block text-xs font-medium text-[#171A21]">
                Student Status Proof *
              </label>
              <p className="text-xs text-[#525866]">
                PDF or image — organisers review this with your registration.
              </p>
              <label className="flex items-center gap-3 px-4 py-3 rounded-md border border-dashed border-[#BFA982] bg-[#FAF8F4] hover:border-[#183D7A] cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-[#183D7A] shrink-0" aria-hidden="true" />
                <span className="text-xs font-medium text-[#171A21] truncate">
                  {studentProofFile
                    ? `${studentProofFile.name} (${(studentProofFile.size / 1024).toFixed(1)} KB)`
                    : 'Choose PDF, JPG, or PNG file (max 500 KB)'}
                </span>
                <input
                  id="reg-studentProof"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(e) => handleProofFileChange(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
              </label>
              {(studentProofError || fieldErrors.studentProof) && (
                <p role="alert" className="text-xs text-[#A84426] font-medium">
                  {studentProofError || fieldErrors.studentProof}
                </p>
              )}
            </div>
          </section>
        )}

        {/* 8. Declaration */}
        <section
          className="space-y-3 pt-6 border-t border-[#EFEAE0]"
          aria-labelledby="reg-declaration-heading"
        >
          <h3
            id="reg-declaration-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]"
          >
            Declaration
          </h3>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.declarationAccepted}
              onChange={(e) => updateField('declarationAccepted', e.target.checked)}
              className="mt-1 accent-[#183D7A] shrink-0"
            />
            <span className="text-xs sm:text-sm text-[#3E434E] leading-relaxed">
              I declare that the information provided is true and correct and I agree to abide by the
              conference rules and regulations.
            </span>
          </label>
          {fieldErrors.declarationAccepted && (
            <p className="text-xs text-[#A84426] font-medium">{fieldErrors.declarationAccepted}</p>
          )}
        </section>

        {/* Info Warning Before Submission */}
        <div
          role="note"
          className="bg-[#FDF6E7] border border-[#E6CA8A] rounded-lg px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm text-[#6E4B0C]"
        >
          <AlertTriangle
            className="w-4 h-4 sm:w-5 sm:h-5 text-[#B07C25] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#4D3407]">Important:</strong> Please be careful
            with your data. Before submitting, please check all details carefully.
          </p>
        </div>

        {/* Submit Action */}
        <div className="pt-4 border-t border-[#EFEAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#525866]">
            Fields marked with <span className="text-[#A84426] font-semibold">*</span> are mandatory.
          </p>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            Submit Registration
          </button>
        </div>
      </form>

      {/* Registration Summary Dialog */}
      {reviewOpen && activeCategory && quote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reg-review-title"
          className="fixed inset-0 z-50 bg-[#0A1326]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReviewOpen(false)}
        >
          <div
            className="bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EFEAE0] pb-3">
              <h3
                id="reg-review-title"
                className="font-serif text-2xl font-semibold text-[#171A21]"
              >
                Registration Summary
              </h3>
              <button
                type="button"
                aria-label="Close registration summary"
                onClick={() => setReviewOpen(false)}
                className="p-1 text-[#525866] hover:text-[#171A21] rounded-md"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-[#171A21]">
              <p className="font-semibold leading-relaxed">
                {form.nameTitle} {form.fullName} · {activeCategory.displayLabel}
              </p>

              <dl className="bg-[#FAF8F4] border border-[#E0D8C8] rounded-lg p-4 space-y-2 text-xs text-[#3E434E]">
                <div className="flex justify-between gap-3">
                  <dt>Age / Gender</dt>
                  <dd className="text-[#171A21] capitalize">
                    {form.age} yrs · {form.gender}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Designation</dt>
                  <dd className="text-right text-[#171A21]">
                    {form.designationPreset === 'Other'
                      ? form.designationOther
                      : form.designationPreset}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Email</dt>
                  <dd className="text-right text-[#171A21] break-all">{form.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Contact</dt>
                  <dd className="font-mono text-[#171A21]">{form.contactNumber}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Institution</dt>
                  <dd className="text-right text-[#171A21]">
                    {form.institutionName}, {form.institutionCity}, {form.institutionState}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>IAPSM Membership</dt>
                  <dd className="text-right text-[#171A21]">
                    {form.iapsmMember === 'yes'
                      ? `Member (${form.iapsmMembershipNumber})`
                      : 'Not a Member'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Medical Reg. No.</dt>
                  <dd className="text-right text-[#171A21]">
                    {form.medicalRegistrationNumber} ({form.medicalRegistrationState})
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Food Preference</dt>
                  <dd className="text-[#171A21] capitalize">{form.foodPreference}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Accompanying Persons</dt>
                  <dd className="text-[#171A21]">
                    {form.accompanyingPersons === 'yes'
                      ? `Yes (${accompanyingGuestCount})`
                      : 'No'}
                  </dd>
                </div>
                {requiresPgProof && studentProofFile && (
                  <div className="flex justify-between gap-3">
                    <dt>Student Status Proof</dt>
                    <dd className="text-right text-[#171A21] truncate max-w-[200px]">
                      {studentProofFile.name}
                    </dd>
                  </div>
                )}
                <div className="pt-2 mt-1 border-t border-[#E0D8C8] flex justify-between items-baseline gap-3">
                  <dt className="font-semibold text-[#171A21]">
                    {activeCategory.feeSource === 'api'
                      ? 'Total Due (Current API fee)'
                      : `Total Due (${activeSlab.short})`}
                  </dt>
                  <dd className="font-mono text-base font-bold text-[#183D7A] tabular-nums">
                    {formatAmount(quote.total, quote.currency)}
                  </dd>
                </div>
              </dl>

              {submitError && (
                <p role="alert" className="rounded-md border border-[#E8C5B8] bg-[#FCF4F1] px-3 py-2 text-xs text-[#8B3218]">
                  Submission failed: {submitError}
                </p>
              )}
              {submitSuccess && (
                <p role="status" className="rounded-md border border-[#B7D8C0] bg-[#F0F8F1] px-3 py-2 text-xs text-[#245B32]">
                  {submitSuccess}
                </p>
              )}
              <p className="text-xs text-[#525866] leading-relaxed">
                Please verify all details. Selecting “Confirm &amp; Submit Registration” will send
                the registration data to the IAPSMCON registration API.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={submitRegistration}
                disabled={isSubmitting || Boolean(submitSuccess)}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] disabled:opacity-60 disabled:cursor-not-allowed rounded-md transition-colors"
              >
                {isSubmitting ? 'Submitting registration…' : submitSuccess ? 'Registration Submitted' : 'Confirm & Submit Registration'}
              </button>
              <button
                ref={backButtonRef}
                type="button"
                onClick={() => setReviewOpen(false)}
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 text-sm font-semibold text-[#183D7A] border border-[#183D7A] hover:bg-[#F4F6FA] disabled:opacity-60 rounded-md transition-colors"
              >
                Back to registration
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
