import { EventEmitter } from 'node:events';

class StatsEngine extends EventEmitter {
  constructor() {
    super();
    this.reset();
  }

  reset() {
    this.global = {
      totalCalls: 0,
      totalDuration: 0,
      avgDuration: 0,
      successRate: 100,
      activeNow: 0,
      errors: 0,
      timeouts: 0,
    };
    this.skills = new Map();
    this.timeline = {
      hours: Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00'),
      counts: new Array(24).fill(0),
      errors: new Array(24).fill(0),
    };
    this.sessions = new Set();
    this.activeSessions = new Map();
    this.sessionSkillMap = new Map();
  }

  ingest(record) {
    const { timestamp, skill, duration, success, error, model, sessionId, source } = record;
    const hour = new Date(timestamp).getHours();

    this.global.totalCalls++;
    this.global.totalDuration += duration || 0;
    this.global.avgDuration = Math.round(this.global.totalDuration / this.global.totalCalls);

    if (error || !success) {
      this.global.errors++;
      this.timeline.errors[hour]++;
    }

    if (error === 'timeout') {
      this.global.timeouts++;
    }

    this.global.successRate = Math.round(
      ((this.global.totalCalls - this.global.errors) / this.global.totalCalls) * 10000
    ) / 100;

    this.timeline.counts[hour]++;

    if (sessionId) {
      this.sessions.add(sessionId);
      this.activeSessions.set(sessionId, Date.now());
      if (!this.sessionSkillMap.has(sessionId)) {
        this.sessionSkillMap.set(sessionId, new Set());
      }
      this.sessionSkillMap.get(sessionId).add(skill);
    }

    this.global.activeNow = this.activeSessions.size;

    if (!this.skills.has(skill)) {
      this.skills.set(skill, {
        name: skill,
        calls: 0,
        totalDuration: 0,
        durations: [],
        failures: 0,
        timeouts: 0,
        models: new Set(),
        sessions: new Set(),
        lastCalled: null,
      });
    }

    const s = this.skills.get(skill);
    s.calls++;
    if (duration != null) {
      s.totalDuration += duration;
      s.durations.push(duration);
      if (s.durations.length > 1000) s.durations.shift();
    }
    s.avgDuration = s.calls > 0 ? Math.round(s.totalDuration / s.calls) : 0;
    if (!success || error) {
      s.failures++;
    }
    if (error === 'timeout') s.timeouts++;
    if (model) s.models.add(model);
    if (sessionId) s.sessions.add(sessionId);
    s.lastCalled = timestamp;

    this._computeSkillStats(s);

    this.emit('update', this.toJSON());
  }

  _computeSkillStats(s) {
    if (s.durations.length > 0) {
      const sorted = [...s.durations].sort((a, b) => a - b);
      const len = sorted.length;
      s.minDuration = sorted[0];
      s.maxDuration = sorted[len - 1];
      const p95Idx = Math.ceil(len * 0.95) - 1;
      s.p95Duration = sorted[p95Idx >= 0 ? p95Idx : 0];
    } else {
      s.minDuration = 0;
      s.maxDuration = 0;
      s.p95Duration = 0;
    }
    s.failureRate = s.calls > 0
      ? Math.round((s.failures / s.calls) * 10000) / 100
      : 0;
  }

  toJSON() {
    const skillsArr = [];
    for (const s of this.skills.values()) {
      skillsArr.push({
        name: s.name,
        calls: s.calls,
        avgDuration: s.avgDuration || 0,
        p95Duration: s.p95Duration || 0,
        maxDuration: s.maxDuration || 0,
        minDuration: s.minDuration || 0,
        failures: s.failures,
        failureRate: s.failureRate || 0,
        timeouts: s.timeouts,
        models: [...s.models],
        sessions: s.sessions.size,
        lastCalled: s.lastCalled,
      });
    }
    skillsArr.sort((a, b) => b.calls - a.calls);

    return {
      global: { ...this.global },
      skills: skillsArr,
      timeline: {
        hours: this.timeline.hours,
        counts: this.timeline.counts,
        errors: this.timeline.errors,
      },
    };
  }
}

export const stats = new StatsEngine();