# ⭐ Skill-Usage — Zero-Dependency AI Skill Call Real-Time Dashboard

[![Stars](https://img.shields.io/github/stars/MackDing/skill-usage?style=social)](https://github.com/MackDing/skill-usage)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Monitor **OpenClaw / Hermes-Agent / Claude Code / Codex** skill calls, eliminate redundant & invalid skills. Zero dependencies, pure Node.js + vanilla web.

> 💡 **If Skill-Usage helps you trim useless skills, please STAR this repo.** Your star drives continuous updates & wider Agent compatibility.
> 【中文】若本工具帮你甄别无效技能，欢迎点亮 Star 支持项目持续迭代。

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

## Usage Tips

1. Run with `--demo` first to see how the dashboard looks
2. Point `--watch` at your agent's session log directory
3. Sort the skill table by **Failure Rate** to find broken skills
4. Sort by **Calls** descending to see your core skill stack
5. Skills with 0 calls = idle, safe to remove

## Support

**If Skill-Usage solves your skill redundancy problem:**

⭐ **[Star on GitHub](https://github.com/MackDing/skill-usage)**

We will keep adding Agent compatibility, alert features, and multi-terminal client updates.

【支持项目】工具解决技能冗余问题请点亮 Star，后续持续新增 Agent 兼容、告警、桌面客户端等功能。

## License

MIT
