#!/usr/bin/env python3
"""Deterministic FFmpeg post-assembly helpers for /media-production.

Handles timing operations that generative video and video-to-audio models do
not hold reliably to exact frames or milliseconds:
  - check-duration : verify voice/clip duration against a planned block window
  - hitstop        : insert a decaying-vibration freeze hold at exact frame N
  - flash          : splice a 1-3 frame B&W / inverted / solid impact flash
  - audio-vacuum   : carve a click-free silence hole before an impact timestamp
  - place-sfx      : mix an isolated SFX clip at an exact millisecond offset

Requires: python3 (stdlib only) + ffmpeg + ffprobe on PATH.
"""

from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


def require_binaries() -> None:
    for tool in ("ffmpeg", "ffprobe"):
        if shutil.which(tool) is None:
            sys.exit(f"Error: `{tool}` not found on PATH.")


def run(cmd: list[str]) -> subprocess.CompletedProcess[str]:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        sys.exit(
            f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr.strip()}"
        )
    return proc


def probe(path: Path) -> dict:
    proc = run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration:stream=codec_type,width,height,r_frame_rate,avg_frame_rate,nb_frames,duration",
            "-of",
            "json",
            str(path),
        ]
    )
    return json.loads(proc.stdout)


def count_video_frames(path: Path) -> int:
    proc = run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-count_packets",
            "-show_entries",
            "stream=nb_read_packets",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ]
    )
    raw = proc.stdout.strip()
    if raw.isdigit():
        return int(raw)
    sys.exit(f"Error: could not determine video frame count for {path}")


def parse_fps(info: dict) -> float:
    for stream in info.get("streams", []):
        if stream.get("codec_type") == "video":
            rate = stream.get("avg_frame_rate") or stream.get("r_frame_rate") or "24/1"
            if "/" in rate:
                num, den = rate.split("/", 1)
                if float(den) > 0:
                    return float(num) / float(den)
            return float(rate)
    sys.exit("Error: no video stream found.")


def video_dims(info: dict) -> tuple[int, int]:
    for stream in info.get("streams", []):
        if stream.get("codec_type") == "video":
            return int(stream["width"]), int(stream["height"])
    sys.exit("Error: no video stream found.")


def has_audio(info: dict) -> bool:
    return any(s.get("codec_type") == "audio" for s in info.get("streams", []))


def has_video(info: dict) -> bool:
    return any(s.get("codec_type") == "video" for s in info.get("streams", []))


def media_duration(info: dict) -> float:
    dur = info.get("format", {}).get("duration")
    if dur is not None:
        return float(dur)
    for stream in info.get("streams", []):
        if stream.get("duration") is not None:
            return float(stream["duration"])
    sys.exit("Error: could not determine media duration.")


def cmd_check_duration(args: argparse.Namespace) -> int:
    path = Path(args.input)
    if not path.is_file():
        sys.exit(f"Error: file not found: {path}")
    if args.window <= 0:
        sys.exit("Error: --window must be > 0.")
    info = probe(path)
    duration = media_duration(info)
    min_s = args.min if args.min is not None else args.window * 0.75
    max_s = args.max if args.max is not None else args.window
    if min_s < 0 or max_s < min_s:
        sys.exit("Error: invalid --min/--max bounds.")
    ok = min_s <= duration <= max_s
    result = {
        "file": str(path),
        "duration_s": round(duration, 3),
        "window_s": args.window,
        "accepted_range_s": [round(min_s, 3), round(max_s, 3)],
        "status": "PASS" if ok else "FAIL",
    }
    print(json.dumps(result, indent=2))
    return 0 if ok else 2


