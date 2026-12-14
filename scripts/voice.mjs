// Voice pipeline: episodes/<ep>/script.json → line-XX.mp3 + line-XX.json (word timings)
//
// Usage:
//   npm run voice -- episodes/ep001-jupiter            (asks y/n before spending characters)
//   npm run voice -- episodes/ep001-jupiter --dry-run  (only shows what would be generated)
//   npm run voice -- episodes/ep001-jupiter --yes      (no question, for make-video.bat)
//
// script.json needs at least: { "lines": [ { "character": "stix", "text": "..." }, ... ] }
// Voice for a character comes from .env: VOICE_ID_<CHARACTER> (e.g. VOICE_ID_STIX).
//
// Acting, per line (optional): "voice": { "stability": 0.3, "style": 0.8, "speed": 1.1,
// "similarity_boost": 0.75, "use_speaker_boost": true }. It goes out as ElevenLabs
// voice_settings for that line only (no "voice" = the voice's own defaults, what older lines got).
// Low stability + high style = jumpy, exaggerated delivery (panicked / thrilled); the speed range
// is 0.7–1.2 and stacks with the 1.15x playback in Episode. Changing it regenerates the line,
// exactly like a text change, so it is saved in line-XX.json as voiceSettings.
//
// A line is skipped when line-XX.mp3 and line-XX.json both exist and the text is unchanged,
// so ElevenLabs characters are never spent twice on the same line.
//
// MANUAL mode: drop your own recording in the folder as line-XX.mp3 (matching the line number).
// It is used instead of ElevenLabs, costs nothing, and word timings are estimated from its length.
// Dropping your MP3 over an ElevenLabs one also works: the size change is noticed.
// To go back to ElevenLabs for that line, delete both line-XX.mp3 and line-XX.json.
//
// Note: no process.exit() anywhere. On Windows, Node 24 can crash on process.exit() right
// after a fetch(), so errors throw Stop and the exit code is set instead.

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { execFileSync } from "node:child_process";

const API = "https://api.elevenlabs.io/v1";
const OUTPUT_FORMAT = "mp3_44100_128";
const FPS = 30; // video frame rate (fixed for the channel); loudness is stored per frame
const root = path.resolve(import.meta.dirname, "..");

class Stop extends Error {}
const fail = (msg) => {
  throw new Stop(msg);
};

let API_KEY = "";
let MODEL_ID = "";

try {
  await main();
} catch (e) {
  if (!(e instanceof Stop)) throw e;
  console.error(`\n✖ ${e.message}\n`);
  process.exitCode = 1;
}

