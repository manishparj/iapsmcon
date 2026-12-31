export const API_ORIGIN = 'https://api-iapsmcon.tallylink.in:8443';
export const FEE_STRUCTURE_URL = `${API_ORIGIN}/api/v1/registration/fee-structure/`;
export const SUBMIT_URL = `${API_ORIGIN}/api/v1/registrations/`;
export const REGISTRATION_STATUS_URL = `${API_ORIGIN}/api/v1/registrations/status/`;

export const LAST_REGISTRATION_ID_KEY = 'iapsmcon2028_last_registration_id';
export const CONFERENCE_CODE_KEY = 'iapsmcon2028_conference_code';
export const DEFAULT_CONFERENCE_CODE = 'Ceg65Ln1bwUGv8KL2ef_tCf9bQt';

export type Currency = 'INR' | 'USD';

export const formatAmount = (amount: number | string, currency: Currency = 'INR') => {
  const num = Number(amount);
  if (!Number.isFinite(num)) return String(amount);
  return `${currency === 'INR' ? '₹' : '$'}${num.toLocaleString(
    currency === 'INR' ? 'en-IN' : 'en-US',
  )}`;
};

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })} IST`;
};

export const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${+(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${+(bytes / 1024).toFixed(1)} KB`;

export function isSafeHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateEmail(raw: string): string {
  const value = raw.trim().toLowerCase();
  if (!value) return 'Email address is required.';
  if (value.length > 254 || /\s/.test(value) || value.includes('..')) {
    return 'Enter a valid email address.';
  }
  const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
  if (!emailRegex.test(value)) {
    return 'Enter a valid email address (e.g. name@example.com).';
  }
  const tld = value.split('.').pop() ?? '';
  if (tld.length < 2) {
    return 'Enter a valid email domain.';
  }
  return '';
}

/**
 * Validates Indian mobile numbers (10 digits starting with 6–9, optional +91 / 91 / 0 prefix)
 * and international numbers with country code (+CC... or 00CC..., 7–15 digits per E.164).
 */
export function validatePhoneNumber(raw: string, requireCountryCode = false): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Mobile / contact number is required.';
  if (!/^[+\d\s\-().]+$/.test(trimmed)) {
    return 'Phone number may only contain digits, +, spaces, hyphens, or parentheses.';
  }

  const normalized = trimmed.replace(/[\s\-().]/g, '');
  const digitsOnly = normalized.replace(/\D/g, '');

  // Explicit international format starting with + or 00
  if (normalized.startsWith('+') || normalized.startsWith('00')) {
    const intlDigits = normalized.startsWith('00') ? normalized.slice(2) : normalized.slice(1);
    if (!/^[1-9]\d{6,14}$/.test(intlDigits)) {
      return 'Enter a valid number with country code (7–15 digits, e.g. +91 9876543210 or +1 4155552671).';
    }
    // Additional strict check for Indian numbers entered with +91
    if (intlDigits.startsWith('91')) {
      const indianLocal = intlDigits.slice(2);
      if (indianLocal.length !== 10 || !/^[6-9]\d{9}$/.test(indianLocal)) {
        return 'Indian mobile numbers after +91 must be 10 digits starting with 6, 7, 8, or 9.';
      }
    }
    return '';
  }

  if (requireCountryCode) {
    return 'International numbers must include country code starting with + (e.g. +1 4155552671, +44 7700900123).';
  }

  // Indian format without '+': 10 digits, 0 + 10 digits, or 91 + 10 digits
  if (digitsOnly.length === 10) {
    if (!/^[6-9]\d{9}$/.test(digitsOnly)) {
      return 'Enter a valid 10-digit Indian mobile number starting with 6–9, or include +country code for foreign numbers.';
    }
    return '';
  }
  if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    if (!/^[6-9]\d{9}$/.test(digitsOnly.slice(1))) {
      return 'Enter a valid 10-digit Indian mobile number after leading 0.';
    }
    return '';
  }
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    if (!/^[6-9]\d{9}$/.test(digitsOnly.slice(2))) {
      return 'Indian mobile numbers after 91 must be 10 digits starting with 6, 7, 8, or 9.';
    }
    return '';
  }

  return 'Enter a valid 10-digit Indian mobile number or an international number with +country code (e.g. +44 7700900123).';
}

