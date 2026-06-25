import { optionsResponse, jsonResponse } from '../_shared/cors.ts';
import { getRequestUser, serviceClient } from '../_shared/supabase.ts';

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
    const reportId = String(body.report_id ?? body.reportId ?? '');
    const evidencePath = String(body.evidence_path ?? body.evidencePath ?? '');
    const evidenceName = body.evidence_name ? String(body.evidence_name) : null;

    if (!reportId || !evidencePath) {
      return jsonResponse({ error: 'report_id and evidence_path are required' }, 400);
    }

    if (!evidencePath.startsWith(`${user.id}/reports/${reportId}/`)) {
      return jsonResponse({ error: 'Invalid evidence path' }, 400);
    }

    const supabase = serviceClient();
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('id, created_by, status')
      .eq('id', reportId)
      .maybeSingle();

    if (reportError) {
      return jsonResponse({ error: reportError.message }, 500);
    }

    if (!report || report.created_by !== user.id || !['pending', 'needs_review'].includes(report.status)) {
      return jsonResponse({ error: 'Report not found or cannot be updated' }, 403);
    }

    const { error: updateError } = await supabase
      .from('reports')
      .update({
        evidence_path: evidencePath,
        evidence_name: evidenceName,
        has_evidence: true,
      })
      .eq('id', reportId);

    if (updateError) {
      return jsonResponse({ error: updateError.message }, 500);
    }

    return jsonResponse({ ok: true, evidencePath });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unexpected error' }, 500);
  }
});