async function main() {
  // ---------- args & env ----------
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const folderArg = args.find((a) => !a.startsWith("--"));
  if (!folderArg) fail("Give an episode folder, e.g.  npm run voice -- episodes/ep001-jupiter");

  const envFile = path.join(root, ".env");
  if (!fs.existsSync(envFile)) fail(".env not found. Copy .env.example to .env and fill it in.");
  process.loadEnvFile(envFile);

  API_KEY = process.env.ELEVENLABS_API_KEY?.trim() ?? "";
  MODEL_ID = process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";
  if (!API_KEY) fail("ELEVENLABS_API_KEY is empty in .env");

  const folder = path.resolve(root, folderArg);
  const scriptFile = path.join(folder, "script.json");
  if (!fs.existsSync(scriptFile)) {
    const hint = fs.existsSync(path.join(folder, "script-draft.md"))
      ? "\n  This episode only has script-draft.md. Turn it into script.json first (lines with character + text)."
      : "";
    fail(`No script.json in ${folder}${hint}`);
  }

  const script = JSON.parse(fs.readFileSync(scriptFile, "utf8"));
  if (!Array.isArray(script.lines) || script.lines.length === 0) fail("script.json has no lines[]");

  // ---------- plan ----------
  const plan = script.lines.map((line, i) => {
    const n = i + 1;
    const base = `line-${String(n).padStart(2, "0")}`;
    const mp3 = path.join(folder, `${base}.mp3`);
    const json = path.join(folder, `${base}.json`);
    const character = String(line.character ?? "").trim().toLowerCase();
    const text = String(line.text ?? "").trim();
    if (!character) fail(`Line ${n} has no "character"`);
    if (!text) fail(`Line ${n} has no "text"`);
    const voiceId = process.env[`VOICE_ID_${character.toUpperCase()}`]?.trim();
    const settings = readVoiceSettings(line.voice, n);

    // Status per line:
    //   new / changed / voice → ElevenLabs (costs characters)
    //   manual                → your own MP3 needs (new) timings, free
    //   done / done-manual    → nothing to do
    let status = "new";
    if (fs.existsSync(mp3) && fs.existsSync(json)) {
      const old = JSON.parse(fs.readFileSync(json, "utf8"));
      const bytes = fs.statSync(mp3).size;
      const replaced = old.mp3Bytes !== undefined && old.mp3Bytes !== bytes;
      if (old.source === "manual") {
        status = old.text !== text || replaced ? "manual" : "done-manual";
      } else if (replaced) {
        status = "manual"; // you dropped your own MP3 over an ElevenLabs one
      } else if (old.text !== text) status = "changed";
      else if (voiceId && old.voiceId !== voiceId) status = "voice";
      else if (JSON.stringify(old.voiceSettings ?? {}) !== JSON.stringify(settings)) status = "voice";
      else {
        status = "done";
        if (old.mp3Bytes === undefined) {
          // older file without a size stamp: add it so a later swap gets noticed
          fs.writeFileSync(json, JSON.stringify({ ...old, mp3Bytes: bytes }, null, 2));
        }
      }
    } else if (fs.existsSync(mp3)) {
      status = "manual"; // MP3 dropped in by hand, no timings yet
    }
    return { n, base, mp3, json, character, text, voiceId, settings, status };
  });
  const manual = plan.filter((p) => p.status === "manual");

  const todo = plan.filter((p) => ["new", "changed", "voice"].includes(p.status));
  const missingVoice = [...new Set(todo.filter((p) => !p.voiceId).map((p) => p.character))];
  if (missingVoice.length) {
    fail(`No voice ID in .env for: ${missingVoice.map((c) => `VOICE_ID_${c.toUpperCase()}`).join(", ")}`);
  }

  console.log(`\nEpisode: ${path.relative(root, folder)}  ·  model: ${MODEL_ID}\n`);
  const tags = {
    new: "GENERATE",
    changed: "REGENERATE (text changed)",
    voice: "REGENERATE (voice/settings changed)",
    done: "skip (has audio)",
    manual: "MANUAL (your MP3, free, timings estimated)",
    "done-manual": "skip (your MP3)",
  };
  for (const p of plan) {
    const act = Object.keys(p.settings).length ? `  acting ${JSON.stringify(p.settings)}` : "";
    console.log(`  ${p.base}  ${p.character.padEnd(9)} ${String(p.text.length).padStart(4)} chars  ${tags[p.status]}${act}`);
  }

  const totalChars = todo.reduce((s, p) => s + p.text.length, 0);
  console.log(`\nLines to generate: ${todo.length} of ${plan.length}`);
  console.log(`Characters to spend: ${totalChars}`);

  // Manual MP3s never touch ElevenLabs, so they are handled first and without asking.
  if (manual.length && !flags.has("--dry-run")) {
    console.log(`\nYour own MP3s: ${manual.length}`);
    for (const p of manual) {
      const durationSec = probeDuration(p.mp3);
      const meta = {
        source: "manual",
        character: p.character,
        text: p.text,
        durationSec,
        mp3Bytes: fs.statSync(p.mp3).size,
        timingsEstimated: true,
        words: estimateWords(p.text, durationSec),
      };
      fs.writeFileSync(p.json, JSON.stringify(meta, null, 2));
      console.log(`  ${p.base} ${p.character}… ok (${durationSec.toFixed(2)}s, timings estimated)`);
    }
  }

  await runElevenLabs(todo, totalChars, flags);
  if (!flags.has("--dry-run")) finishEpisode(plan, folder);
}

