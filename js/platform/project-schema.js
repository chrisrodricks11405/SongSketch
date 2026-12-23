const MAX_BYTES = 2_000_000;
export function validateProject(project) {
  const errors = [];
  if (!project || typeof project !== 'object' || Array.isArray(project)) return { valid: false, errors: ['Project must be an object.'] };
  if (typeof project.title !== 'string' || project.title.length > 120) errors.push('Title must be at most 120 characters.');
  if (!Number.isInteger(project.key) || project.key < 0 || project.key > 11) errors.push('Key must be between 0 and 11.');
  if (!['major', 'minor', 'dorian', 'mixolydian', 'harmonic_minor'].includes(project.mode)) errors.push('Unsupported musical mode.');
  if (!Number.isFinite(project.bpm) || project.bpm < 20 || project.bpm > 400) errors.push('Tempo must be between 20 and 400 BPM.');
  if (!Number.isInteger(project.bars) || project.bars < 1 || project.bars > 256) errors.push('Bars must be between 1 and 256.');
  if (!Array.isArray(project.chords) || project.chords.length > 4096) errors.push('Chord data is missing or too large.');
  if (!Array.isArray(project.melody) || project.melody.length > 20000) errors.push('Melody data is missing or too large.');
  try { if (JSON.stringify(project).length > MAX_BYTES) errors.push('Project exceeds the 2 MB limit.'); }
  catch { errors.push('Project cannot be serialized.'); }
  return { valid: errors.length === 0, errors };
}
