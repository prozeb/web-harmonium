import { useState, useEffect, useRef } from 'react';
import './App.css';

// Key mappings from the original HTML
const keyboardMap: { [key: string]: number } = {
  "s": 53, "S": 53,
  "a": 54, "A": 54,
  "`": 55,
  "1": 56,
  "q": 57, "Q": 57,
  "2": 58,
  "w": 59, "W": 59,
  "e": 60, "E": 60,
  "4": 61,
  "r": 62, "R": 62,
  "5": 63,
  "t": 64, "T": 64,
  "y": 65, "Y": 65,
  "7": 66,
  "u": 67, "U": 67,
  "8": 68,
  "i": 69, "I": 69,
  "9": 70,
  "o": 71, "O": 71,
  "p": 72, "P": 72,
  "-": 73,
  "[": 74,
  "=": 75,
  "]": 76,
  "\\": 77,
  "'": 78,
  ";": 79
};

// English notations (Swarams)
const swaramMapEnglish: { [key: string]: string } = {
  "s": "Ṃ", "S": "Ṃ", "a": "Ṃ", "A": "Ṃ",
  "`": "P̣",
  "1": "Ḍ", "q": "Ḍ", "Q": "Ḍ",
  "2": "Ṇ", "w": "Ṇ", "W": "Ṇ",
  "e": "S", "E": "S",
  "4": "R", "r": "R", "R": "R",
  "5": "G", "t": "G", "T": "G",
  "y": "M", "Y": "M", "7": "M",
  "u": "P", "U": "P",
  "8": "D", "i": "D", "I": "D",
  "9": "N", "o": "N", "O": "N",
  "p": "Ṡ", "P": "Ṡ",
  "-": "Ṙ", "[": "Ṙ",
  "=": "Ġ", "]": "Ġ",
  "\\": "Ṁ", "'": "Ṁ",
  ";": "Ṗ",
  ",": ","
};

// Hindi notations (Devanagari Swarams)
const swaramMapHindi: { [key: string]: string } = {
  "s": "म़", "S": "म़", "a": "म़", "A": "म़",
  "`": "प़",
  "1": "ध़", "q": "ध़", "Q": "ध़",
  "2": "नि़", "w": "नि़", "W": "नि़",
  "e": "सा", "E": "सा",
  "4": "रे", "r": "रे", "R": "रे",
  "5": "ग", "t": "ग", "T": "ग",
  "y": "म", "Y": "म", "7": "म",
  "u": "प", "U": "प",
  "8": "ध", "i": "ध", "I": "ध",
  "9": "नि", "o": "नि", "O": "नि",
  "p": "सां", "P": "सां",
  "-": "रें", "[": "रें",
  "=": "गं", "]": "गं",
  "\\": "मं", "'": "मं",
  ";": "पं",
  ",": ","
};

const baseKeyNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const octaveMap = [-36, -24, -12, 0, 12, 24, 36];

interface HarmoniumKey {
  key: string;
  type: 'white' | 'black';
  points: string;
  label: string;
  noteName?: string;
  noteVal: number;
}

const keysData: HarmoniumKey[] = [
  { key: "`", type: 'white', points: '0,0 14,0 14,50 21,50 21,100 0,100 0,0', label: '`', noteVal: 55 },
  { key: "1", type: 'black', points: '14,0 28,0 28,50 14,50 14,0', label: '1', noteVal: 56 },
  { key: "q", type: 'white', points: '21,50 28,50 28,0 35,0 35,50 42,50 42,100 21,100 21,50', label: 'q', noteVal: 57 },
  { key: "2", type: 'black', points: '35,0 49,0 49,50 35,50 35,0', label: '2', noteVal: 58 },
  { key: "w", type: 'white', points: '42,50 49,50 49,0 63,0 63,100 42,100 42,50', label: 'w', noteVal: 59 },
  { key: "e", type: 'white', points: '63,0 77,0 77,50 84,50 84,100 63,100 63,0', label: 'e', noteName: 'C', noteVal: 60 },
  { key: "4", type: 'black', points: '77,0 91,0 91,50 77,50 77,0', label: '4', noteVal: 61 },
  { key: "r", type: 'white', points: '84,50 91,50 91,0 98,0 98,50 105,50 105,100 84,100 84,50', label: 'r', noteName: 'D', noteVal: 62 },
  { key: "5", type: 'black', points: '98,0 112,0 112,50 98,50 98,0', label: '5', noteVal: 63 },
  { key: "t", type: 'white', points: '105,50 112,50 112,0 126,0 126,100 105,100 105,50', label: 't', noteName: 'E', noteVal: 64 },
  { key: "y", type: 'white', points: '126,0 140,0 140,50 147,50 147,100 126,100 126,0', label: 'y', noteName: 'F', noteVal: 65 },
  { key: "7", type: 'black', points: '140,0 154,0 154,50 140,50 140,0', label: '7', noteVal: 66 },
  { key: "u", type: 'white', points: '147,50 154,50 154,0 161,0 161,50 168,50 168,100 147,100 147,50', label: 'u', noteName: 'G', noteVal: 67 },
  { key: "8", type: 'black', points: '161,0 175,0 175,50 161,50 161,0', label: '8', noteVal: 68 },
  { key: "i", type: 'white', points: '168,50 175,50 175,0 182,0 182,50 189,50 189,100 168,100 168,50', label: 'i', noteName: 'A', noteVal: 69 },
  { key: "9", type: 'black', points: '182,0 196,0 196,50 182,50 182,0', label: '9', noteVal: 70 },
  { key: "o", type: 'white', points: '189,50 196,50 196,0 210,0 210,100 189,100 189,50', label: 'o', noteName: 'B', noteVal: 71 },
  { key: "p", type: 'white', points: '210,0 224,0 224,50 231,50 231,100 210,100 210,0', label: 'p', noteVal: 72 },
  { key: "-", type: 'black', points: '224,0 238,0 238,50 224,50 224,0', label: '-', noteVal: 73 },
  { key: "[", type: 'white', points: '231,50 238,50 238,0 245,0 245,50 252,50 252,100 231,100 231,50', label: '[', noteVal: 74 },
  { key: "=", type: 'black', points: '245,0 259,0 259,50 245,50 245,0', label: '=', noteVal: 75 },
  { key: "]", type: 'white', points: '252,50 259,50 259,0 273,0 273,100 252,100 252,50', label: ']', noteVal: 76 },
  { key: "\\", type: 'white', points: '273,0 294,0 294,100 273,100 273,0', label: '\\', noteVal: 77 },
];

