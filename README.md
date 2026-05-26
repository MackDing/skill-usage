# Skill-Usage

**AI Agent Skill Call Monitor — Zero Dependencies, Real-Time, Cross-Platform**

A lightweight monitoring dashboard for AI agent skill calls. Supports **OpenClaw, Hermes-Agent, Claude Code, Codex** and any JSONL-based agent framework.

## Why

Most AI agent iteration bottlenecks are NOT about skill quantity — they're about skill redundancy, invalidity, failure, and performance loss. Skill-Usage helps you:

1. **Data transparency** — quantify all skill call behaviors
2. **Efficiency optimization** — eliminate idle, low-quality, high-latency skills  
3. **Problem tracing** — real-time error/timeout/abnormal monitoring
4. **Lightweight** — zero dependencies, no database, pure file persistence

## Quick Start

```bash
# Clone
git clone https://github.com/MackDing/skill-usage.git
cd skill-usage

# Start (zero install needed — Node.js built-in only)
node src/server.mjs --watch ./sessions

# Open http://localhost:3456
```

## Features

- 📊 Real-time global stats: total calls, latency, success rate, active calls
- 📈 Multi-dimension skill ranking: frequency, P95 latency, failure rate, model distribution
- ⚡ SSE real-time updates — no polling, no manual refresh
- 💾 JSONL log persistence with auto-sharding and cleanup
- 🕐 24-hour aggregated timeline with heat trends
- 🖥️ System status panel: PID, uptime, log paths, heartbeat
- 🌐 Full bilingual (EN/ZH) adaptive UI
- 🎭 Demo data injection for testing/demo scenarios
- 📁 One-click auto-monitor Codex `sessions/**/*.jsonl`
- 🔍 Anomaly highlighting, idle skill partitioning

## Platform Compatibility

| Agent Framework | Status |
|---|---|
| OpenClaw | ✅ Native |
| Hermes-Agent | ✅ Native |
| Claude Code | ✅ Native |
| Codex | ✅ Native |
| Any JSONL-based agent | ✅ Extensible |

| OS | Status |
|---|---|
| macOS (Intel/M-series) | ✅ |
| Windows 10/11 | ✅ |
| Linux | ✅ |
| WSL | ✅ |

## Architecture

```
skill-usage/
├── src/
│   ├── server.mjs        # HTTP + SSE server (zero deps)
│   ├── watcher.mjs       # File system watcher for JSONL
│   ├── parser.mjs        # JSONL log parser
│   ├── stats.mjs         # Statistics engine
│   ├── i18n.mjs          # Bilingual strings
│   └── demo.mjs          # Demo data generator
├── public/
│   ├── index.html        # Dashboard UI
│   ├── css/
│   │   └── dashboard.css
│   └── js/
│       └── dashboard.js  # SSE client + rendering
├── logs/                 # JSONL log storage (gitignored)
└── README.md
```

## License

MIT
