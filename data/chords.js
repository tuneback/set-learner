/**
 * Accompaniment chord voicings for Irish traditional music (Pub Snug & Ink SVG).
 * Tunings:
 *  - dadgad: 6-string guitar in D-A-D-G-A-D (comprehensive Irish accompaniment voicings)
 *  - gdad:   4-course Irish bouzouki in G-D-A-D
 *  - standard: 6-string guitar in E-A-D-G-B-E
 */
export const TUNINGS = {
  dadgad: {
    id: "dadgad",
    label: "Guitar (DADGAD)",
    strings: ["D", "A", "D", "G", "A", "D"],
    chords: {
      // D family
      D:      { frets: [0, 0, 0, 2, 0, 0], note: "D5 (open Irish drone)", group: "D" },
      D5:     { frets: [0, 0, 0, 2, 0, 0], note: "D5 (modal, no 3rd)", group: "D" },
      Dmaj7:  { frets: [0, 0, 0, 2, 4, 0], note: "Dmaj7 (warm)", group: "D" },
      D6:     { frets: [0, 0, 0, 4, 2, 0], note: "D6", group: "D" },
      "D/F#": { frets: [4, 0, 0, 2, 0, 0], note: "D/F# (walking bass)", group: "D" },
      "D/C#": { frets: [-1, 4, 0, 2, 0, 0], note: "D/C# (descending bass)", group: "D" },
      "D/B":  { frets: [-1, 2, 0, 2, 0, 0], note: "D/B (Bm7 feel)", group: "D" },
      Dm:     { frets: [0, 0, 0, 2, 3, 0], note: "Dm7 / Dm", group: "D" },
      Dm7:    { frets: [0, 0, 3, 2, 3, 0], note: "Dm7 (rich)", group: "D" },

      // G family
      G:      { frets: [5, 5, 0, 0, 0, 0], note: "G6 / G5 (open)", group: "G" },
      G6:     { frets: [5, 5, 0, 4, 0, 0], note: "G6 (bright)", group: "G" },
      Gmaj7:  { frets: [5, 5, 4, 0, 0, 0], note: "Gmaj7", group: "G" },
      "G/B":  { frets: [-1, 2, 0, 0, 0, 0], note: "G/B (passing bass)", group: "G" },
      Gm:     { frets: [5, 5, 0, 3, 0, 0], note: "Gm", group: "G" },

      // A family
      A:      { frets: [-1, 0, 2, 2, 0, 0], note: "A7sus4 / A", group: "A" },
      A7:     { frets: [-1, 0, 2, 0, 0, 0], note: "A7sus4 (open)", group: "A" },
      A7sus4: { frets: [-1, 0, 2, 0, 0, 0], note: "A7sus4", group: "A" },
      "A/C#": { frets: [-1, 4, 2, 2, 0, 0], note: "A/C# (bass run)", group: "A" },
      Am:     { frets: [-1, 0, 2, 2, 3, 0], note: "Am7", group: "A" },
      Am7:    { frets: [7, 7, 0, 5, 0, 0], note: "Am7 (high drone)", group: "A" },

      // Em / Bm / C / F#m / Bb
      Em:     { frets: [2, 2, 2, 0, 0, 0], note: "Em7 (open)", group: "Other" },
      Em7:    { frets: [2, 2, 0, 0, 0, 0], note: "Em11 (drone)", group: "Other" },
      E:      { frets: [2, 2, 2, 1, 2, 2], note: "E major", group: "Other" },
      Bm:     { frets: [-1, 2, 4, 4, 2, 0], note: "Bm7", group: "Other" },
      Bm11:   { frets: [9, 9, 0, 7, 0, 0], note: "Bm11 (open drone)", group: "Other" },
      C:      { frets: [-1, 3, 2, 0, 3, 0], note: "Cadd9", group: "Other" },
      Cadd9:  { frets: [-1, 3, 2, 0, 0, 0], note: "Cadd9 (open)", group: "Other" },
      F:      { frets: [3, 3, 3, 2, 0, 0], note: "Fmaj7 / F", group: "Other" },
      "F#m":  { frets: [4, 4, 4, 2, 0, 0], note: "F#m11", group: "Other" },
      Bb:     { frets: [-1, 1, 3, 3, 1, 0], note: "Bb", group: "Other" }
    }
  },
  gdad: {
    id: "gdad",
    label: "Bouzouki (GDAD)",
    strings: ["G", "D", "A", "D"],
    chords: {
      D:     { frets: [2, 0, 0, 0], note: "D (or 0-0-0-0 open 5th)" },
      Dm:    { frets: [2, 0, 3, 0], note: "Dm" },
      G:     { frets: [0, 0, 2, 0], note: "G5 / G" },
      Gm:    { frets: [0, 0, 1, 0], note: "Gm" },
      A:     { frets: [2, 2, 0, 2], note: "A" },
      A7:    { frets: [2, 2, 0, 0], note: "A7sus4" },
      Am:    { frets: [2, 2, 3, 2], note: "Am" },
      Bm:    { frets: [4, 0, 2, 0], note: "Bm7" },
      Bb:    { frets: [3, 3, 1, 3], note: "Bb" },
      C:     { frets: [5, 2, 3, 2], note: "C" },
      E:     { frets: [1, 2, 2, 2], note: "E major" },
      Em:    { frets: [0, 2, 2, 2], note: "Em" },
      F:     { frets: [2, 3, 3, 3], note: "F" },
      "F#m": { frets: [2, 4, 4, 4], note: "F#m" }
    }
  },
  standard: {
    id: "standard",
    label: "Guitar (Standard)",
    strings: ["E", "A", "D", "G", "B", "E"],
    chords: {
      D:     { frets: [-1, -1, 0, 2, 3, 2], note: "D major" },
      Dm:    { frets: [-1, -1, 0, 2, 3, 1], note: "D minor" },
      G:     { frets: [3, 2, 0, 0, 0, 3], note: "G major" },
      Gm:    { frets: [3, 5, 5, 3, 3, 3], note: "G minor" },
      A:     { frets: [-1, 0, 2, 2, 2, 0], note: "A major" },
      A7:    { frets: [-1, 0, 2, 0, 2, 0], note: "A7" },
      Am:    { frets: [-1, 0, 2, 2, 1, 0], note: "A minor" },
      Bm:    { frets: [-1, 2, 4, 4, 3, 2], note: "B minor" },
      Bb:    { frets: [-1, 1, 3, 3, 3, 1], note: "Bb major" },
      C:     { frets: [-1, 3, 2, 0, 1, 0], note: "C major" },
      E:     { frets: [0, 2, 2, 1, 0, 0], note: "E major" },
      Em:    { frets: [0, 2, 2, 0, 0, 0], note: "E minor" },
      F:     { frets: [1, 3, 3, 2, 1, 1], note: "F major" },
      "F#m": { frets: [2, 4, 4, 2, 2, 2], note: "F# minor" }
    }
  }
};

