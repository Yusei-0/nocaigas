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
    if (!reportId) {
      return jsonResponse({ error: 'report_id is required' }, 400);
    }

    const supabase = serviceClient();
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('id, status, useful_votes_count')
      .eq('id', reportId)
      .maybeSingle();

    if (reportError) {
      return jsonResponse({ error: reportError.message }, 500);
    }

    if (!report || report.status !== 'approved') {
      return jsonResponse({ error: 'Solo puedes votar reportes aprobados.' }, 400);
    }

    const { error: voteError } = await supabase
      .from('useful_votes')
      .insert({ report_id: reportId, user_id: user.id });

    if (voteError?.code === '23505') {
      return jsonResponse({ ok: true, alreadyVoted: true, usefulVotesCount: report.useful_votes_count });
    }

    if (voteError) {
      return jsonResponse({ error: voteError.message }, 500);
    }

    return jsonResponse({
      ok: true,
      alreadyVoted: false,
      usefulVotesCount: Number(report.useful_votes_count) + 1,
    });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unexpected error' }, 500);
  }
});