def cmd_hitstop(args: argparse.Namespace) -> int:
    inp = Path(args.input)
    out = Path(args.output)
    if not inp.is_file():
        sys.exit(f"Error: file not found: {inp}")
    if args.frames < 1 or args.frames > 24:
        sys.exit("Error: --frames must be between 1 and 24.")
    if args.shake_px < 0:
        sys.exit("Error: --shake-px must be >= 0.")

    info = probe(inp)
    fps = parse_fps(info)
    w, h = video_dims(info)
    audio_present = has_audio(info)

    with tempfile.TemporaryDirectory(prefix="impact_hitstop_") as tmp:
        tmp_dir = Path(tmp)
        frames_dir = tmp_dir / "frames"
        out_frames = tmp_dir / "out_frames"
        frames_dir.mkdir()
        out_frames.mkdir()

        run(["ffmpeg", "-v", "error", "-i", str(inp), str(frames_dir / "f_%06d.png")])
        extracted = sorted(frames_dir.glob("f_*.png"))
        total = len(extracted)
        if total == 0:
            sys.exit("Error: no frames decoded from input video.")
        if args.at_frame < 0 or args.at_frame >= total:
            sys.exit(f"Error: --at-frame {args.at_frame} out of range 0..{total - 1}.")

        target_frame = extracted[args.at_frame]
        idx = 1

        def copy_frame(src: Path) -> None:
            nonlocal idx
            shutil.copy2(src, out_frames / f"o_{idx:06d}.png")
            idx += 1

        for i in range(args.at_frame + 1):
            copy_frame(extracted[i])

        for k in range(args.frames):
            decay = 1.0 - (k / max(1, args.frames))
            amp = max(0, int(round(args.shake_px * decay)))
            sign = 1 if (k % 2 == 0) else -1
            dx = amp * sign if args.axis == "x" else 0
            dy = amp * sign if args.axis == "y" else 0
            dest = out_frames / f"o_{idx:06d}.png"
            if dx == 0 and dy == 0:
                shutil.copy2(target_frame, dest)
            else:
                # Scale slightly up and crop so vibration never introduces black edge bars.
                scale_w = w + 2 * amp
                scale_h = h + 2 * amp
                crop_x = amp + dx
                crop_y = amp + dy
                vf = f"scale={scale_w}:{scale_h}:flags=lanczos,crop={w}:{h}:{crop_x}:{crop_y}"
                run(
                    [
                        "ffmpeg",
                        "-v",
                        "error",
                        "-y",
                        "-i",
                        str(target_frame),
                        "-vf",
                        vf,
                        str(dest),
                    ]
                )
            idx += 1

        for i in range(args.at_frame + 1, total):
            copy_frame(extracted[i])

        cmd = [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-framerate",
            f"{fps:.6f}",
            "-i",
            str(out_frames / "o_%06d.png"),
        ]
        if audio_present and not args.drop_audio:
            hold_s = args.frames / fps
            split_s = (args.at_frame + 1) / fps
            af = (
                f"[1:a]asplit=2[a1][a2];"
                f"[a1]atrim=0:{split_s:.6f},asetpts=PTS-STARTPTS[pre];"
                f"[a2]atrim={split_s:.6f},asetpts=PTS-STARTPTS[post];"
                f"anullsrc=r=48000:cl=stereo:d={hold_s:.6f}[gap];"
                f"[pre][gap][post]concat=n=3:v=0:a=1[aout]"
            )
            cmd += [
                "-i",
                str(inp),
                "-filter_complex",
                af,
                "-map",
                "0:v",
                "-map",
                "[aout]",
                "-c:a",
                "aac",
                "-b:a",
                "192k",
            ]
        else:
            cmd += ["-map", "0:v"]

        cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", str(out)]
        run(cmd)

    print(
        json.dumps(
            {
                "output": str(out),
                "fps": round(fps, 3),
                "inserted_frames": args.frames,
                "at_frame": args.at_frame,
                "shake_px": args.shake_px,
                "axis": args.axis,
            },
            indent=2,
        )
    )
    return 0


