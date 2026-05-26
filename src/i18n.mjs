const strings = {
  en: {
    title: 'Skill Usage Dashboard',
    globalStats: 'Global Stats',
    totalCalls: 'Total Calls',
    totalDuration: 'Total Duration',
    avgDuration: 'Avg Duration',
    successRate: 'Success Rate',
    activeNow: 'Active Now',
    errors: 'Errors',
    timeouts: 'Timeouts',
    skillRanking: 'Skill Ranking',
    name: 'Name',
    calls: 'Calls',
    p95Duration: 'P95 Duration',
    maxDuration: 'Max Duration',
    minDuration: 'Min Duration',
    failures: 'Failures',
    failureRate: 'Failure Rate',
    models: 'Models',
    sessions: 'Sessions',
    lastCalled: 'Last Called',
    timeline24h: '24h Timeline',
    systemStatus: 'System Status',
    pid: 'PID',
    startTime: 'Start Time',
    uptime: 'Uptime',
    logPath: 'Log Path',
    watchPath: 'Watch Path',
    codexHome: 'Codex Home',
    monitoringStatus: 'Monitoring',
    lastHeartbeat: 'Last Heartbeat',
    noData: 'No data yet',
    sortAsc: 'Sort ascending',
    sortDesc: 'Sort descending',
    connected: 'Connected',
    disconnected: 'Disconnected',
    reconnecting: 'Reconnecting...',
    demoMode: 'DEMO MODE',
    langToggle: '中文',
    loading: 'Loading...',
    ms: 'ms',
    sec: 's',
    min: 'min',
    hr: 'hr',
  },
  zh: {
    title: '技能使用仪表盘',
    globalStats: '全局统计',
    totalCalls: '总调用次数',
    totalDuration: '总耗时',
    avgDuration: '平均耗时',
    successRate: '成功率',
    activeNow: '当前活跃',
    errors: '错误数',
    timeouts: '超时数',
    skillRanking: '技能排行',
    name: '名称',
    calls: '调用次数',
    p95Duration: 'P95耗时',
    maxDuration: '最大耗时',
    minDuration: '最小耗时',
    failures: '失败数',
    failureRate: '失败率',
    models: '模型',
    sessions: '会话数',
    lastCalled: '最近调用',
    timeline24h: '24小时时间线',
    systemStatus: '系统状态',
    pid: '进程ID',
    startTime: '启动时间',
    uptime: '运行时间',
    logPath: '日志路径',
    watchPath: '监控路径',
    codexHome: 'Codex目录',
    monitoringStatus: '监控状态',
    lastHeartbeat: '最近心跳',
    noData: '暂无数据',
    sortAsc: '升序排列',
    sortDesc: '降序排列',
    connected: '已连接',
    disconnected: '已断开',
    reconnecting: '重连中...',
    demoMode: '演示模式',
    langToggle: 'English',
    loading: '加载中...',
    ms: '毫秒',
    sec: '秒',
    min: '分钟',
    hr: '小时',
  },
};

const langCache = new Map();

export function t(key, lang) {
  if (!lang) lang = 'en';
  if (lang.includes(',')) lang = lang.split(',')[0].trim();
  if (lang.includes(';')) lang = lang.split(';')[0].trim();
  if (lang === 'zh' || lang.startsWith('zh-')) lang = 'zh';
  else lang = 'en';

  const dict = strings[lang] || strings.en;
  return dict[key] || strings.en[key] || key;
}

export function detectLang(acceptLanguage) {
  if (!acceptLanguage) return 'en';
  const cached = langCache.get(acceptLanguage);
  if (cached) return cached;
  const first = acceptLanguage.split(',')[0].trim();
  const lang = first.startsWith('zh') ? 'zh' : 'en';
  langCache.set(acceptLanguage, lang);
  return lang;
}

export function getStrings(lang) {
  return strings[lang] || strings.en;
}

// Star CTA strings
export const STAR_URL = 'https://github.com/MackDing/skill-usage';

export const starCTA = {
  en: {
    tip: 'If Skill-Usage helps you trim useless skills, please STAR this repo.',
    idleFound: 'You detected {count} idle useless skills. If this saves dev time, please STAR the repo.',
    demoTip: 'Demo data loaded. Test skill analysis. Star repo if satisfied.',
    navLabel: '\u2b50 Star',
    navHover: 'Support continuous iteration of Skill-Usage.',
  },
  zh: {
    tip: '若本工具帮你甄别无效技能，欢迎点亮 Star 支持项目持续迭代。',
    idleFound: '已检测出 {count} 项闲置无效技能，若为你节约开发时间，欢迎点亮Star。',
    demoTip: '演示数据加载完成，体验技能分析效果，满意可Star支持。',
    navLabel: '\u2b50 \u70b9\u4eae',
    navHover: '支持Skill-Usage项目持续迭代。',
  },
};