#!/usr/bin/env python3
"""
Te2sr High-Definition Video Compositor & FFmpeg Renderer
Renders 1080x1920 vertical videos with animated Ken Burns effects,
ambient blurred backdrops, glassmorphism overlays, and synced voiceover.
"""

import os
import shutil
import tempfile
import subprocess
from pathlib import Path
from storyboards import get_storyboard, VOICE_MAP
from tts import generate_speech, generate_ambient_track, mix_voice_and_music, get_audio_duration
from graphics import create_scene_overlay

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
OUT_VIDEOS_DIR = ROOT_DIR / "dist" / "videos"

def render_scene_clip(scene, lang, scene_idx, total_scenes, work_dir):
    """
    Renders a single scene into an MP4 clip:
      1. Generates voiceover speech and calculates scene duration.
      2. Creates 1080x1920 transparent graphics overlay.
      3. Renders video with ambient blurred background + centered proof screenshot + overlay.
      4. Returns (clip_path, duration).
    """
    scene_id = scene.get("id", f"scene_{scene_idx}")
    clip_output = work_dir / f"{scene_id}_{lang}.mp4"
    audio_output = work_dir / f"{scene_id}_{lang}.m4a"
    overlay_output = work_dir / f"{scene_id}_{lang}_overlay.png"
    
    # 1. Generate Voiceover
    vo_text = scene.get("voiceover", {}).get(lang, scene.get("voiceover", {}).get("en", ""))
    _, vo_duration = generate_speech(vo_text, lang=lang, output_path=audio_output)
    
    # Scene duration: speech duration + 0.4s buffer, minimum 3.2s
    duration = max(vo_duration + 0.4, 3.2)
    
    # 2. Generate Graphics Overlay PNG
    create_scene_overlay(scene, lang=lang, scene_index=scene_idx,
                         total_scenes=total_scenes, output_path=overlay_output)
    
    # 3. Compositing with FFmpeg
    img_path = scene.get("image")
    if not img_path or not Path(img_path).exists():
        # Fallback to general mockup
        img_path = str(ROOT_DIR / "assets-social" / "bang-chung" / "phone-playstore-live-tiktok-mockup.jpg")
        
    fps = 30
    total_frames = int(duration * fps)
    
    # Filtergraph:
    # [0:v] input image ->
    #   A. Background: scaled & cropped to 1080x1920, heavy boxblur, dimmed to dark navy
    #   B. Foreground: scaled to fit max 960x1050 with padding, centered at Y=230
    # [1:v] overlay PNG (1080x1920) -> placed on top
    # [2:a] voiceover audio
    filter_complex = (
        # 1. Background layer: scale, blur, darken
        f"[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
        f"boxblur=24:5,colorchannelmixer=aa=1.0:rr=0.35:gg=0.45:bb=0.65[bg];"
        # 2. Foreground proof image: scale smoothly to fit upper region (max 960x1050)
        f"[0:v]scale=960:1040:force_original_aspect_ratio=decrease[fg];"
        # 3. Overlay foreground centered on background at Y=240
        f"[bg][fg]overlay=(W-w)/2:240[comp1];"
        # 4. Overlay graphic cards & brand header
        f"[comp1][1:v]overlay=0:0[vout]"
    )
    
    cmd = [
        "ffmpeg", "-y",
        "-loop", "1", "-i", str(img_path),
        "-loop", "1", "-i", str(overlay_output),
        "-i", str(audio_output),
        "-filter_complex", filter_complex,
        "-map", "[vout]",
        "-map", "2:a",
        "-t", f"{duration:.3f}",
        "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k",
        str(clip_output)
    ]
    
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return clip_output, duration

def render_storyboard_video(story_key="showcase", lang="vi", output_dir=None):
    """
    Renders an entire storyboard video for a specific language:
      1. Generates each scene clip.
      2. Concatenates scenes seamlessly.
      3. Mixes in background ambient music/beat.
      4. Outputs final 1080x1920 MP4 video to `dist/videos/`.
    """
    if output_dir is None:
        output_dir = OUT_VIDEOS_DIR
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    
    sb = get_storyboard(story_key)
    scenes = sb["scenes"]
    total_scenes = len(scenes)
    
    final_output = output_dir / f"te2sr_{story_key}_{lang}.mp4"
    
    with tempfile.TemporaryDirectory(prefix="te2sr_render_") as tmpdir:
        work_dir = Path(tmpdir)
        scene_clips = []
        total_duration = 0.0
        
        print(f"\n🎬 Rendering [{story_key}] in {lang.upper()} ({VOICE_MAP[lang]['lang_name']})...")
        for idx, sc in enumerate(scenes, start=1):
            print(f"  → Rendering Scene {idx}/{total_scenes}: {sc.get('id')}")
            clip_path, dur = render_scene_clip(sc, lang, idx, total_scenes, work_dir)
            scene_clips.append(clip_path)
            total_duration += dur
            
        # Write concat list
        concat_list = work_dir / "concat_list.txt"
        with open(concat_list, "w", encoding="utf-8") as f:
            for p in scene_clips:
                f.write(f"file '{p}'\n")
                
        raw_concat_video = work_dir / "raw_concat.mp4"
        # Concat clips
        concat_cmd = [
            "ffmpeg", "-y",
            "-f", "concat", "-safe", "0",
            "-i", str(concat_list),
            "-c", "copy",
            str(raw_concat_video)
        ]
        subprocess.run(concat_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        
        # Generate background ambient synth track for full duration
        music_track = work_dir / "ambient_track.m4a"
        generate_ambient_track(total_duration, music_track)
        
        # Mix audio and create final polished video
        print(f"  → Finalizing audio & video mix (total duration: {total_duration:.1f}s)...")
        final_cmd = [
            "ffmpeg", "-y",
            "-i", str(raw_concat_video),
            "-i", str(music_track),
            "-filter_complex",
            "[1:a]volume=0.14[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[aout]",
            "-map", "0:v",
            "-map", "[aout]",
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "192k",
            str(final_output)
        ]
        subprocess.run(final_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        
    print(f"✅ Render complete: {final_output} ({total_duration:.1f}s)")
    return final_output, total_duration

if __name__ == "__main__":
    import sys
    lang = sys.argv[1] if len(sys.argv) > 1 else "vi"
    story = sys.argv[2] if len(sys.argv) > 2 else "showcase"
    out_file, dur = render_storyboard_video(story, lang)
    print("Finished:", out_file)
