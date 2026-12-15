import { mkdirSync, renameSync, rmSync, statSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run, runCli } from "./cli.mjs";

export function buildFfmpegArgs({
  input,
  output,
  start = 0,
  end,
  maxWidth = 1280,
  crf = 28,
  fps = 24,
  keepAudio = false,
}) {
  return [
    "-hide_banner",
    "-loglevel",
    "error",
    "-nostdin",
    "-y",
    ...(start ? ["-ss", String(start)] : []),
    "-i",
    input,
    ...(end === undefined ? [] : ["-t", String(end - start)]),
    "-map",
    "0:v:0",
    "-vf",
    `scale='trunc(min(iw,${maxWidth})/2)*2':-2,fps=${fps}`,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-crf",
    String(crf),
    ...(keepAudio ? ["-map", "0:a:0?", "-c:a", "aac"] : ["-an"]),
    "-abort_on",
    "empty_output",
    output,
  ];
}

function numberFlag(flags, name, min, max, integer = false) {
  const raw = flags[name];
  const value = Number(raw);
  if (
    !raw.trim() ||
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (integer && !Number.isSafeInteger(value))
  ) {
    const upper = max === Infinity ? `at least ${min}` : `between ${min} and ${max}`;
    throw new Error(`--${name} must be ${integer ? "an integer" : "a number"} ${upper}.`);
  }
  return value;
}

const help = `Prepare a browser-ready H.264 MP4 and a JPEG poster.

  node prep-video.mjs --in <recording.mp4|recording.webm> --out <clip.mp4>
      [--start <sec>] [--end <sec>] [--max-width 1280] [--crf 28] [--fps 24]
      [--keep-audio] [--poster <path.jpg>] [--poster-at 0.2]

  --end        End time in the original recording, in seconds.
  --poster     Defaults to <clip>.poster.jpg.
  --poster-at  Time in the output clip, in seconds. Uses the first frame if too short.
  Requires ffmpeg and ffprobe on PATH.
`;

function main() {
  const { values: flags } = parseArgs({
    options: {
      in: { type: "string" },
      out: { type: "string" },
      start: { type: "string", default: "0" },
      end: { type: "string" },
      "max-width": { type: "string", default: "1280" },
      crf: { type: "string", default: "28" },
      fps: { type: "string", default: "24" },
      "keep-audio": { type: "boolean" },
      poster: { type: "string" },
      "poster-at": { type: "string", default: "0.2" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (flags.help) return console.log(help.trimEnd());
  if (!flags.in || !flags.out || extname(flags.out).toLowerCase() !== ".mp4") {
    throw new Error("Supply --in and --out <clip.mp4>. See --help.");
  }

  const input = resolve(flags.in);
  const output = resolve(flags.out);
  const poster = resolve(flags.poster ?? `${flags.out.slice(0, -4)}.poster.jpg`);
  if (!/^\.jpe?g$/i.test(extname(poster))) throw new Error("--poster must end in .jpg or .jpeg.");
  if (new Set([input, output, poster]).size !== 3)
    throw new Error("Input, output and poster must be different files.");
  const start = numberFlag(flags, "start", 0, Infinity);
  const end = flags.end === undefined ? undefined : numberFlag(flags, "end", 0, Infinity);
  if (end !== undefined && end <= start) throw new Error("--end must be later than --start.");
  const maxWidth = numberFlag(flags, "max-width", 2, Infinity, true);
  const crf = numberFlag(flags, "crf", 0, 51, true);
  const fps = numberFlag(flags, "fps", 1, Infinity, true);
  const posterAt = numberFlag(flags, "poster-at", 0, Infinity);

  mkdirSync(dirname(output), { recursive: true });
  mkdirSync(dirname(poster), { recursive: true });
  const tempVideo = join(dirname(output), `.tmp-${process.pid}-${basename(output)}`);
  const tempPoster = join(dirname(poster), `.tmp-${process.pid}-${basename(poster)}`);
  let width, height, duration;
  try {
    run(
      "ffmpeg",
      buildFfmpegArgs({
        input,
        output: tempVideo,
        start,
        end,
        maxWidth,
        crf,
        fps,
        keepAudio: flags["keep-audio"],
      }),
    );
    const probed = JSON.parse(
      run("ffprobe", [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height:format=duration",
        "-of",
        "json",
        tempVideo,
      ]),
    );
    ({ width, height } = probed.streams[0]);
    duration = Number(probed.format.duration);
    // Seek to the frame at or before the requested time, including in the last frame's interval.
    const seek = posterAt < duration ? Math.floor(posterAt * fps) / fps : 0;
    run("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-nostdin",
      "-y",
      "-ss",
      String(seek),
      "-i",
      tempVideo,
      "-frames:v",
      "1",
      "-q:v",
      "2",
      "-abort_on",
      "empty_output",
      tempPoster,
    ]);
    renameSync(tempVideo, output);
    renameSync(tempPoster, poster);
  } finally {
    rmSync(tempVideo, { force: true });
    rmSync(tempPoster, { force: true });
  }

  const bytes = statSync(output).size;
  const size = bytes < 1e6 ? `${(bytes / 1e3).toFixed(1)} KB` : `${(bytes / 1e6).toFixed(2)} MB`;
  console.log(
    `Video: ${output} (${width}x${height}, ${duration.toFixed(2)} s, ${size})\nPoster: ${poster}`,
  );
  if (bytes > 2e6) console.error("Warning: clip exceeds the 2 MB walkthrough size budget.");
}

runCli(import.meta, main);
