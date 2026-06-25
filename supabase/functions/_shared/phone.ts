export interface NormalizedPhone {
  raw: string;
  normalized: string;
  isValid: boolean;
  reason?: string;
}

export function normalizeCubanPhone(value: string): NormalizedPhone {
  const raw = String(value ?? '').trim();
  let digits = raw.replace(/^tel:/i, '').replace(/\D/g, '');

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  if (digits.length === 8 && digits.startsWith('5')) {
    digits = `53${digits}`;
  }

  const normalized = digits.startsWith('53') ? `+${digits}` : digits ? `+${digits}` : '';
  const isValid = /^\+535\d{7}$/.test(normalized);

  return {
    raw,
    normalized,
    isValid,
    reason: isValid ? undefined : 'Revisa el numero. Parece que faltan digitos.',
  };
}
