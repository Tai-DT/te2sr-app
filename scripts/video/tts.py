#!/usr/bin/env python3
"""
Te2sr Multilingual TTS & Audio Processing Engine
Generates native speech audio files using macOS `say` and mixes them with
synthesized ambient soundscapes using FFmpeg.
"""

import os
import subprocess
import tempfile
from pathlib import Path
from storyboards import VOICE_MAP

def get_audio_duration(file_path):
    """Returns the duration of an audio file in seconds using ffprobe."""
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(file_path)
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        return float(res.stdout.strip())
    except Exception as e:
        print(f"Error getting audio duration: {e}")
        return 5.0

def generate_speech(text, lang="vi", output_path=None):
    """
    Generates high-definition speech for the given text and language.
    Uses macOS native speech synthesizer `say` and encodes to AAC/M4A via FFmpeg.
    Returns (output_path, duration_in_seconds).
    """
    if output_path is None:
        fd, output_path = tempfile.mkstemp(suffix=".m4a")
        os.close(fd)
    else:
        Path(output_path).parent.mkdir(parents=True, exist_ok=True)
        
    vinfo = VOICE_MAP.get(lang, VOICE_MAP["en"])
    voice = vinfo["voice"]
    rate = vinfo["rate"]
    
    # Generate temporary aiff
    with tempfile.NamedTemporaryFile(suffix=".aiff", delete=False) as tmp_aiff:
        tmp_aiff_path = tmp_aiff.name
        
    try:
        # Run macOS `say`
        say_cmd = ["say", "-v", voice, "-r", str(rate), "-o", tmp_aiff_path, text]
        subprocess.run(say_cmd, check=True)
        
        # Convert to AAC / m4a with subtle normalization
        ff_cmd = [
            "ffmpeg", "-y", "-i", tmp_aiff_path,
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=0.3",
            "-c:a", "aac", "-b:a", "192k",
            str(output_path)
        ]
        subprocess.run(ff_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        
        duration = get_audio_duration(output_path)
        return str(output_path), duration
    finally:
        if os.path.exists(tmp_aiff_path):
            os.remove(tmp_aiff_path)

def generate_ambient_track(duration, output_path):
    """
    Generates a modern, subtle background electronic ambient pulse using FFmpeg lavfi.
    Completely royalty-free, consistent, and tuned for tech promotional videos.
    """
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    out_fade_start = max(0.0, duration - 1.5)
    filter_expr = (
        f"anoisesrc=d={duration:.2f}:c=pink:r=44100,"
        f"lowpass=f=220,volume=0.035,"
        f"afade=t=in:ss=0:d=1.0,afade=t=out:st={out_fade_start:.2f}:d=1.5"
    )
    cmd = [
        "ffmpeg", "-y", "-f", "lavfi",
        "-i", filter_expr,
        "-c:a", "aac", "-b:a", "192k",
        str(output_path)
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return str(output_path)

def mix_voice_and_music(voice_path, music_path, output_path, music_vol=0.15):
    """Mixes voiceover and background music with ducking."""
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y",
        "-i", str(voice_path),
        "-i", str(music_path),
        "-filter_complex",
        f"[1:a]volume={music_vol}[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[out]",
        "-map", "[out]",
        "-c:a", "aac", "-b:a", "192k",
        str(output_path)
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return str(output_path)

if __name__ == "__main__":
    print("Testing TTS generation...")
    for lang in ["vi", "en", "de", "ja"]:
        vname = VOICE_MAP[lang]['voice']
        test_txt = f"Hello from Te2sr test in {lang}"
        if lang == "vi":
            test_txt = "Duyệt app an toàn tại te2sr chấm com"
        elif lang == "de":
            test_txt = "Bestehen Sie den Google Play Test bei te2sr Punkt com"
        elif lang == "ja":
            test_txt = "te2sr.comでアプリ審査を一発通過"
        out_f, dur = generate_speech(test_txt, lang=lang)
        print(f"Generated {lang} ({vname}): {dur:.2f}s -> {out_f}")
        os.remove(out_f)
    print("TTS test completed successfully!")
