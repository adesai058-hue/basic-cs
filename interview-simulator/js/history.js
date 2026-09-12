// ============================================================
// Interview history — persisted in localStorage.
// ============================================================

const KEY = 'interview-sim-history-v1';
const CAP = 40;

function safeParse(json) { try { return JSON.parse(json); } catch { return []; } }

export const History = {
  all() {
    if (typeof localStorage === 'undefined') return [];
    return safeParse(localStorage.getItem(KEY) || '[]');
  },

  save(result) {
    const list = this.all();
    const entry = {
      id: `i-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      date: result.date || new Date().toISOString(),
      jobId: result.jobId,
      jobTitle: result.jobTitle,
      difficulty: result.difficulty,
      difficultyLabel: result.difficultyLabel,
      interviewer: result.interviewer,
      overall: result.overall,
      dims: result.dims,
      grade: result.grade,
      gradeNote: result.gradeNote,
      answered: result.answered,
      incomplete: !!result.incomplete,
      durationMs: result.durationMs,
      wordCount: result.wordCount,
      records: result.records,
      skillsMentioned: result.skillsMentioned,
    };
    list.unshift(entry);
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, CAP)));
    return entry;
  },

  remove(id) {
    const list = this.all().filter((e) => e.id !== id);
    localStorage.setItem(KEY, JSON.stringify(list));
  },

  clear() {
    localStorage.removeItem(KEY);
  },
};