const whiteLabels = [
  { x: 7, y: 65, char: '`' },
  { x: 28, y: 65, char: 'q' },
  { x: 49, y: 65, char: 'w' },
  { x: 70, y: 65, char: 'e' },
  { x: 91, y: 65, char: 'r' },
  { x: 112, y: 65, char: 't' },
  { x: 133, y: 65, char: 'y' },
  { x: 154, y: 65, char: 'u' },
  { x: 175, y: 65, char: 'i' },
  { x: 196, y: 65, char: 'o' },
  { x: 217, y: 65, char: 'p' },
  { x: 238, y: 65, char: '[' },
  { x: 259, y: 65, char: ']' },
  { x: 280, y: 65, char: '\\' },
];

const blackLabels = [
  { x: 16, y: 30, char: '1' },
  { x: 37, y: 30, char: '2' },
  { x: 79, y: 30, char: '4' },
  { x: 100, y: 30, char: '5' },
  { x: 142, y: 30, char: '7' },
  { x: 163, y: 30, char: '8' },
  { x: 184, y: 30, char: '9' },
  { x: 226, y: 30, char: '-' },
  { x: 247, y: 30, char: '=' },
];

const noteLabels = [
  { x: 70, y: 90, name: 'C' },
  { x: 91, y: 90, name: 'D' },
  { x: 112, y: 90, name: 'E' },
  { x: 133, y: 90, name: 'F' },
  { x: 154, y: 90, name: 'G' },
  { x: 175, y: 90, name: 'A' },
  { x: 196, y: 90, name: 'B' },
];

// --- "Piano Style" key mapping (mapping 2) ---
// Three rows of the QWERTY keyboard each act as a full octave of natural notes,
// shift adds the sharp a half-step up, and holding Up/Down Arrow shifts the
// whole row by an extra octave while the note key is pressed.
type KeyMappingMode = 'classic' | 'piano' | 'letters';

const NOTE_SEMITONES: { [note: string]: number } = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARPABLE_NOTES: { [note: string]: boolean } = { C: true, D: true, E: false, F: true, G: true, A: true, B: false };
const PIANO_NOTE_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

interface PianoRowConfig {
  rowKeys: string[];
  baseNoteVal: number;
  label: string;
}