// ElevenLabs part: quota check, y/n question, generate. Returns early when there is nothing to do.
async function runElevenLabs(todo, totalChars, flags) {
  if (todo.length === 0) {
    console.log("\nNothing to generate with ElevenLabs.");
    return;
  }

  const quota = await getQuota();
  if (quota) {
    const left = quota.limit - quota.used;
    console.log(`ElevenLabs quota: ${quota.used} / ${quota.limit} used, ${left} left`);
    if (totalChars > left) fail(`Not enough characters left (${totalChars} needed, ${left} left).`);
  }

  if (flags.has("--dry-run")) {
    console.log("\nDry run: nothing generated.");
    return;
  }

  if (!flags.has("--yes")) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = (await rl.question(`\nSpend ${totalChars} ElevenLabs characters? (y/n) `)).trim().toLowerCase();
    rl.close();
    if (answer !== "y" && answer !== "yes") {
      fail("Cancelled. Nothing generated.");
    }
  }

  // ---------- generate ----------
  let spent = 0;
  for (const p of todo) {
    process.stdout.write(`  ${p.base} ${p.character}… `);
    const res = await tts(p.voiceId, p.text, p.settings);
    const words = toWords(res.alignment);
    const ends = res.alignment.character_end_times_seconds;
    const durationSec = ends.length ? ends[ends.length - 1] : 0;

    const audio = Buffer.from(res.audio_base64, "base64");
    fs.writeFileSync(p.mp3, audio);
    const meta = {
      source: "elevenlabs",
      character: p.character,
      text: p.text,
      voiceId: p.voiceId,
      modelId: MODEL_ID,
      voiceSettings: p.settings,
      durationSec,
      mp3Bytes: audio.length,
      words,
      alignment: res.alignment,
    };
    fs.writeFileSync(p.json, JSON.stringify(meta, null, 2));
    spent += p.text.length;
    console.log(`ok (${durationSec.toFixed(2)}s, ${words.length} words)`);
  }
  console.log(`\nDone. Spent ${spent} characters.`);
}

// After every real run: make sure each line has a loudness curve (for the mouth), then copy the
// episode's audio + timings to public/episodes/<ep>/ where Remotion can load them.
function finishEpisode(plan, folder) {
  let added = 0;
  for (const p of plan) {
    if (!fs.existsSync(p.mp3) || !fs.existsSync(p.json)) continue;
    const meta = JSON.parse(fs.readFileSync(p.json, "utf8"));
    if (meta.loudness && meta.loudnessFor === meta.mp3Bytes) continue;
    meta.loudnessFps = FPS;
    meta.loudness = loudnessCurve(p.mp3);
    meta.loudnessFor = meta.mp3Bytes ?? fs.statSync(p.mp3).size;
    fs.writeFileSync(p.json, JSON.stringify(meta, null, 2));
    added++;
  }
  if (added) console.log(`Mouth loudness measured for ${added} line(s).`);

  const pub = path.join(root, "public", "episodes", path.basename(folder));
  fs.mkdirSync(pub, { recursive: true });
  for (const f of fs.readdirSync(pub)) fs.rmSync(path.join(pub, f)); // drop stale lines
  fs.copyFileSync(path.join(folder, "script.json"), path.join(pub, "script.json"));
  for (const p of plan) {
    if (!fs.existsSync(p.mp3) || !fs.existsSync(p.json)) continue;
    fs.copyFileSync(p.mp3, path.join(pub, `${p.base}.mp3`));
    fs.copyFileSync(p.json, path.join(pub, `${p.base}.json`));
  }
  console.log(`Ready for Remotion: ${path.relative(root, pub)}`);
}

