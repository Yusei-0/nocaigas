import { Injectable } from '@angular/core';

export interface NormalizedPhone {
  raw: string;
  normalized: string;
  display: string;
  isValid: boolean;
  reason?: string;
}

@Injectable({ providedIn: 'root' })
export class PhoneNormalizerService {
  normalize(value: string): NormalizedPhone {
    const raw = value.trim();
    let digits = raw.replace(/^tel:/i, '').replace(/\D/g, '');

    if (digits.startsWith('00')) {
      digits = digits.slice(2);
    }

    if (digits.length === 8 && digits.startsWith('5')) {
      digits = `53${digits}`;
    }

    const normalized = digits.startsWith('53') ? `+${digits}` : digits ? `+${digits}` : '';
    const isCubanMobile = /^\+535\d{7}$/.test(normalized);

    return {
      raw,
      normalized,
      display: this.format(normalized),
      isValid: isCubanMobile,
      reason: isCubanMobile ? undefined : 'Revisa el número. Parece que faltan dígitos.',
    };
  }

  extractCandidate(value: string): NormalizedPhone | null {
    const normalized = this.normalize(value);
    return normalized.isValid ? normalized : null;
  }

  format(phone: string): string {
    const digits = phone.replace(/\D/g, '');

    if (/^535\d{7}$/.test(digits)) {
      return `+53 ${digits.slice(2, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    }

    return phone;
  }
}