export function normalizePhoneForCompare(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

const BACKEND_FIELD_MAP: Record<string, string> = {
  category_code: 'categoryId',
  category: 'categoryId',
  title: 'nameTitle',
  full_name: 'fullName',
  age: 'age',
  gender: 'gender',
  designation: 'designationPreset',
  designation_other: 'designationOther',
  address: 'addressLine',
  pin_code: 'addressPin',
  postal_code: 'addressPin',
  city: 'city',
  state: 'state',
  country: 'country',
  contact_number: 'contactNumber',
  mobile: 'contactNumber',
  mobile_number: 'contactNumber',
  phone: 'contactNumber',
  phone_number: 'contactNumber',
  email: 'email',
  institution_name: 'institutionName',
  institution_address: 'institutionAddress',
  institution_city: 'institutionCity',
  institution_state: 'institutionState',
  institution_country: 'institutionCountry',
  iapsm_member: 'iapsmMember',
  iapsm_membership_number: 'iapsmMembershipNumber',
  medical_registration_number: 'medicalRegistrationNumber',
  medical_registration_state: 'medicalRegistrationState',
  medical_registration_country: 'medicalRegistrationCountry',
  food_preference: 'foodPreference',
  accompanying_persons: 'accompanyingPersons',
  accompanying_count: 'accompanyingCount',
  student_proof: 'studentProof',
  profile_photo: 'profilePhoto',
  photo: 'profilePhoto',
  declaration_accepted: 'declarationAccepted',
  temporary_registration_no: 'registrationId',
  registration_id: 'registrationId',
  registration_number: 'registrationId',
};

function flattenMessage(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.startsWith('<') ? '' : trimmed.slice(0, 320);
  }
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    return value.map(flattenMessage).filter(Boolean).join(' ');
  }
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => {
        const msg = flattenMessage(v);
        if (!msg) return '';
        return ['detail', 'message', 'error', 'non_field_errors'].includes(k)
          ? msg
          : `${k.replace(/_/g, ' ')}: ${msg}`;
      })
      .filter(Boolean)
      .join(' · ');
  }
  return '';
}

export function parseBackendErrors(
  body: unknown,
  fallbackMessage = 'Request failed. Please check your details and try again.',
): { fieldErrors: Record<string, string>; generalMessage: string } {
  const fieldErrors: Record<string, string> = {};
  const generalParts: string[] = [];

  if (!body) {
    return { fieldErrors, generalMessage: fallbackMessage };
  }

  if (typeof body === 'string') {
    const msg = flattenMessage(body);
    return { fieldErrors, generalMessage: msg || fallbackMessage };
  }

  if (Array.isArray(body)) {
    const msg = flattenMessage(body);
    return { fieldErrors, generalMessage: msg || fallbackMessage };
  }

  const record = body as Record<string, unknown>;
  const nestedErrors =
    record.errors && typeof record.errors === 'object' && !Array.isArray(record.errors)
      ? (record.errors as Record<string, unknown>)
      : null;

  const inspectObject = (obj: Record<string, unknown>) => {
    for (const [key, val] of Object.entries(obj)) {
      if (key === 'errors' && nestedErrors) continue;
      if (key === 'status' || key === 'code' || key === 'success') continue;
      const text = flattenMessage(val);
      if (!text) continue;

      if (['detail', 'message', 'error', 'non_field_errors', '__all__'].includes(key)) {
        generalParts.push(text);
        continue;
      }

      const mappedKey = BACKEND_FIELD_MAP[key];
      if (mappedKey) {
        fieldErrors[mappedKey] = fieldErrors[mappedKey]
          ? `${fieldErrors[mappedKey]} ${text}`
          : text;
      } else {
        generalParts.push(`${key.replace(/_/g, ' ')}: ${text}`);
      }
    }
  };

  inspectObject(record);
  if (nestedErrors) inspectObject(nestedErrors);

  const mappedSummary = Object.entries(fieldErrors).map(([k, v]) => v).join(' · ');
  const combined = [...generalParts, ...(generalParts.length === 0 ? [mappedSummary] : [])]
    .filter(Boolean)
    .join(' · ');

  return {
    fieldErrors,
    generalMessage: combined || fallbackMessage,
  };
}