def cmd_flash(args: argparse.Namespace) -> int:
    inp = Path(args.input)
    out = Path(args.output)
    if not inp.is_file():
        sys.exit(f"Error: file not found: {inp}")
    if args.frames < 1 or args.frames > 3:
        sys.exit("Error: --frames must be 1..3 per flash.")

    info = probe(inp)
    fps = parse_fps(info)
    total_frames = count_video_frames(inp)
    start_f = args.at_frame
    end_f = args.at_frame + args.frames - 1
    if start_f < 0 or end_f >= total_frames:
        sys.exit(
            f"Error: flash range [{start_f}, {end_f}] out of range 0..{total_frames - 1}."
        )

    if args.style == "invert":
        effect = f"negate=enable='between(n,{start_f},{end_f})'"
    elif args.style == "bw":
        effect = (
            f"hue=s=0:enable='between(n,{start_f},{end_f})',"
            f"eq=contrast=3.0:brightness=0.15:enable='between(n,{start_f},{end_f})'"
        )
    elif args.style == "white":
        effect = f"drawbox=x=0:y=0:w=iw:h=ih:color=white:t=fill:enable='between(n,{start_f},{end_f})'"
    else:
        effect = f"drawbox=x=0:y=0:w=iw:h=ih:color=black:t=fill:enable='between(n,{start_f},{end_f})'"

    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-i",
        str(inp),
        "-vf",
        effect,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "18",
    ]
    if has_audio(info):
        cmd += ["-c:a", "copy"]
    cmd.append(str(out))
    run(cmd)

    print(
        json.dumps(
            {
                "output": str(out),
                "fps": round(fps, 3),
                "total_frames": total_frames,
                "style": args.style,
                "frames": [start_f, end_f],
            },
            indent=2,
        )
    )
    return 0


def cmd_audio_vacuum(args: argparse.Namespace) -> int:
    inp = Path(args.input)
    out = Path(args.output)
    if not inp.is_file():
        sys.exit(f"Error: file not found: {inp}")
    if args.start < 0 or args.end <= args.start:
        sys.exit("Error: require 0 <= --start < --end.")

    info = probe(inp)
    if not has_audio(info):
        sys.exit(f"Error: no audio stream found in {inp}")
    dur = media_duration(info)
    if args.start >= dur:
        sys.exit(f"Error: --start {args.start}s is beyond media duration ({dur:.3f}s).")

    fade_s = max(0.005, min(0.05, args.fade_ms / 1000.0))
    t0 = args.start
    t1 = min(args.end, dur)
    expr = (
        f"if(lt(t,{t0:.6f}),1,"
        f"if(lt(t,{t0 + fade_s:.6f}),1-(t-{t0:.6f})/{fade_s:.6f},"
        f"if(lt(t,{max(t0 + fade_s, t1 - fade_s):.6f}),0,"
        f"if(lt(t,{t1:.6f}),(t-{max(t0 + fade_s, t1 - fade_s):.6f})/{fade_s:.6f},1))))"
    )
    af = f"volume='{expr}':eval=frame"

    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(inp), "-af", af]
    if has_video(info):
        cmd += ["-c:v", "copy", "-c:a", "aac", "-b:a", "192k"]
    cmd.append(str(out))
    run(cmd)

    print(
        json.dumps(
            {
                "output": str(out),
                "vacuum_window_s": [round(t0, 3), round(t1, 3)],
                "fade_ms": args.fade_ms,
            },
            indent=2,
        )
    )
    return 0


