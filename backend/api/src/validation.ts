import { ApiError } from './errors.js';

export type DataRecord = Record<string, unknown>;
export const CURRENT_NOTICE_VERSION = 'mvp-v1';
export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

export function validUuid(value: unknown, label: string): string {
  const id = requiredText(value, label, 36);
  if (!UUID_PATTERN.test(id)) throw new ApiError('invalid-argument', `${label} must be a UUID.`);
  return id;
}

export function record(value: unknown, label: string): DataRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ApiError('invalid-argument', `${label} must be an object.`);
  }
  return value as DataRecord;
}

export function rejectUnknownKeys(value: DataRecord, allowed: readonly string[], label: string): void {
  if (Object.keys(value).some((key) => !allowed.includes(key))) {
    throw new ApiError('invalid-argument', `${label} contains unsupported fields.`);
  }
}

export function requiredText(value: unknown, label: string, maxLength: number, minLength = 1): string {
  if (typeof value !== 'string') throw new ApiError('invalid-argument', `${label} is required.`);
  const normalized = value.trim().normalize('NFC');
  if (normalized.length < minLength || normalized.length > maxLength || /[\u0000-\u001f\u007f]/u.test(normalized)) {
    throw new ApiError('invalid-argument', `${label} has an invalid length or contains control characters.`);
  }
  return normalized;
}

export function optionalText(value: unknown, label: string, maxLength: number): string | null {
  return value === undefined || value === null || value === '' ? null : requiredText(value, label, maxLength);
}

export function requiredBoolean(value: unknown, label: string): boolean {
  if (typeof value !== 'boolean') throw new ApiError('invalid-argument', `${label} must be a boolean.`);
  return value;
}

export function requireCurrentNoticeVersion(value: unknown, label: string): string {
  const version = requiredText(value, label, 40);
  if (version !== CURRENT_NOTICE_VERSION) {
    throw new ApiError('failed-precondition', 'A current privacy notice must be accepted before continuing.');
  }
  return version;
}

export function optionalCode(value: unknown, label: string): string | null {
  if (value === undefined || value === null || value === '') return null;
  const code = requiredText(value, label, 64).toLocaleLowerCase('en-US');
  if (!/^[a-z0-9][a-z0-9._-]*$/u.test(code)) throw new ApiError('invalid-argument', `${label} must be a stable code.`);
  return code;
}

export function normalizeSearchText(value: string): string {
  return value.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('en-US')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ').trim().replace(/\s+/gu, ' ');
}

export function searchPrefixes(values: readonly string[]): string[] {
  const result = new Set<string>();
  for (const value of values) {
    for (const token of normalizeSearchText(value).split(' ').filter(Boolean)) {
      for (let size = 2; size <= Math.min(token.length, 24); size += 1) result.add(token.slice(0, size));
    }
  }
  return [...result].sort();
}

export function validE164(value: unknown, label: string): string {
  const phone = requiredText(value, label, 16);
  if (!/^\+[1-9]\d{7,14}$/u.test(phone)) throw new ApiError('invalid-argument', `${label} must be in E.164 format.`);
  return phone;
}

export function optionalEmail(value: unknown, label: string): string | null {
  const email = optionalText(value, label, 254);
  if (email === null) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) throw new ApiError('invalid-argument', `${label} must be a valid email address.`);
  return email.toLocaleLowerCase('en-US');
}

export function optionalHttpsUrl(value: unknown, label: string, maxLength = 300): string | null {
  const text = optionalText(value, label, maxLength);
  if (text === null) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) throw new Error('invalid URL');
    return url.toString();
  } catch {
    throw new ApiError('invalid-argument', `${label} must be a valid HTTPS URL.`);
  }
}

export function requiredHttpsUrl(value: unknown, label: string, maxLength = 300): string {
  const url = optionalHttpsUrl(value, label, maxLength);
  if (url === null) throw new ApiError('invalid-argument', `${label} is required.`);
  return url;
}

export function requiredStringList(value: unknown, label: string, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value) || value.length > maxItems) {
    throw new ApiError('invalid-argument', `${label} must be a list with at most ${maxItems} entries.`);
  }
  const normalized = value.map((item, index) => requiredText(item, `${label}[${index}]`, maxLength));
  if (new Set(normalized).size !== normalized.length) throw new ApiError('invalid-argument', `${label} cannot contain duplicates.`);
  return normalized;
}
