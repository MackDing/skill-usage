import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { parseJSONLStream } from './parser.mjs';

export class Watcher {
  constructor(watchPath, statsEngine) {
    this.watchPath = watchPath;
    this.stats = statsEngine;
    this.watcher = null;
    this.debounceTimer = null;
    this.debounceMs = 500;
    this.pending = new Set();
    this.running = false;
  }

  start() {
    if (!existsSync(this.watchPath)) {
      console.error(`Watch path does not exist: ${this.watchPath}`);
      return;
    }

    this.running = true;

    this.watcher = watch(this.watchPath, { recursive: true }, (eventType, filename) => {
      if (!filename || extname(filename) !== '.jsonl') return;
      const fullPath = join(this.watchPath, filename);
      this.pending.add(fullPath);
      this._scheduleDebounce();
    });

    this.watcher.on('error', (err) => {
      console.error('Watcher error:', err.message);
    });

    console.log(`Watching: ${this.watchPath}`);
  }

  _scheduleDebounce() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this._processPending(), this.debounceMs);
  }

  async _processPending() {
    const files = [...this.pending];
    this.pending.clear();

    for (const file of files) {
      try {
        if (!existsSync(file)) continue;
        const content = await readFile(file, 'utf-8');
        const records = parseJSONLStream(content);
        for (const rec of records) {
          this.stats.ingest(rec);
        }
      } catch (err) {
        console.error(`Error reading ${file}:`, err.message);
      }
    }
  }

  stop() {
    this.running = false;
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}