const pianoRows: PianoRowConfig[] = [
  { rowKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u'], baseNoteVal: 48, label: 'Lower Octave' },
  { rowKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j'], baseNoteVal: 60, label: 'Middle Octave' },
  { rowKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'], baseNoteVal: 72, label: 'Higher Octave' },
];

interface PianoKeyEntry {
  base: number;
  semitone: number;
  sharpable: boolean;
  noteName: string;
  rowLabel: string;
}

const pianoKeyLookup: { [key: string]: PianoKeyEntry } = {};
pianoRows.forEach((row) => {
  row.rowKeys.forEach((k, idx) => {
    const noteName = PIANO_NOTE_NAMES[idx];
    pianoKeyLookup[k] = {
      base: row.baseNoteVal,
      semitone: NOTE_SEMITONES[noteName],
      sharpable: SHARPABLE_NOTES[noteName],
      noteName,
      rowLabel: row.label,
    };
  });
});

const computePianoNoteVal = (lowerKey: string, shiftHeld: boolean, octaveShift: number) => {
  const entry = pianoKeyLookup[lowerKey];
  if (!entry) return undefined;
  const semitone = entry.semitone + (shiftHeld && entry.sharpable ? 1 : 0);
  return entry.base + semitone + octaveShift * 12;
};

// --- Visual 3-octave piano keyboard for the Piano-Style mapping ---
// Every visible white/black key is labeled with both its note name and the
// physical keyboard key that plays it, and lights up live via `activeKeys`.
const PIANO_WHITE_KEY_WIDTH = 40;
const PIANO_WHITE_KEY_HEIGHT = 130;
const PIANO_BLACK_KEY_WIDTH = 24;
const PIANO_BLACK_KEY_HEIGHT = 80;
const PIANO_TOTAL_WHITE_KEYS = pianoRows.length * 7;
const PIANO_VIEWBOX_WIDTH = PIANO_TOTAL_WHITE_KEYS * PIANO_WHITE_KEY_WIDTH;

interface Piano3KeyVisual {
  noteVal: number;
  type: 'white' | 'black';
  x: number;
  noteName: string;
  triggerLabel: string;
}

const piano3OctaveKeys: Piano3KeyVisual[] = (() => {
  const keys: Piano3KeyVisual[] = [];
  pianoRows.forEach((row, rowIdx) => {
    row.rowKeys.forEach((k, noteIdx) => {
      const noteName = PIANO_NOTE_NAMES[noteIdx];
      const whiteIdx = rowIdx * 7 + noteIdx;
      const whiteNoteVal = row.baseNoteVal + NOTE_SEMITONES[noteName];
      keys.push({
        noteVal: whiteNoteVal,
        type: 'white',
        x: whiteIdx * PIANO_WHITE_KEY_WIDTH,
        noteName,
        triggerLabel: k.toUpperCase(),
      });
      if (SHARPABLE_NOTES[noteName]) {
        keys.push({
          noteVal: whiteNoteVal + 1,
          type: 'black',
          x: (whiteIdx + 1) * PIANO_WHITE_KEY_WIDTH - PIANO_BLACK_KEY_WIDTH / 2,
          noteName: `${noteName}#`,
          triggerLabel: `⇧${k.toUpperCase()}`,
        });
      }
    });
  });
  return keys;
})();

// --- "Note Keys" mapping (mapping 3) ---
// The literal note-letter keys (C D E F G A B) play their own note name in the
// middle octave. Shift adds the sharp. Holding "[" drops a whole octave down,
// holding "]" raises a whole octave up, while the note key is pressed.
const NOTE_LETTER_BASE_NOTE_VAL = 60;

interface NoteLetterEntry {
  noteName: string;
  semitone: number;
  sharpable: boolean;
}

const noteLetterLookup: { [key: string]: NoteLetterEntry } = {};
PIANO_NOTE_NAMES.forEach((noteName) => {
  noteLetterLookup[noteName.toLowerCase()] = {
    noteName,
    semitone: NOTE_SEMITONES[noteName],
    sharpable: SHARPABLE_NOTES[noteName],
  };
});

const computeNoteLetterNoteVal = (lowerKey: string, shiftHeld: boolean, octaveShift: number) => {
  const entry = noteLetterLookup[lowerKey];
  if (!entry) return undefined;
  const semitone = entry.semitone + (shiftHeld && entry.sharpable ? 1 : 0);
  return NOTE_LETTER_BASE_NOTE_VAL + semitone + octaveShift * 12;
};

// Visual single-octave keyboard for the Note Keys mapping — reuses the same
// key dimensions as the 3-octave piano keyboard above.
interface NoteLetterKeyVisual {
  noteVal: number;
  type: 'white' | 'black';
  x: number;
  noteName: string;
  triggerLabel: string;
}

const noteLetterOctaveKeys: NoteLetterKeyVisual[] = (() => {
  const keys: NoteLetterKeyVisual[] = [];
  PIANO_NOTE_NAMES.forEach((noteName, idx) => {
    const whiteNoteVal = NOTE_LETTER_BASE_NOTE_VAL + NOTE_SEMITONES[noteName];
    keys.push({
      noteVal: whiteNoteVal,
      type: 'white',
      x: idx * PIANO_WHITE_KEY_WIDTH,
      noteName,
      triggerLabel: noteName,
    });
    if (SHARPABLE_NOTES[noteName]) {
      keys.push({
        noteVal: whiteNoteVal + 1,
        type: 'black',
        x: (idx + 1) * PIANO_WHITE_KEY_WIDTH - PIANO_BLACK_KEY_WIDTH / 2,
        noteName: `${noteName}#`,
        triggerLabel: `⇧${noteName}`,
      });
    }
  });
  return keys;
})();

interface ActiveVoice {
  midiNote: number;
  source: AudioBufferSourceNode;
  gainNode: GainNode;
}

export function App() {
  // --- Harmonium Settings & Local Storage State ---
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [volume, setVolume] = useState<number>(() => {
    const saved = localStorage.getItem("webharmonium.volume");
    return saved ? parseInt(saved, 10) : 30;
  });

  const [reverbLevel, setReverbLevel] = useState<number>(() => {
    const saved = localStorage.getItem("webharmonium.reverbLevel");
    return saved ? parseInt(saved, 10) : 30;
  });

  const [currentOctave, setCurrentOctave] = useState<number>(() => {
    const saved = localStorage.getItem("webharmonium.octave");
    return saved ? parseInt(saved, 10) : 3;
  });

  const [stackCount, setStackCount] = useState<number>(() => {
    const saved = localStorage.getItem("webharmonium.stack");
    return saved ? parseInt(saved, 10) : 0;
  });

  const [transpose, setTranspose] = useState<number>(() => {
    const saved = localStorage.getItem("webharmonium.transpose");
    return saved ? parseInt(saved, 10) : 0;
  });

  const [notationMode, setNotationMode] = useState<'english' | 'hindi'>('english');
  const [notationSeq, setNotationSeq] = useState<string[]>([]);
  const [activeKeys, setActiveKeys] = useState<Set<number>>(new Set());

  const [keyMappingMode, setKeyMappingMode] = useState<KeyMappingMode>(() => {
    const saved = localStorage.getItem("webharmonium.keyMappingMode");
    return saved === 'piano' || saved === 'letters' ? saved : 'classic';
  });
  const [showKeyChart, setShowKeyChart] = useState(false);

  // --- WebMIDI State ---
  const [midiSupported, setMidiSupported] = useState(false);
  const [midiDevices, setMidiDevices] = useState<any[]>([]);
  const [selectedMidiDevice, setSelectedMidiDevice] = useState<string>("all");

  // --- Refs for Audio Context and Graph ---
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  const reverbGainRef = useRef<GainNode | null>(null);
  const reverbNodeRef = useRef<ConvolverNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  // Dictionary of currently active voices triggered by base note value
  const activeVoicesRef = useRef<{ [baseNote: number]: ActiveVoice[] }>({});

  // Piano-style (mapping 2) and Note Keys (mapping 3) helper state: Up/Down
  // Arrow held for a whole octave up/down, and the noteVal each physical key
  // actually triggered (so key-up releases the right note even if Shift/Arrow
  // state changed while the key was held).
  const arrowUpHeldRef = useRef(false);
  const arrowDownHeldRef = useRef(false);
  const pianoActiveKeysRef = useRef<{ [key: string]: number }>({});
  const noteLetterActiveKeysRef = useRef<{ [key: string]: number }>({});

  // Sync state parameters to refs for use in event handler callbacks without rebinding
  const paramsRef = useRef({
    currentOctave,
    stackCount,
    transpose,
    volume,
    reverbLevel
  });

  useEffect(() => {
    paramsRef.current = {
      currentOctave,
      stackCount,
      transpose,
      volume,
      reverbLevel
    };
  }, [currentOctave, stackCount, transpose, volume, reverbLevel]);

  // Handle Main Volume gain change
  useEffect(() => {
    if (mainGainRef.current && audioCtxRef.current) {
      mainGainRef.current.gain.setValueAtTime(volume / 100, audioCtxRef.current.currentTime);
      localStorage.setItem("webharmonium.volume", volume.toString());
    }
  }, [volume]);

  // Handle Reverb send gain node change
  useEffect(() => {
    if (reverbGainRef.current && audioCtxRef.current) {
      reverbGainRef.current.gain.setValueAtTime(reverbLevel / 100, audioCtxRef.current.currentTime);
      localStorage.setItem("webharmonium.reverbLevel", reverbLevel.toString());
    }
  }, [reverbLevel]);

  // Save Settings to Local Storage on Change
  useEffect(() => {
    localStorage.setItem("webharmonium.octave", currentOctave.toString());
  }, [currentOctave]);

  useEffect(() => {
    localStorage.setItem("webharmonium.stack", stackCount.toString());
  }, [stackCount]);

  useEffect(() => {
    localStorage.setItem("webharmonium.transpose", transpose.toString());
  }, [transpose]);

  useEffect(() => {
    localStorage.setItem("webharmonium.keyMappingMode", keyMappingMode);
    // Release any notes/keys held over from the previous mapping mode
    pianoActiveKeysRef.current = {};
    arrowUpHeldRef.current = false;
    arrowDownHeldRef.current = false;
    noteLetterActiveKeysRef.current = {};
    Object.keys(activeVoicesRef.current).forEach((noteVal) => noteOff(parseInt(noteVal, 10)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyMappingMode]);

  // --- Audio Loading and Initialization ---
  const loadModule = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error("Web Audio API is not supported in this browser.");
      }

      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      // Create main output node
      const mainGain = ctx.createGain();
      mainGain.gain.value = volume / 100;
      mainGain.connect(ctx.destination);
      mainGainRef.current = mainGain;

      // Create Reverb Send Gain Node and Convolver Node
      const reverbGain = ctx.createGain();
      reverbGain.gain.value = reverbLevel / 100;
      reverbGainRef.current = reverbGain;

      const reverb = ctx.createConvolver();
      reverbNodeRef.current = reverb;
      reverb.connect(ctx.destination);

      // Connect mainGain output to Reverb Gain Node, which sends to the Convolver
      mainGain.connect(reverbGain);
      reverbGain.connect(reverb);

      try {
        const revRes = await fetch('/reverb.wav');
        if (!revRes.ok) throw new Error("Failed to download reverb.wav");
        const revBuf = await revRes.arrayBuffer();
        const decodedRev = await ctx.decodeAudioData(revBuf);
        reverb.buffer = decodedRev;
      } catch (err) {
        console.warn("Reverb failed to load, falling back to dry audio.", err);
      }

      // Load Harmonium sample
      const sampleRes = await fetch('/harmonium-kannan-orig.wav');
      if (!sampleRes.ok) throw new Error("Failed to download harmonium sample.");
      const sampleBuf = await sampleRes.arrayBuffer();
      const decodedSample = await ctx.decodeAudioData(sampleBuf);
      audioBufferRef.current = decodedSample;

      setAudioLoaded(true);
      requestMIDIAccess();
    } catch (err: any) {
      setLoadError(err?.message || "Failed to initialize audio components.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- Audio Note Triggers ---
  const noteOn = (noteVal: number) => {
    const ctx = audioCtxRef.current;
    const audioBuf = audioBufferRef.current;
    const mainGain = mainGainRef.current;
    if (!ctx || !audioBuf || !mainGain) return;

    // Retrieve active configuration from parameter ref
    const { currentOctave: oct, stackCount: stack, transpose: trans } = paramsRef.current;

    // Check if baseNote is already playing to avoid duplicating it
    if (activeVoicesRef.current[noteVal]) {
      return;
    }

    const voicesToPlay: ActiveVoice[] = [];

    // Calculate main MIDI note and stacked octave reeds notes
    const mainMidiNote = noteVal + octaveMap[oct];
    const midiNotes = [mainMidiNote];

    for (let c = 1; c <= stack; c++) {
      if (oct + c <= 6) {
        midiNotes.push(noteVal + octaveMap[oct + c]);
      }
    }

    // Play all calculated MIDI note pitches
    midiNotes.forEach((midiNote) => {
      const sourceNode = ctx.createBufferSource();
      const noteGain = ctx.createGain();

      sourceNode.buffer = audioBuf;
      sourceNode.loop = true;
      sourceNode.loopStart = 0.5; // loop start point matching original file

      // Detune value calculation:
      // Middle C is note 60. Root sample key is note 62.
      // Pitch deviation (semitones) = midiNote - 62 + transpose.
      // detune in cents = semitones * 100.
      const semitoneShift = midiNote - 62 + trans;
      sourceNode.detune.value = semitoneShift * 100;

      // Connect source to note-specific gain node, then to main output
      sourceNode.connect(noteGain);
      noteGain.connect(mainGain);

      // Volume Envelope: Small fade-in (15ms attack) to prevent clicking noises
      const now = ctx.currentTime;
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(1.0, now + 0.015);

      sourceNode.start(now);

      voicesToPlay.push({
        midiNote,
        source: sourceNode,
        gainNode: noteGain
      });
    });

    activeVoicesRef.current[noteVal] = voicesToPlay;

    // Highlight key in UI state
    setActiveKeys((prev) => {
      const next = new Set(prev);
      next.add(noteVal);
      return next;
    });
  };

  const noteOff = (noteVal: number) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const voices = activeVoicesRef.current[noteVal];
    if (voices) {
      const now = ctx.currentTime;
      voices.forEach((voice) => {
        // Volume Envelope: 100ms fade-out release to sound smooth and elegant
        try {
          voice.gainNode.gain.setValueAtTime(voice.gainNode.gain.value, now);
          voice.gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          voice.source.stop(now + 0.1);
        } catch {
          // Catch any node state errors
        }
      });
      delete activeVoicesRef.current[noteVal];
    }

    setActiveKeys((prev) => {
      const next = new Set(prev);
      next.delete(noteVal);
      return next;
    });
  };

  // Search keyboardMap to find first key matching relative noteVal (to record MIDI inputs)
  const findKeyForNoteVal = (noteVal: number) => {
    return Object.keys(keyboardMap).find(k => keyboardMap[k] === noteVal);
  };

  // --- Computer Keyboard Events ---
  useEffect(() => {
    if (!audioLoaded) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        arrowUpHeldRef.current = true;
        if (keyMappingMode === 'piano' || keyMappingMode === 'letters') e.preventDefault();
        return;
      }
      if (e.key === 'ArrowDown') {
        arrowDownHeldRef.current = true;
        if (keyMappingMode === 'piano' || keyMappingMode === 'letters') e.preventDefault();
        return;
      }

      // Avoid triggering when user repeats key press or types inside text inputs
      if (e.repeat) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

      if (keyMappingMode === 'classic') {
        const noteVal = keyboardMap[e.key];
        if (noteVal !== undefined) {
          noteOn(noteVal);
        }
        return;
      }

      if (keyMappingMode === 'letters') {
        const lowerKey = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (noteLetterActiveKeysRef.current[lowerKey] !== undefined) return; // already sounding
        const octaveShift = (arrowUpHeldRef.current ? 1 : 0) - (arrowDownHeldRef.current ? 1 : 0);
        const noteVal = computeNoteLetterNoteVal(lowerKey, e.shiftKey, octaveShift);
        if (noteVal !== undefined) {
          noteLetterActiveKeysRef.current[lowerKey] = noteVal;
          noteOn(noteVal);
        }
        return;
      }

      // Piano-style mapping: rows are keyed by physical letter regardless of Shift
      const lowerKey = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (pianoActiveKeysRef.current[lowerKey] !== undefined) return; // already sounding
      const octaveShift = (arrowUpHeldRef.current ? 1 : 0) - (arrowDownHeldRef.current ? 1 : 0);
      const noteVal = computePianoNoteVal(lowerKey, e.shiftKey, octaveShift);
      if (noteVal !== undefined) {
        pianoActiveKeysRef.current[lowerKey] = noteVal;
        noteOn(noteVal);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        arrowUpHeldRef.current = false;
        return;
      }
      if (e.key === 'ArrowDown') {
        arrowDownHeldRef.current = false;
        return;
      }

      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

      const key = e.key;
      let noteVal: number | undefined;
      let notationKeyChar: string | undefined;

      if (keyMappingMode === 'classic') {
        noteVal = keyboardMap[key];
        notationKeyChar = key;
      } else if (keyMappingMode === 'letters') {
        const lowerKey = key.length === 1 ? key.toLowerCase() : key;
        noteVal = noteLetterActiveKeysRef.current[lowerKey];
        if (noteVal !== undefined) {
          delete noteLetterActiveKeysRef.current[lowerKey];
          // Translate to the equivalent classic key so swaram notation still works
          notationKeyChar = findKeyForNoteVal(noteVal);
        }
      } else {
        const lowerKey = key.length === 1 ? key.toLowerCase() : key;
        noteVal = pianoActiveKeysRef.current[lowerKey];
        if (noteVal !== undefined) {
          delete pianoActiveKeysRef.current[lowerKey];
          // Translate to the equivalent classic key so swaram notation still works
          notationKeyChar = findKeyForNoteVal(noteVal);
        }
      }

      if (noteVal !== undefined) {
        noteOff(noteVal);
      }

      // Handle typed notations / swarams
      if (key === "Backspace") {
        setNotationSeq((prev) => prev.slice(0, -1));
      } else if (key === "Delete") {
        setNotationSeq([]);
      } else if (key === "Enter") {
        setNotationSeq([]);
      } else if (key === "Tab") {
        e.preventDefault(); // Stop focus navigation
        setNotationSeq((prev) => [...prev, ","]);
      } else if (notationKeyChar !== undefined && swaramMapEnglish[notationKeyChar] !== undefined) {
        setNotationSeq((prev) => [...prev, notationKeyChar as string]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [audioLoaded, keyMappingMode]);

  // --- WebMIDI Integration ---
  const requestMIDIAccess = () => {
    if (navigator.requestMIDIAccess) {
      navigator.requestMIDIAccess().then(
        (access) => {
          setMidiSupported(true);
          updateMidiDevices(access);
          access.onstatechange = () => {
            updateMidiDevices(access);
          };
        },
        (err) => {
          console.warn("Failed to request WebMIDI:", err);
          setMidiSupported(false);
        }
      );
    } else {
      setMidiSupported(false);
    }
  };

  const updateMidiDevices = (access: any) => {
    const list: any[] = [];
    for (const input of access.inputs.values()) {
      list.push({
        id: input.id,
        name: input.name,
        manufacturer: input.manufacturer,
        inputObj: input
      });
    }
    setMidiDevices(list);
  };

  useEffect(() => {
    if (!audioLoaded || midiDevices.length === 0) return;

    midiDevices.forEach((device) => {
      const input = device.inputObj;
      if (input) {
        input.onmidimessage = (msg: any) => {
          if (selectedMidiDevice === 'all' || selectedMidiDevice === device.id) {
            const command = msg.data[0];
            const note = msg.data[1];
            const velocity = msg.data.length > 2 ? msg.data[2] : 0;

            if (command === 144) { // Note On
              if (velocity > 0) {
                // Find matching base note relative to current octave so keys light up correctly
                const octaveOffset = octaveMap[paramsRef.current.currentOctave];
                const relativeNoteVal = note - octaveOffset;
                noteOn(relativeNoteVal);

                // Add to notation history sequence
                const keyChar = findKeyForNoteVal(relativeNoteVal);
                if (keyChar) {
                  setNotationSeq((prev) => [...prev, keyChar]);
                }
              } else {
                const octaveOffset = octaveMap[paramsRef.current.currentOctave];
                const relativeNoteVal = note - octaveOffset;
                noteOff(relativeNoteVal);
              }
            } else if (command === 128) { // Note Off
              const octaveOffset = octaveMap[paramsRef.current.currentOctave];
              const relativeNoteVal = note - octaveOffset;
              noteOff(relativeNoteVal);
            } else if (command === 176 && note === 7) { // CC 7 volume
              const vol = Math.round((100 * velocity) / 127);
              setVolume(vol);
            }
          }
        };
      }
    });

    return () => {
      midiDevices.forEach((device) => {
        if (device.inputObj) {
          device.inputObj.onmidimessage = null;
        }
      });
    };
  }, [audioLoaded, midiDevices, selectedMidiDevice]);

  // --- Helper state setters ---
  const shiftOctave = (dir: number) => {
    setCurrentOctave((prev) => {
      const next = prev + dir;
      if (next >= 0 && next <= 6) return next;
      return prev;
    });
  };

  const changeStack = (dir: number) => {
    setStackCount((prev) => {
      const next = prev + dir;
      if (next < 0) return 0;
      if (currentOctave + next > 6) return 6 - currentOctave;
      return next;
    });
  };

  const shiftSemitone = (dir: number) => {
    setTranspose((prev) => {
      const next = prev + dir;
      if (next >= -11 && next <= 11) return next;
      return prev;
    });
  };

  // Get name of the transposed root note
  const getRootNoteName = () => {
    return baseKeyNames[transpose >= 0 ? transpose % 12 : transpose + 12];
  };

  // --- Mouse / Touch Triggers for visual keys ---
  const handleKeyStart = (keyChar: string, noteVal: number) => {
    noteOn(noteVal);
    setNotationSeq((prev) => [...prev, keyChar]);
  };

  const handleKeyEnd = (noteVal: number) => {
    noteOff(noteVal);
  };

  // Clicking a key on the Piano-Style or Note Keys visual keyboards: some
  // notes fall outside the classic layout's range, so only record notation
  // when a matching classic key char actually exists.
  const handleVisualKeyStart = (noteVal: number) => {
    noteOn(noteVal);
    const keyChar = findKeyForNoteVal(noteVal);
    if (keyChar) {
      setNotationSeq((prev) => [...prev, keyChar]);
    }
  };

  // --- Translation Render logic ---
  const getNotationText = () => {
    const map = notationMode === 'english' ? swaramMapEnglish : swaramMapHindi;
    return notationSeq.map((k) => map[k] || "").join("");
  };

  return (
    <div className="harmonium-app">
      {!audioLoaded ? (
        <div className="preloader-container">
          <div className="preloader-card">
            <div className="preloader-brand">
              <svg className="harmonium-logo" viewBox="0 0 64 64" width="64" height="64">
                <path d="M4 12h56v40H4zm4 4v32h8V16zm12 0v16h6V16zm8 0v32h8V16zm12 0v16h6V16zm8 0v32h8V16z" fill="#D4AF37" />
              </svg>
              <h1>Web Harmonium</h1>
              <p className="subtitle">Interactive Virtual Classical Harmonium</p>
            </div>
            
            <div className="preloader-actions">
              {loading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <p>Downloading audio engine modules...</p>
                </div>
              ) : (
                <button className="btn-load" onClick={loadModule}>
                  Initialize Harmonium
                </button>
              )}

              {loadError && (
                <div className="alert-error">
                  <strong>Initialization Error:</strong> {loadError}
                </div>
              )}
            </div>

            <div className="preloader-info">
              <h3>Controls Quick-Start</h3>
              <ul>
                <li>🎹 Play using your computer keyboard: <strong>Q W E R T Y U I O P [ ]</strong></li>
                <li>⚙️ Shift octaves, stack reeds (chorus), and transpose root pitch on the controls panel</li>
                <li>🔌 Plug in a MIDI Keyboard and play directly with full volume slider automation</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="harmonium-workspace">
          <header className="workspace-header">
            <div className="brand">
              <svg className="header-logo" viewBox="0 0 64 64" width="32" height="32">
                <path d="M4 12h56v40H4zm4 4v32h8V16zm12 0v16h6V16zm8 0v32h8V16zm12 0v16h6V16zm8 0v32h8V16z" fill="#D4AF37" />
              </svg>
              <h2>Web Harmonium</h2>
            </div>
            <div className="midi-status">
              {midiSupported ? (
                <span className="badge badge-success">MIDI Connected</span>
              ) : (
                <span className="badge badge-secondary">MIDI Standby</span>
              )}
            </div>
          </header>

          <main className="harmonium-instrument">
            {/* Polish Wooden Frame wrapping the keys */}
            <div className="wooden-cabinet">
              <div className="cabinet-grille">
                <div className="grille-slot"></div>
                <div className="grille-slot"></div>
                <div className="grille-slot"></div>
                <div className="grille-slot"></div>
                <div className="grille-slot"></div>
              </div>

              {/* The Keyboard Viewport */}
              <div className={`keyboard-well mapping-${keyMappingMode}`}>
                {keyMappingMode === 'piano' && (
                  <div className="keyboard-well-ribbon">
                    Piano-Style — Shift = sharp · hold ↑ / ↓ for an extra octave
                  </div>
                )}
                {keyMappingMode === 'letters' && (
                  <div className="keyboard-well-ribbon">
                    Note Keys — Shift = sharp · hold ↑ / ↓ for an octave
                  </div>
                )}

                {keyMappingMode === 'classic' ? (
                  <svg viewBox="0 0 294 110" className="harmonium-svg-keyboard" preserveAspectRatio="xMidYMid meet">
                    {/* Polygons mapping */}
                    {keysData.map((keyObj) => {
                      const isKeyActive = activeKeys.has(keyObj.noteVal);
                      return (
                        <polygon
                          key={keyObj.key}
                          points={keyObj.points}
                          className={`key-polygon ${keyObj.type} ${isKeyActive ? 'active' : ''}`}
                          onMouseDown={() => handleKeyStart(keyObj.key, keyObj.noteVal)}
                          onMouseUp={() => handleKeyEnd(keyObj.noteVal)}
                          onMouseLeave={() => handleKeyEnd(keyObj.noteVal)}
                          onTouchStart={(e) => {
                            e.preventDefault();
                            handleKeyStart(keyObj.key, keyObj.noteVal);
                          }}
                          onTouchEnd={(e) => {
                            e.preventDefault();
                            handleKeyEnd(keyObj.noteVal);
                          }}
                        />
                      );
                    })}

                    {/* Keyboard Key Characters Labels (White Keys) */}
                    {whiteLabels.map((lbl) => (
                      <text
                        key={lbl.char}
                        x={lbl.x}
                        y={65}
                        className="key-lbl white-lbl"
                        textAnchor="middle"
                      >
                        {lbl.char}
                      </text>
                    ))}

                    {/* Keyboard Key Characters Labels (Black Keys) */}
                    {blackLabels.map((lbl) => (
                      <text
                        key={lbl.char}
                        x={lbl.x}
                        y={30}
                        className="key-lbl black-lbl"
                        textAnchor="middle"
                      >
                        {lbl.char}
                      </text>
                    ))}

                    {/* Notes Labels underneath the keys */}
                    {noteLabels.map((lbl) => (
                      <text
                        key={lbl.name}
                        x={lbl.x}
                        y={92}
                        className="note-lbl"
                        textAnchor="middle"
                      >
                        {lbl.name}
                      </text>
                    ))}
                  </svg>
                ) : keyMappingMode === 'piano' ? (
                  <svg
                    viewBox={`0 0 ${PIANO_VIEWBOX_WIDTH} 150`}
                    className="harmonium-svg-keyboard piano-3-octave-svg"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    {/* Octave group labels + dividers */}
                    {pianoRows.map((row, rowIdx) => (
                      <text
                        key={row.label}
                        x={rowIdx * 7 * PIANO_WHITE_KEY_WIDTH + (7 * PIANO_WHITE_KEY_WIDTH) / 2}
                        y={11}
                        textAnchor="middle"
                        className="piano-octave-lbl"
                      >
                        {row.label}
                      </text>
                    ))}
                    {[1, 2].map((n) => (
                      <line
                        key={n}
                        x1={n * 7 * PIANO_WHITE_KEY_WIDTH}
                        y1={16}
                        x2={n * 7 * PIANO_WHITE_KEY_WIDTH}
                        y2={16 + PIANO_WHITE_KEY_HEIGHT}
                        className="piano-octave-divider"
                      />
                    ))}

                    {/* White keys (drawn first so black keys layer on top) */}
                    {piano3OctaveKeys.filter((k) => k.type === 'white').map((k) => {
                      const isActive = activeKeys.has(k.noteVal);
                      return (
                        <g key={`w-${k.noteVal}`} transform="translate(0,16)">
                          <rect
                            x={k.x}
                            y={0}
                            width={PIANO_WHITE_KEY_WIDTH}
                            height={PIANO_WHITE_KEY_HEIGHT}
                            rx={3}
                            className={`key-polygon white ${isActive ? 'active' : ''}`}
                            onMouseDown={() => handleVisualKeyStart(k.noteVal)}
                            onMouseUp={() => handleKeyEnd(k.noteVal)}
                            onMouseLeave={() => handleKeyEnd(k.noteVal)}
                            onTouchStart={(e) => {
                              e.preventDefault();
                              handleVisualKeyStart(k.noteVal);
                            }}
                            onTouchEnd={(e) => {
                              e.preventDefault();
                              handleKeyEnd(k.noteVal);
                            }}
                          />
                          <text
                            x={k.x + PIANO_WHITE_KEY_WIDTH / 2}
                            y={PIANO_WHITE_KEY_HEIGHT - 34}
                            textAnchor="middle"
                            className="piano-key-trigger-lbl white-trigger"
                          >
                            {k.triggerLabel}
                          </text>
                          <text
                            x={k.x + PIANO_WHITE_KEY_WIDTH / 2}
                            y={PIANO_WHITE_KEY_HEIGHT - 14}
                            textAnchor="middle"
                            className="piano-key-note-lbl white-note"
                          >
                            {k.noteName}
                          </text>
                        </g>
                      );
                    })}

                    {/* Black keys layered on top */}
                    {piano3OctaveKeys.filter((k) => k.type === 'black').map((k) => {
                      const isActive = activeKeys.has(k.noteVal);
                      return (
                        <g key={`b-${k.noteVal}`} transform="translate(0,16)">
                          <rect
                            x={k.x}
                            y={0}
                            width={PIANO_BLACK_KEY_WIDTH}
                            height={PIANO_BLACK_KEY_HEIGHT}
                            rx={2}
                            className={`key-polygon black ${isActive ? 'active' : ''}`}
                            onMouseDown={() => handleVisualKeyStart(k.noteVal)}
                            onMouseUp={() => handleKeyEnd(k.noteVal)}
                            onMouseLeave={() => handleKeyEnd(k.noteVal)}
                            onTouchStart={(e) => {
                              e.preventDefault();
                              handleVisualKeyStart(k.noteVal);
                            }}
                            onTouchEnd={(e) => {
                              e.preventDefault();
                              handleKeyEnd(k.noteVal);
                            }}
                          />
                          <text
                            x={k.x + PIANO_BLACK_KEY_WIDTH / 2}
                            y={20}
                            textAnchor="middle"
                            className="piano-key-trigger-lbl black-trigger"
                          >
                            {k.triggerLabel}
                          </text>
                          <text
                            x={k.x + PIANO_BLACK_KEY_WIDTH / 2}
                            y={PIANO_BLACK_KEY_HEIGHT - 12}
                            textAnchor="middle"
                            className="piano-key-note-lbl black-note"
                          >
                            {k.noteName}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <svg
                    viewBox={`0 0 ${7 * PIANO_WHITE_KEY_WIDTH} 150`}
                    className="harmonium-svg-keyboard note-letter-svg"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    <text
                      x={(7 * PIANO_WHITE_KEY_WIDTH) / 2}
                      y={11}
                      textAnchor="middle"
                      className="piano-octave-lbl"
                    >
                      Middle Octave — hold ↓ for lower, ↑ for higher
                    </text>

                    {/* White keys (drawn first so black keys layer on top) */}
                    {noteLetterOctaveKeys.filter((k) => k.type === 'white').map((k) => {
                      const isActive = activeKeys.has(k.noteVal);
                      return (
                        <g key={`w-${k.noteVal}`} transform="translate(0,16)">
                          <rect
                            x={k.x}
                            y={0}
                            width={PIANO_WHITE_KEY_WIDTH}
                            height={PIANO_WHITE_KEY_HEIGHT}
                            rx={3}
                            className={`key-polygon white ${isActive ? 'active' : ''}`}
                            onMouseDown={() => handleVisualKeyStart(k.noteVal)}
                            onMouseUp={() => handleKeyEnd(k.noteVal)}
                            onMouseLeave={() => handleKeyEnd(k.noteVal)}
                            onTouchStart={(e) => {
                              e.preventDefault();
                              handleVisualKeyStart(k.noteVal);
                            }}
                            onTouchEnd={(e) => {
                              e.preventDefault();
                              handleKeyEnd(k.noteVal);
                            }}
                          />
                          <text
                            x={k.x + PIANO_WHITE_KEY_WIDTH / 2}
                            y={PIANO_WHITE_KEY_HEIGHT - 14}
                            textAnchor="middle"
                            className="piano-key-note-lbl white-note note-letter-note"
                          >
                            {k.noteName}
                          </text>
                        </g>
                      );
                    })}

                    {/* Black keys layered on top */}
                    {noteLetterOctaveKeys.filter((k) => k.type === 'black').map((k) => {
                      const isActive = activeKeys.has(k.noteVal);
                      return (
                        <g key={`b-${k.noteVal}`} transform="translate(0,16)">
                          <rect
                            x={k.x}
                            y={0}
                            width={PIANO_BLACK_KEY_WIDTH}
                            height={PIANO_BLACK_KEY_HEIGHT}
                            rx={2}
                            className={`key-polygon black ${isActive ? 'active' : ''}`}
                            onMouseDown={() => handleVisualKeyStart(k.noteVal)}
                            onMouseUp={() => handleKeyEnd(k.noteVal)}
                            onMouseLeave={() => handleKeyEnd(k.noteVal)}
                            onTouchStart={(e) => {
                              e.preventDefault();
                              handleVisualKeyStart(k.noteVal);
                            }}
                            onTouchEnd={(e) => {
                              e.preventDefault();
                              handleKeyEnd(k.noteVal);
                            }}
                          />
                          <text
                            x={k.x + PIANO_BLACK_KEY_WIDTH / 2}
                            y={PIANO_BLACK_KEY_HEIGHT - 12}
                            textAnchor="middle"
                            className="piano-key-note-lbl black-note note-letter-note"
                          >
                            {k.noteName}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>
            </div>

            {/* Controls Console */}
            <div className="controls-grid">
              {/* Volume Controller Card */}
              <div className="control-card glass-panel">
                <div className="card-header">
                  <h4>Volume</h4>
                  <span className="value-badge">{volume}%</span>
                </div>
                <div className="card-body slider-container">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={volume}
                    className="volume-slider"
                    onChange={(e) => setVolume(parseInt(e.target.value, 10))}
                  />
                </div>
              </div>

              {/* Reverb Slider Card */}
              <div className="control-card glass-panel">
                <div className="card-header">
                  <h4>Reverb Level</h4>
                  <span className="value-badge">{reverbLevel}%</span>
                </div>
                <div className="card-body slider-container">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={reverbLevel}
                    className="volume-slider"
                    onChange={(e) => setReverbLevel(parseInt(e.target.value, 10))}
                  />
                </div>
              </div>

              {/* Transposition Card */}
              <div className="control-card glass-panel">
                <div className="card-header">
                  <h4>Transpose Key</h4>
                  <span className="value-badge font-accent">{getRootNoteName()}</span>
                </div>
                <div className="card-body step-controls">
                  <button className="btn-step" onClick={() => shiftSemitone(-1)}>
                    -
                  </button>
                  <div className="step-val">{transpose}</div>
                  <button className="btn-step" onClick={() => shiftSemitone(1)}>
                    +
                  </button>
                </div>
              </div>

              {/* Octave Selector Card */}
              <div className="control-card glass-panel">
                <div className="card-header">
                  <h4>Current Octave</h4>
                  <span className="value-badge font-accent">Octave {currentOctave}</span>
                </div>
                <div className="card-body step-controls">
                  <button className="btn-step" onClick={() => shiftOctave(-1)}>
                    -
                  </button>
                  <div className="step-val">{currentOctave}</div>
                  <button className="btn-step" onClick={() => shiftOctave(1)}>
                    +
                  </button>
                </div>
              </div>

              {/* Reed Stacker / Chorus Card */}
              <div className="control-card glass-panel">
                <div className="card-header">
                  <h4>Stacked Reeds</h4>
                  <span className="value-badge font-accent">+{stackCount} Octaves</span>
                </div>
                <div className="card-body step-controls">
                  <button className="btn-step" onClick={() => changeStack(-1)}>
                    -
                  </button>
                  <div className="step-val">{stackCount}</div>
                  <button className="btn-step" onClick={() => changeStack(1)}>
                    +
                  </button>
                </div>
              </div>

              {/* MIDI Connector Card */}
              <div className="control-card glass-panel">
                <div className="card-header">
                  <h4>MIDI Keyboard</h4>
                  <button className="btn-midi-refresh" onClick={requestMIDIAccess} title="Scan for MIDI devices">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
                    </svg>
                  </button>
                </div>
                <div className="card-body midi-body">
                  {!midiSupported ? (
                    <div className="midi-unsupported">WebMIDI API standby or unsupported</div>
                  ) : (
                    <select
                      className="midi-select"
                      value={selectedMidiDevice}
                      onChange={(e) => setSelectedMidiDevice(e.target.value)}
                    >
                      <option value="all">Listen to All Devices</option>
                      {midiDevices.map((dev) => (
                        <option key={dev.id} value={dev.id}>
                          {dev.name} ({dev.manufacturer || 'MIDI'})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Keyboard Layout Mode Card */}
              <div className="control-card glass-panel keymap-mode-card">
                <div className="card-header">
                  <h4>Key Layout</h4>
                  <button className="btn-chart-toggle" onClick={() => setShowKeyChart((v) => !v)}>
                    {showKeyChart ? 'Hide Chart' : 'Chart'}
                  </button>
                </div>
                <div className="card-body">
                  <div className="notation-lang-toggle keymap-mode-toggle">
                    <button
                      className={`btn-lang ${keyMappingMode === 'classic' ? 'active' : ''}`}
                      onClick={() => setKeyMappingMode('classic')}
                    >
                      Classic
                    </button>
                    <button
                      className={`btn-lang ${keyMappingMode === 'piano' ? 'active' : ''}`}
                      onClick={() => setKeyMappingMode('piano')}
                    >
                      Piano Style
                    </button>
                    <button
                      className={`btn-lang ${keyMappingMode === 'letters' ? 'active' : ''}`}
                      onClick={() => setKeyMappingMode('letters')}
                    >
                      Note Keys
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Mapping Chart */}
            {showKeyChart && (
              <div className="notation-board glass-panel keymap-chart-panel">
                <div className="board-header">
                  <div className="board-title-group">
                    <h3>Key Mapping Chart</h3>
                    <span className="keymap-chart-subtitle">
                      {keyMappingMode === 'classic'
                        ? 'Single-Row Layout'
                        : keyMappingMode === 'piano'
                        ? 'Three-Octave Piano-Style Layout'
                        : 'Note Keys — Literal Letter Layout'}
                    </span>
                  </div>
                </div>
                <div className="keymap-chart-content">
                  {keyMappingMode === 'classic' ? (
                    <div className="keymap-chart-classic">
                      {keysData.map((k) => {
                        const noteName = baseKeyNames[((k.noteVal - 60) % 12 + 12) % 12];
                        return (
                          <div key={k.key} className={`keymap-chip ${k.type}`}>
                            <span className="keymap-chip-key">{k.label}</span>
                            <span className="keymap-chip-note">{noteName}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : keyMappingMode === 'piano' ? (
                    <div className="keymap-chart-piano">
                      {pianoRows.map((row) => (
                        <div key={row.label} className="keymap-piano-row">
                          <div className="keymap-piano-row-label">{row.label}</div>
                          <div className="keymap-piano-row-keys">
                            {row.rowKeys.map((k, idx) => {
                              const noteName = PIANO_NOTE_NAMES[idx];
                              const sharpable = SHARPABLE_NOTES[noteName];
                              return (
                                <div key={k} className="keymap-piano-key">
                                  <div className="keymap-piano-key-top">{k.toUpperCase()}</div>
                                  <div className="keymap-piano-key-note">{noteName}</div>
                                  {sharpable && (
                                    <div className="keymap-piano-key-sharp">⇧+{k.toUpperCase()} → {noteName}#</div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                      <div className="keymap-piano-legend">
                        <span><kbd>↑</kbd> hold for one octave up</span>
                        <span><kbd>↓</kbd> hold for one octave down</span>
                        <span><kbd>Shift</kbd> + key for a sharp note</span>
                      </div>
                    </div>
                  ) : (
                    <div className="keymap-chart-piano">
                      <div className="keymap-piano-row">
                        <div className="keymap-piano-row-label">Middle Octave</div>
                        <div className="keymap-piano-row-keys">
                          {PIANO_NOTE_NAMES.map((noteName) => {
                            const sharpable = SHARPABLE_NOTES[noteName];
                            return (
                              <div key={noteName} className="keymap-piano-key">
                                <div className="keymap-piano-key-top">{noteName}</div>
                                <div className="keymap-piano-key-note">{noteName}</div>
                                {sharpable && (
                                  <div className="keymap-piano-key-sharp">⇧+{noteName} → {noteName}#</div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div className="keymap-piano-legend">
                        <span><kbd>↑</kbd> hold for one octave up</span>
                        <span><kbd>↓</kbd> hold for one octave down</span>
                        <span><kbd>Shift</kbd> + key for a sharp note</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Notation Recording Box */}
            <div className="notation-board glass-panel">
              <div className="board-header">
                <div className="board-title-group">
                  <h3>Swaram Notation History</h3>
                  <div className="notation-lang-toggle">
                    <button
                      className={`btn-lang ${notationMode === 'english' ? 'active' : ''}`}
                      onClick={() => setNotationMode('english')}
                    >
                      English
                    </button>
                    <button
                      className={`btn-lang ${notationMode === 'hindi' ? 'active' : ''}`}
                      onClick={() => setNotationMode('hindi')}
                    >
                      हिन्दी
                    </button>
                  </div>
                </div>
                <div className="board-actions">
                  <button className="btn-action" onClick={() => setNotationSeq((prev) => [...prev, ","])}>
                    Space ( , )
                  </button>
                  <button className="btn-action" onClick={() => setNotationSeq([])} disabled={notationSeq.length === 0}>
                    Clear
                  </button>
                  <button
                    className="btn-action btn-primary"
                    disabled={notationSeq.length === 0}
                    onClick={() => {
                      navigator.clipboard.writeText(getNotationText());
                      alert("Notation copied to clipboard!");
                    }}
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div className="board-content">
                {notationSeq.length > 0 ? (
                  <div className="notation-text-render">{getNotationText()}</div>
                ) : (
                  <div className="notation-placeholder">
                    Play keys using the keyboard or clicks. Your notes list (Swarams) will record here.
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
