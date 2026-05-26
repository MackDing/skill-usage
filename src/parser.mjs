export function parseJSONL(line) {
  if (!line || !line.trim()) return null;
  try {
    const obj = JSON.parse(line);
    return normalize(obj);
  } catch {
    return null;
  }
}

export function parseJSONLStream(chunk) {
  const lines = chunk.toString().split('\n');
  const records = [];
  for (const line of lines) {
    const rec = parseJSONL(line);
    if (rec) records.push(rec);
  }
  return records;
}

function normalize(obj) {
  const ts = obj.timestamp || obj.ts || obj.time || obj.created_at || obj.createdAt || Date.now();
  const timestamp = new Date(ts).toISOString();

  const source = detectSource(obj);

  let skill = obj.skill || obj.skill_name || obj.name || obj.tool || obj.command || 'unknown';

  let duration = obj.duration || obj.duration_ms || obj.elapsed || obj.latency || 0;
  if (typeof duration === 'string') duration = parseFloat(duration) || 0;

  let success = true;
  let error = null;
  if (obj.status) {
    success = obj.status === 'success' || obj.status === 'ok' || obj.status === 200;
    error = obj.status === 'error' ? (obj.error || obj.message || 'error') : null;
    if (obj.status === 'timeout') error = 'timeout';
  }
  if (obj.success !== undefined) success = Boolean(obj.success);
  if (obj.error) error = typeof obj.error === 'string' ? obj.error : 'error';

  const model = obj.model || obj.model_name || obj.llm || null;
  const sessionId = obj.session || obj.session_id || obj.sessionId || obj.conversation_id || null;

  return {
    timestamp,
    skill: String(skill).toLowerCase().replace(/\s+/g, '-'),
    source,
    duration: Math.round(Number(duration) || 0),
    success,
    error,
    model,
    sessionId,
  };
}

function detectSource(obj) {
  const src = obj.source || obj._source || obj.from || '';
  if (src) return src.toLowerCase();

  if (obj.claude_session_id || obj.claude_code_version) return 'claudecode';
  if (obj.codex_session_id || obj.codex_version) return 'codex';
  if (obj.openclaw_version || obj.claw_session_id) return 'openclaw';
  if (obj.hermes_version || obj.hermes_session_id) return 'hermes';

  return 'unknown';
}