const CHROMATIC_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_TO_SHARP = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#" };

function transposeNote(note, semitones) {
  const norm = FLAT_TO_SHARP[note] || note;
  const idx = CHROMATIC_SHARP.indexOf(norm);
  if (idx === -1) return note;
  const next = (idx + semitones + 120) % 12;
  return CHROMATIC_SHARP[next];
}

/**
 * Transposes a chord symbol (including slash bass like D/F#) by semitones.
 * For Capo N, pass -N to get the played chord shape.
 */
export function transposeChordName(chordName, semitones) {
  if (!semitones || chordName === "%") return chordName;
  return chordName.replace(/([A-G][#b]?)/g, (match) => transposeNote(match, semitones));
}

export function renderChordSvg(chordName, tuningKey, displayLabel = null) {
  const tuning = TUNINGS[tuningKey] || TUNINGS.dadgad;
  const chord = tuning.chords[chordName];
  const numStrings = tuning.strings.length;
  const label = displayLabel || chordName;

  if (!chord) {
    return `<div class="chord-card missing">
      <div class="chord-name">${label}</div>
      <div class="chord-note">No diagram in ${tuning.label}</div>
    </div>`;
  }

  const frets = chord.frets;
  const positiveFrets = frets.filter(f => f > 0);
  const maxFret = positiveFrets.length ? Math.max(...positiveFrets) : 0;
  const minFret = positiveFrets.length ? Math.min(...positiveFrets) : 0;
  const startFret = maxFret > 4 ? minFret : 1;
  const numFrets = 4;

  const width = numStrings === 4 ? 104 : 136;
  const height = 132;
  const padX = 18;
  const padTop = 26;
  const gridW = width - padX * 2;
  const gridH = 82;
  const stringGap = gridW / (numStrings - 1);
  const fretGap = gridH / numFrets;

  let svg = `<svg viewBox="0 0 ${width} ${height}" class="chord-svg" aria-label="${label}">`;

  if (startFret === 1) {
    svg += `<line x1="${padX}" y1="${padTop}" x2="${padX + gridW}" y2="${padTop}" stroke="var(--text)" stroke-width="4" stroke-linecap="round"/>`;
  } else {
    svg += `<text x="${padX - 14}" y="${padTop + fretGap * 0.7}" font-size="10" fill="var(--muted)" font-weight="600">${startFret}fr</text>`;
  }

  for (let f = 0; f <= numFrets; f++) {
    const y = padTop + f * fretGap;
    svg += `<line x1="${padX}" y1="${y}" x2="${padX + gridW}" y2="${y}" stroke="var(--border)" stroke-width="1.2"/>`;
  }

  for (let s = 0; s < numStrings; s++) {
    const x = padX + s * stringGap;
    svg += `<line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + gridH}" stroke="var(--muted)" stroke-width="1.3"/>`;
    svg += `<text x="${x}" y="${padTop + gridH + 16}" text-anchor="middle" font-size="9.5" fill="var(--muted)" font-weight="600">${tuning.strings[s]}</text>`;

    const fret = frets[s];
    if (fret === -1) {
      svg += `<text x="${x}" y="${padTop - 8}" text-anchor="middle" font-size="11" fill="#b91c1c" font-weight="700">×</text>`;
    } else if (fret === 0) {
      svg += `<circle cx="${x}" cy="${padTop - 11}" r="3.5" fill="none" stroke="var(--moss)" stroke-width="1.8"/>`;
    } else {
      const relFret = fret - startFret + 1;
      const cy = padTop + (relFret - 0.5) * fretGap;
      svg += `<circle cx="${x}" cy="${cy}" r="5.5" fill="var(--accent)"/>`;
    }
  }

  svg += `</svg>`;

  return `<div class="chord-card" title="${chord.note || ""}">
    <div class="chord-name">${label}</div>
    ${svg}
    <div class="chord-note">${chord.note || ""}</div>
  </div>`;
}