// Loudness per video frame (0..1), measured with Remotion's bundled ffmpeg.
// Normalised to the line's own loud parts so quiet and loud voices both move the mouth.
function loudnessCurve(file) {
  const bundled = path.join(root, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe");
  const rate = 24000;
  // Remotion's ffmpeg has no raw PCM output, so decode to 16-bit mono WAV and skip its header.
  const args = ["-v", "error", "-i", file, "-ac", "1", "-ar", String(rate), "-c:a", "pcm_s16le", "-f", "wav", "-"];
  let wav;
  try {
    wav = fs.existsSync(bundled)
      ? execFileSync(bundled, args, { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 })
      : execFileSync("npx", ["remotion", "ffmpeg", ...args], { shell: true, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
  } catch {
    fail(`Could not decode ${path.basename(file)} to measure loudness.`);
  }
  let off = 12;
  while (off + 8 <= wav.length && wav.toString("ascii", off, off + 4) !== "data") off += 8 + wav.readUInt32LE(off + 4);
  if (off + 8 > wav.length) fail(`Could not read the audio in ${path.basename(file)}.`);
  const data = wav.subarray(off + 8);
  const samples = new Float32Array(Math.floor(data.length / 2));
  for (let i = 0; i < samples.length; i++) samples[i] = data.readInt16LE(i * 2) / 32768;
  const win = rate / FPS;
  const rms = [];
  for (let i = 0; i < samples.length; i += win) {
    let sum = 0;
    const end = Math.min(samples.length, i + win);
    for (let j = i; j < end; j++) sum += samples[j] * samples[j];
    rms.push(Math.sqrt(sum / Math.max(1, end - i)));
  }
  const sorted = [...rms].sort((a, b) => a - b);
  const ref = sorted[Math.floor(sorted.length * 0.9)] || 1;
  return rms.map((v) => {
    const x = Math.min(1, v / ref);
    return x < 0.08 ? 0 : +x.toFixed(2); // gate: breaths and hiss keep the mouth shut
  });
}

// ---------- helpers ----------
// "voice" in script.json → ElevenLabs voice_settings. Unknown keys are a typo, so they fail loudly
// instead of being silently ignored by the API. (The table lives inside the function: main() runs
// from a top-level await above, so a module-level const would still be in its temporal dead zone.)
function readVoiceSettings(raw, n) {
  const ranges = { stability: [0, 1], similarity_boost: [0, 1], style: [0, 1], speed: [0.7, 1.2] };
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) {
    fail(`Line ${n}: "voice" must be an object, e.g. {"stability":0.3,"style":0.8}`);
  }
  const out = {};
  for (const [key, value] of Object.entries(raw)) {
    if (key === "use_speaker_boost") {
      if (typeof value !== "boolean") fail(`Line ${n}: voice.use_speaker_boost must be true or false`);
      out[key] = value;
      continue;
    }
    const range = ranges[key];
    if (!range) {
      fail(`Line ${n}: unknown voice setting "${key}" (allowed: ${Object.keys(ranges).join(", ")}, use_speaker_boost)`);
    }
    if (typeof value !== "number" || !Number.isFinite(value) || value < range[0] || value > range[1]) {
      fail(`Line ${n}: voice.${key} must be a number ${range[0]}..${range[1]}`);
    }
    out[key] = value;
  }
  return out;
}

async function tts(voiceId, text, settings = {}) {
  const url = `${API}/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=${OUTPUT_FORMAT}`;
  const body = { text, model_id: MODEL_ID };
  if (Object.keys(settings).length) body.voice_settings = settings;
  const r = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) fail(`ElevenLabs error ${r.status}: ${await r.text()}`);
  return r.json();
}

// Quota needs the key's "User: Read" permission; without it we just skip this check.
async function getQuota() {
  try {
    const r = await fetch(`${API}/user/subscription`, { headers: { "xi-api-key": API_KEY } });
    if (!r.ok) {
      console.log("(Could not read quota: give the key 'User: Read' to see characters left.)");
      return null;
    }
    const s = await r.json();
    return { used: s.character_count, limit: s.character_limit };
  } catch (e) {
    console.log(`(Could not read quota: ${e.message})`);
    return null;
  }
}

// MP3 length in seconds, using the ffprobe that ships with Remotion.
function probeDuration(file) {
  const bundled = path.join(root, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe");
  const args = ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file];
  try {
    const out = fs.existsSync(bundled)
      ? execFileSync(bundled, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      : execFileSync("npx", ["remotion", "ffprobe", ...args], { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "ignore"] });
    const sec = parseFloat(out.trim());
    if (!Number.isFinite(sec) || sec <= 0) throw new Error(`odd duration "${out.trim()}"`);
    return sec;
  } catch {
    fail(`Could not read ${path.basename(file)}. Is it a real MP3? Re-export it as MP3 and try again.`);
  }
}

// No real timings for your own recordings: spread the words over the clip, longer words get more time.
function estimateWords(text, durationSec) {
  const list = text.split(/\s+/).filter(Boolean);
  const weights = list.map((w) => w.length + 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  return list.map((word, i) => {
    const len = (weights[i] / total) * durationSec;
    const w = { word, start: +t.toFixed(3), end: +(t + len).toFixed(3) };
    t += len;
    return w;
  });
}

// Character timings → word timings. Punctuation stays attached to its word ("Jupiter?!").
function toWords(a) {
  const words = [];
  let cur = null;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) words.push(cur);
      cur = null;
      return;
    }
    const start = a.character_start_times_seconds[i];
    const end = a.character_end_times_seconds[i];
    if (!cur) cur = { word: ch, start, end };
    else {
      cur.word += ch;
      cur.end = end;
    }
  });
  if (cur) words.push(cur);
  return words;
}
