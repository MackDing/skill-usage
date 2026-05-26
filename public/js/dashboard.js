(function () {
  'use strict';

  const STRINGS = {
    en: {
      title: 'Skill Usage Dashboard',
      totalCalls: 'Total Calls',
      avgDuration: 'Avg Duration',
      successRate: 'Success Rate',
      activeNow: 'Active Now',
      errors: 'Errors',
      timeouts: 'Timeouts',
      timeline24h: '24h Timeline',
      skillRanking: 'Skill Ranking',
      name: 'Name',
      calls: 'Calls',
      p95Duration: 'P95',
      maxDuration: 'Max',
      minDuration: 'Min',
      failures: 'Failures',
      failureRate: 'Fail%',
      models: 'Models',
      sessions: 'Sessions',
      lastCalled: 'Last Called',
      systemStatus: 'System Status',
      pid: 'PID',
      startTime: 'Start Time',
      uptime: 'Uptime',
      watchPath: 'Watch Path',
      monitoringStatus: 'Monitoring',
      lastHeartbeat: 'Last Heartbeat',
      noData: 'No data yet',
      connected: 'Connected',
      disconnected: 'Disconnected',
      reconnecting: 'Reconnecting...',
      demoMode: 'DEMO MODE',
      ms: 'ms',
      sec: 's',
      min: 'min',
      hr: 'hr',
      // Star CTA
      starTip: 'If Skill-Usage helps you trim useless skills, please STAR this repo.',
      idleFound: 'You detected {count} idle useless skills. If this saves dev time, please STAR the repo.',
      demoTip: 'Demo data loaded. Test skill analysis. Star repo if satisfied.',
    },
    zh: {
      title: '技能使用仪表盘',
      totalCalls: '总调用次数',
      avgDuration: '平均耗时',
      successRate: '成功率',
      activeNow: '当前活跃',
      errors: '错误数',
      timeouts: '超时数',
      timeline24h: '24小时时间线',
      skillRanking: '技能排行',
      name: '名称',
      calls: '调用次数',
      p95Duration: 'P95',
      maxDuration: '最大',
      minDuration: '最小',
      failures: '失败数',
      failureRate: '失败率',
      models: '模型',
      sessions: '会话数',
      lastCalled: '最近调用',
      systemStatus: '系统状态',
      pid: '进程ID',
      startTime: '启动时间',
      uptime: '运行时间',
      watchPath: '监控路径',
      monitoringStatus: '监控状态',
      lastHeartbeat: '最近心跳',
      noData: '暂无数据',
      connected: '已连接',
      disconnected: '已断开',
      reconnecting: '重连中...',
      demoMode: '演示模式',
      ms: '毫秒',
      sec: '秒',
      min: '分钟',
      hr: '小时',
      // Star CTA
      starTip: '若本工具帮你甄别无效技能，欢迎点亮 Star 支持项目持续迭代。',
      idleFound: '已检测出 {count} 项闲置无效技能，若为你节约开发时间，欢迎点亮Star。',
      demoTip: '演示数据加载完成，体验技能分析效果，满意可Star支持。',
    },
  };

  let lang = localStorage.getItem('skill-dash-lang') || 'en';
  let sortKey = 'calls';
  let sortDir = -1;

  function t(key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key; }

  function setLang(newLang) {
    lang = newLang;
    localStorage.setItem('skill-dash-lang', lang);
    document.documentElement.lang = lang;
    document.getElementById('lang-toggle').textContent = lang === 'en' ? '中文' : 'English';
    document.querySelectorAll('[data-key]').forEach(function (el) {
      if (el.tagName === 'INPUT') return;
      el.textContent = t(el.getAttribute('data-key'));
    });
    document.title = t('title');
    updateStarCTA();
  }

  function updateStarCTA() {
    var starLink = document.getElementById('star-link');
    if (starLink) starLink.title = t('starTip');
    var statsCta = document.getElementById('stats-cta');
    if (statsCta) statsCta.textContent = '\u{1f4a1} ' + t('starTip');
  }

  function countIdle(skills) {
    var n = 0;
    for (var i = 0; i < skills.length; i++) {
      if (skills[i].calls === 0) n++;
    }
    return n;
  }

  function showIdleCTA(count) {
    var el = document.getElementById('idle-cta');
    if (!el) return;
    if (count > 0) {
      el.classList.remove('hidden');
      el.innerHTML = t('idleFound').replace('{count}', '<strong>' + count + '</strong>');
    } else {
      el.classList.add('hidden');
    }
  }

  function fmtDuration(ms) {
    if (ms == null || ms === 0) return '0' + t('ms');
    if (ms < 1000) return ms + t('ms');
    if (ms < 60000) return (ms / 1000).toFixed(1) + t('sec');
    if (ms < 3600000) return (ms / 60000).toFixed(1) + t('min');
    return (ms / 3600000).toFixed(1) + t('hr');
  }

  function fmtTime(iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    var now = new Date();
    var diff = now - d;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return d.toLocaleDateString();
  }

  function fmtUptime(sec) {
    if (sec < 60) return sec + 's';
    if (sec < 3600) return Math.floor(sec / 60) + 'm ' + (sec % 60) + 's';
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    return h + 'h ' + m + 'm';
  }

  // Canvas chart
  var chartCanvas = document.getElementById('timeline-chart');
  var ctx = chartCanvas.getContext('2d');

  function drawChart(timeline) {
    var W = chartCanvas.width = chartCanvas.offsetWidth * (window.devicePixelRatio || 1);
    var H = chartCanvas.height = 280 * (window.devicePixelRatio || 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    var cw = chartCanvas.offsetWidth;
    var ch = 280;
    var pad = { top: 20, right: 20, bottom: 36, left: 50 };
    var pw = cw - pad.left - pad.right;
    var ph = ch - pad.top - pad.bottom;

    ctx.clearRect(0, 0, cw, ch);

    var counts = timeline.counts || [];
    var errors = timeline.errors || [];
    var hours = timeline.hours || [];
    var maxVal = 1;
    for (var i = 0; i < counts.length; i++) {
      maxVal = Math.max(maxVal, counts[i]);
    }
    maxVal = Math.ceil(maxVal * 1.15);

    // Grid lines
    ctx.strokeStyle = '#1e2350';
    ctx.lineWidth = 1;
    var gridLines = 4;
    for (var g = 0; g <= gridLines; g++) {
      var y = pad.top + (ph / gridLines) * g;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(cw - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = '#5a5f80';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxVal - (maxVal / gridLines) * g), pad.left - 8, y + 4);
    }

    // Bars
    var barW = Math.max(2, (pw / 24) * 0.7);
    var gap = (pw / 24) * 0.3;
    for (var i = 0; i < 24; i++) {
      var x = pad.left + (pw / 24) * i + gap / 2;
      var callH = (counts[i] / maxVal) * ph;
      var errH = (errors[i] / maxVal) * ph;

      // Error bar
      if (errH > 0) {
        ctx.fillStyle = '#ff4757';
        ctx.fillRect(x, pad.top + ph - errH, barW, errH);
      }

      // Call bar
      var callTop = pad.top + ph - callH;
      var barHAdj = callH - errH;
      if (barHAdj < 0) barHAdj = 0;
      ctx.fillStyle = '#00d4aa';
      ctx.fillRect(x, callTop, barW, barHAdj);

      // Hour label
      ctx.fillStyle = '#5a5f80';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      if (i % 3 === 0) {
        ctx.fillText(hours[i], x + barW / 2, ch - 8);
      }
    }
  }

  // Table rendering
  function renderTable(skills) {
    var tbody = document.getElementById('skill-tbody');
    var sorted = skills.slice().sort(function (a, b) {
      var av = a[sortKey];
      var bv = b[sortKey];
      if (typeof av === 'string') return sortDir * av.localeCompare(bv);
      return sortDir * ((av || 0) - (bv || 0));
    });

    if (sorted.length === 0) {
      tbody.innerHTML = '<tr><td colspan="11" class="empty-row">' + t('noData') + '</td></tr>';
      return;
    }

    tbody.innerHTML = sorted.map(function (s) {
      var modelsHtml = (s.models || []).slice(0, 3).map(function (m) {
        return '<span class="model-tag">' + esc(m) + '</span>';
      }).join('');

      return '<tr>' +
        '<td class="skill-name">' + esc(s.name) + '</td>' +
        '<td class="val-calls">' + s.calls + '</td>' +
        '<td class="val-duration">' + fmtDuration(s.avgDuration) + '</td>' +
        '<td class="val-duration">' + fmtDuration(s.p95Duration) + '</td>' +
        '<td class="val-duration">' + fmtDuration(s.maxDuration) + '</td>' +
        '<td class="val-duration">' + fmtDuration(s.minDuration) + '</td>' +
        '<td class="' + (s.failures > 0 ? 'val-failure' : 'val-success') + '">' + s.failures + '</td>' +
        '<td class="' + (s.failureRate > 0 ? 'val-failure' : 'val-success') + '">' + s.failureRate.toFixed(1) + '%</td>' +
        '<td>' + modelsHtml + '</td>' +
        '<td class="val-sessions">' + s.sessions + '</td>' +
        '<td class="val-duration">' + fmtTime(s.lastCalled) + '</td>' +
        '</tr>';
    }).join('');
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // Update all UI from stats data
  function updateUI(data) {
    var g = data.global || {};
    var val = function (id, v) { document.getElementById(id).textContent = v; };
    val('val-totalCalls', g.totalCalls || 0);
    val('val-avgDuration', fmtDuration(g.avgDuration));
    val('val-successRate', (g.successRate || 100) + '%');
    val('val-activeNow', g.activeNow || 0);
    val('val-errors', g.errors || 0);
    val('val-timeouts', g.timeouts || 0);

    if (data.timeline) drawChart(data.timeline);
    if (data.skills) {
      renderTable(data.skills);
      showIdleCTA(countIdle(data.skills));
    }
  }

  function updateSystem(sys) {
    if (!sys) return;
    document.getElementById('sys-pid').textContent = sys.pid || '-';
    document.getElementById('sys-startTime').textContent = sys.startTime ? new Date(sys.startTime).toLocaleString() : '-';
    document.getElementById('sys-uptime').textContent = sys.uptime != null ? fmtUptime(sys.uptime) : '-';
    document.getElementById('sys-watchPath').textContent = sys.watchPath || '-';
    document.getElementById('sys-monitoringStatus').textContent = sys.monitoringStatus || '-';
    document.getElementById('sys-lastHeartbeat').textContent = sys.lastHeartbeat ? new Date(sys.lastHeartbeat).toLocaleString() : '-';
  }

  // SSE connection
  function connectSSE() {
    var es = new EventSource('/events');
    var badge = document.getElementById('connection-badge');

    es.onopen = function () {
      badge.textContent = t('connected');
      badge.className = 'badge connected';
    };

    es.onmessage = function (evt) {
      try {
        var data = JSON.parse(evt.data);
        updateUI(data);
      } catch (e) { /* ignore parse errors */ }
    };

    es.onerror = function () {
      badge.textContent = t('disconnected');
      badge.className = 'badge disconnected';
      es.close();
      setTimeout(connectSSE, 3000);
      badge.textContent = t('reconnecting');
    };
  }

  // System info fetch
  function fetchSystem() {
    fetch('/api/system')
      .then(function (r) { return r.json(); })
      .then(function (data) { updateSystem(data.system); })
      .catch(function () {});
  }

  // Lang toggle
  document.getElementById('lang-toggle').addEventListener('click', function () {
    setLang(lang === 'en' ? 'zh' : 'en');
  });

  // Table sorting
  document.querySelectorAll('#skill-table thead th.sortable').forEach(function (th) {
    th.addEventListener('click', function () {
      var key = th.getAttribute('data-sort');
      if (sortKey === key) {
        sortDir = -sortDir;
      } else {
        sortKey = key;
        sortDir = key === 'calls' ? -1 : 1;
      }
      document.querySelectorAll('#skill-table thead th.sortable').forEach(function (el) {
        el.classList.remove('sorted');
        var arrow = el.querySelector('.sort-arrow');
        if (arrow) arrow.remove();
      });
      th.classList.add('sorted');
      var arrow = document.createElement('span');
      arrow.className = 'sort-arrow';
      arrow.textContent = sortDir === 1 ? ' ▲' : ' ▼';
      th.appendChild(arrow);

      fetch('/api/stats')
        .then(function (r) { return r.json(); })
        .then(function (data) { if (data.skills) renderTable(data.skills); })
        .catch(function () {});
    });
  });

  // Parse URL params for demo badge
  if (window.location.search.includes('demo')) {
    document.getElementById('demo-badge').classList.remove('hidden');
  }

  // Init
  // Respect show_star_tip config
  var showTips = document.body.getAttribute('data-show-star-tip') !== 'false';
  if (!showTips) {
    var el;
    el = document.getElementById('star-link'); if (el) el.classList.add('hidden');
    el = document.getElementById('stats-cta'); if (el) el.classList.add('hidden');
    el = document.getElementById('idle-cta'); if (el) el.classList.add('hidden');
  }
  setLang(lang);
  fetch('/api/stats').then(function (r) { return r.json(); }).then(updateUI).catch(function () {});
  fetchSystem();
  connectSSE();
  setInterval(fetchSystem, 30000);
})();