def cmd_place_sfx(args: argparse.Namespace) -> int:
    base = Path(args.base)
    sfx = Path(args.sfx)
    out = Path(args.output)
    for p in (base, sfx):
        if not p.is_file():
            sys.exit(f"Error: file not found: {p}")

    delay_ms = int(round(args.at_ms))
    if delay_ms < 0:
        sys.exit("Error: --at-ms must be >= 0.")

    info = probe(base)
    base_dur = media_duration(info)
    base_dur_ms = base_dur * 1000.0
    if delay_ms >= base_dur_ms:
        sys.exit(
            f"Error: --at-ms {delay_ms} is at or beyond base duration ({base_dur_ms:.0f} ms)."
        )

    video_present = has_video(info)
    base_has_audio = has_audio(info)

    gain = math.pow(10.0, args.gain_db / 20.0)
    sfx_chain = (
        f"[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
        f"volume={gain:.6f},adelay={delay_ms}|{delay_ms}[sfx]"
    )

    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(base), "-i", str(sfx)]
    if base_has_audio:
        # Pad base audio to full base duration so a short audio stream never truncates the SFX.
        fc = (
            f"[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"apad=whole_dur={base_dur:.6f}[bed];"
            f"{sfx_chain};"
            f"[bed][sfx]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]"
        )
    else:
        fc = (
            f"anullsrc=r=48000:cl=stereo:d={base_dur:.6f}[bed];"
            f"{sfx_chain};"
            f"[bed][sfx]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]"
        )

    cmd += ["-filter_complex", fc]
    if video_present:
        cmd += ["-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k"]
    else:
        cmd += ["-map", "[aout]"]
    cmd.append(str(out))
    run(cmd)

    print(
        json.dumps(
            {
                "output": str(out),
                "sfx": str(sfx),
                "at_ms": delay_ms,
                "base_duration_ms": int(round(base_dur_ms)),
                "gain_db": args.gain_db,
            },
            indent=2,
        )
    )
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Deterministic FFmpeg timing and audio-sync helpers for /media-production."
    )
    sub = p.add_subparsers(dest="cmd", required=True)

    p_dur = sub.add_parser("check-duration", help="Verify audio/video duration against a block window.")
    p_dur.add_argument("input")
    p_dur.add_argument("--window", type=float, required=True, help="Target block length in seconds.")
    p_dur.add_argument("--min", type=float, default=None, help="Min accepted seconds (default: 0.75 * window).")
    p_dur.add_argument("--max", type=float, default=None, help="Max accepted seconds (default: window).")
    p_dur.set_defaults(func=cmd_check_duration)

    p_hit = sub.add_parser("hitstop", help="Insert a decaying-vibration hold at exact frame N.")
    p_hit.add_argument("input")
    p_hit.add_argument("output")
    p_hit.add_argument("--at-frame", type=int, required=True, help="0-based frame index to hold.")
    p_hit.add_argument("--frames", type=int, default=4, help="Hold frames to insert (1..24, default 4).")
    p_hit.add_argument("--shake-px", type=int, default=6, help="Initial vibration amplitude in px (default 6).")
    p_hit.add_argument("--axis", choices=("x", "y"), default="x", help="x for grounded, y for airborne.")
    p_hit.add_argument("--drop-audio", action="store_true", help="Omit audio stream from output.")
    p_hit.set_defaults(func=cmd_hitstop)

    p_fl = sub.add_parser("flash", help="Splice a 1-3 frame impact flash at exact frame N.")
    p_fl.add_argument("input")
    p_fl.add_argument("output")
    p_fl.add_argument("--at-frame", type=int, required=True, help="0-based start frame index.")
    p_fl.add_argument("--frames", type=int, default=2, help="Flash length (1..3 frames, default 2).")
    p_fl.add_argument("--style", choices=("bw", "invert", "white", "black"), default="bw")
    p_fl.set_defaults(func=cmd_flash)

    p_vac = sub.add_parser("audio-vacuum", help="Carve a click-free silence window in an audio/video file.")
    p_vac.add_argument("input")
    p_vac.add_argument("output")
    p_vac.add_argument("--start", type=float, required=True, help="Mute start time in seconds.")
    p_vac.add_argument("--end", type=float, required=True, help="Mute end time in seconds.")
    p_vac.add_argument("--fade-ms", type=float, default=15.0, help="Edge fade in ms (default 15).")
    p_vac.set_defaults(func=cmd_audio_vacuum)

    p_sfx = sub.add_parser("place-sfx", help="Mix an isolated SFX clip at an exact millisecond offset.")
    p_sfx.add_argument("base", help="Base audio or video file.")
    p_sfx.add_argument("sfx", help="Isolated SFX audio file.")
    p_sfx.add_argument("output")
    p_sfx.add_argument("--at-ms", type=float, required=True, help="Exact placement offset in milliseconds.")
    p_sfx.add_argument("--gain-db", type=float, default=0.0, help="SFX gain adjustment in dB.")
    p_sfx.set_defaults(func=cmd_place_sfx)

    return p


def main() -> int:
    require_binaries()
    parser = build_parser()
    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
