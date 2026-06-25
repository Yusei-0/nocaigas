import { optionsResponse, jsonResponse } from '../_shared/cors.ts';
import { normalizeCubanPhone } from '../_shared/phone.ts';
import { serviceClient } from '../_shared/supabase.ts';

const REPORT_LABELS: Record<string, string> = {
  fake_sale: 'Venta falsa',
  fake_ticket_sale: 'Venta de pasaje falso',
  fake_rental: 'Alquiler falso',
  suspicious_transfer: 'Transferencia sospechosa',
  fake_profile: 'Perfil falso',
  identity_impersonation: 'Suplantacion de identidad',
  whatsapp_scam: 'Estafa por WhatsApp',
  money_request: 'Pedido de dinero sospechoso',
  other: 'Otro',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return optionsResponse();
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const body = await req.json().catch(() => ({}));
    const phone = normalizeCubanPhone(body.phone);

    if (!phone.isValid) {
      return jsonResponse({ error: phone.reason }, 400);
    }

    const supabase = serviceClient();
    const { data: numberRow, error: numberError } = await supabase
      .from('reported_numbers')
      .select('id, phone_normalized, risk_level, approved_reports_count, main_report_type, last_report_at')
      .eq('phone_normalized', phone.normalized)
      .maybeSingle();

    if (numberError) {
      return jsonResponse({ error: numberError.message }, 500);
    }

    if (!numberRow || Number(numberRow.approved_reports_count) === 0) {
      return jsonResponse({
        exists: false,
        phone: phone.normalized,
        riskLevel: 'none',
        approvedReportsCount: 0,
        reportTypes: [],
        reports: [],
      });
    }

    const { data: reports, error: reportsError } = await supabase
      .from('reports')
      .select('id, report_type, moderated_description, description, useful_votes_count, created_at, has_evidence')
      .eq('reported_number_id', numberRow.id)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (reportsError) {
      return jsonResponse({ error: reportsError.message }, 500);
    }

    const safeReports = (reports ?? []).map((report) => ({
      id: report.id,
      report_type: report.report_type,
      report_type_label: REPORT_LABELS[report.report_type] ?? 'Reporte comunitario',
      moderated_description: report.moderated_description || report.description,
      useful_votes_count: report.useful_votes_count,
      created_at: report.created_at,
      has_evidence: report.has_evidence,
    }));

    return jsonResponse({
      exists: true,
      phone: phone.normalized,
      riskLevel: numberRow.risk_level,
      approvedReportsCount: numberRow.approved_reports_count,
      mainReportType: numberRow.main_report_type,
      mainReportTypeLabel: REPORT_LABELS[numberRow.main_report_type] ?? 'Reporte comunitario',
      lastReportAt: numberRow.last_report_at,
      reportTypes: [...new Set(safeReports.map((report) => report.report_type_label))],
      reports: safeReports,
    });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unexpected error' }, 500);
  }
});
