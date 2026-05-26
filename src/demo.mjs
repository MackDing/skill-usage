const SKILLS = [
  'code-review', 'security-audit', 'deploy', 'test-gen', 'refactor',
  'doc-writer', 'bug-finder', 'api-builder', 'schema-designer', 'ui-builder',
  'data-migrate', 'perf-optimize', 'log-analyzer', 'config-manager', 'dependency-updater',
];

const MODELS = [
  'claude-opus-4-7', 'claude-sonnet-4-6', 'claude-haiku-4-5',
  'gpt-4o', 'gpt-4-turbo', 'gemini-pro',
];

const SOURCES = ['claudecode', 'codex', 'openclaw', 'hermes'];

let timer = null;

export function startDemo(statsEngine, intervalMs = 15000) {
  if (timer) return;

  const emitBatch = () => {
    const count = 1 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const ts = Date.now() - Math.floor(Math.random() * 3600000);
      const skill = SKILLS[Math.floor(Math.random() * SKILLS.length)];
      const model = MODELS[Math.floor(Math.random() * MODELS.length)];
      const source = SOURCES[Math.floor(Math.random() * SOURCES.length)];
      const sessionId = 'sess-' + Math.random().toString(36).slice(2, 8);
      const success = Math.random() > 0.08;
      const error = !success ? (Math.random() > 0.3 ? 'execution_error' : 'timeout') : null;
      const duration = Math.floor(200 + Math.random() * 15000);

      statsEngine.ingest({
        timestamp: new Date(ts).toISOString(),
        skill,
        source,
        duration,
        success,
        error,
        model,
        sessionId,
      });
    }
  };

  emitBatch();
  timer = setInterval(emitBatch, intervalMs);
  console.log(`Demo mode: generating 1-5 events every ${intervalMs}ms`);
  console.log('💡 Demo data loaded. Test skill analysis. Star repo if satisfied: https://github.com/MackDing/skill-usage');
}

export function stopDemo() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}