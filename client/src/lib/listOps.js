// Array (experience/education/projects) ko immutable tareeke se badalne ke helpers.
// List helpers (experience/education/projects) — immutable updates
export const listOps = (data, onChange) => ({
  add: (item) => onChange([...data, item]),
  remove: (i) => onChange(data.filter((_, idx) => idx !== i)),
  update: (i, field, value) => onChange(data.map((it, idx) => (idx === i ? { ...it, [field]: value } : it))),
  move: (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= data.length) return;
    const next = [...data];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  },
});
