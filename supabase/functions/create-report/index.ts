import { optionsResponse, jsonResponse } from '../_shared/cors.ts';
import { normalizeCubanPhone } from '../_shared/phone.ts';
import { getRequestUser, serviceClient } from '../_shared/supabase.ts';

const REPORT_TYPES = new Set([
  'fake_sale',
  'fake_ticket_sale',
  'fake_rental',
  'suspicious_transfer',
  'fake_profile',
  'identity_impersonation',
  'whatsapp_scam',
  'money_request',
  'other',
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return optionsResponse();
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const user = await getRequestUser(req);
    if (!user) {
      return jsonResponse({ error: 'Authentication required' }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const phone = normalizeCubanPhone(body.phone);
    const reportType = String(body.reportType ?? body.report_type ?? '');
    const description = String(body.description ?? '').trim();
    const evidenceName = body.evidenceName ? String(body.evidenceName) : null;

    if (!phone.isValid) {
      return jsonResponse({ error: phone.reason }, 400);
    }

    if (!REPORT_TYPES.has(reportType)) {
      return jsonResponse({ error: 'Selecciona un tipo de reporte valido.' }, 400);
    }

    if (description.length < 20 || description.length > 1000) {
      return jsonResponse({ error: 'La descripcion debe tener entre 20 y 1000 caracteres.' }, 400);
    }

    const supabase = serviceClient();
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_blocked')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.is_blocked) {
      return jsonResponse({ error: 'Tu cuenta no puede crear reportes en este momento.' }, 403);
    }

    const sinceHour = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const sinceDay = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { count: hourCount } = await supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('created_by', user.id)
      .gte('created_at', sinceHour);

    const { count: dayCount } = await supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('created_by', user.id)
      .gte('created_at', sinceDay);

    if ((hourCount ?? 0) >= 5 || (dayCount ?? 0) >= 20) {
      await supabase.from('abuse_events').insert({
        user_id: user.id,
        event_type: 'too_many_reports',
        metadata: { hourCount, dayCount },
      });
      return jsonResponse({ error: 'Has creado varios reportes recientemente. Intenta mas tarde.' }, 429);
    }

    const { data: numberRow, error: numberError } = await supabase
      .from('reported_numbers')
      .upsert({
        phone_raw: phone.raw,
        phone_normalized: phone.normalized,
        country_code: 'CU',
      }, { onConflict: 'phone_normalized' })
      .select('id')
      .single();

    if (numberError) {
      return jsonResponse({ error: numberError.message }, 500);
    }

    const { data: duplicate } = await supabase
      .from('reports')
      .select('id')
      .eq('created_by', user.id)
      .eq('reported_number_id', numberRow.id)
      .in('status', ['pending', 'approved', 'needs_review'])
      .maybeSingle();

    if (duplicate) {
      await supabase.from('abuse_events').insert({
        user_id: user.id,
        event_type: 'duplicate_report_attempt',
        target_id: duplicate.id,
        metadata: { phone: phone.normalized },
      });
      return jsonResponse({ error: 'Ya reportaste este numero. Tu reporte sera revisado por moderacion.' }, 409);
    }

    const { data: report, error: reportError } = await supabase
      .from('reports')
      .insert({
        reported_number_id: numberRow.id,
        created_by: user.id,
        report_type: reportType,
        description,
        evidence_name: evidenceName,
        has_evidence: false,
        status: 'pending',
      })
      .select('id, created_at')
      .single();

    if (reportError) {
      return jsonResponse({ error: reportError.message }, 500);
    }

    return jsonResponse({
      id: report.id,
      status: 'pending',
      phone: phone.normalized,
      createdAt: report.created_at,
    }, 201);
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unexpected error' }, 500);
  }
});
