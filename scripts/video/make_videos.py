#!/usr/bin/env python3
"""
Te2sr Multilingual Video Generation CLI
Command line interface to scan repository assets, configure multilingual storyboards,
and batch render vertical 9:16 promotional videos for TikTok, YouTube Shorts, and Instagram Reels.
"""

import sys
import json
import argparse
from pathlib import Path
from scanner import scan_markdown_scripts, scan_media_assets
from storyboards import STORYBOARDS, VOICE_MAP, get_storyboard, get_available_languages
from renderer import render_storyboard_video

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
VIDEOS_DIR = ROOT_DIR / "dist" / "videos"

def generate_social_metadata(story_key, lang, video_path, duration):
    """Creates ready-to-post metadata (title, description, tags) for social media."""
    sb = get_storyboard(story_key)
    first_scene = sb["scenes"][0]
    badge = first_scene.get("badge", {}).get(lang, "")
    title = first_scene.get("title", {}).get(lang, "")
    sub = first_scene.get("subtitle", {}).get(lang, "")
    tags = sb.get("hashtags", {}).get(lang, "")
    
    # Title suitable for TikTok / Shorts
    clean_title = f"{badge} {title}".replace("🚨", "").replace("📊", "").replace("⚠️", "").strip()
    
    # Description / Caption
    cta_text = {
        "vi": "🚀 Đang kẹt vòng 14 ngày closed testing? Ghé te2sr.com tại link bio để được hỗ trợ trọn gói 12-20 testers thiết bị thật 100%!",
        "en": "🚀 Stuck in the 14-day closed testing requirement? Visit te2sr.com in bio for guaranteed 12-20 real device testing!",
        "de": "🚀 Stecken Sie im 14-Tage-Test fest? Besuchen Sie te2sr.com im Bio-Link für garantierte Tests auf echten Geräten!",
        "ja": "🚀 14日間のクローズドテストにお困りですか？プロフィールのte2sr.comで実機テストを即日開始！",
        "fr": "🚀 Bloqué par le test fermé de 14 jours? Visitez te2sr.com en bio pour tester sur de vrais appareils!",
        "es": "🚀 ¿Atascado en la prueba de 14 días? ¡Visita te2sr.com en bio para pruebas garantizadas en dispositivos reales!",
    }.get(lang, "Visit te2sr.com in bio!")
    
    caption = (
        f"{badge} {title}\n\n"
        f"• {sub}\n"
        f"• 14/14 Days Closed Testing Pass Guarantee\n"
        f"• 100% Real Physical Devices\n\n"
        f"{cta_text}\n\n"
        f"{tags}"
    )
    
    return {
        "video_file": str(video_path),
        "story": story_key,
        "lang": lang,
        "lang_name": VOICE_MAP.get(lang, {}).get("lang_name", lang),
        "duration_seconds": round(duration, 1),
        "post_title": clean_title,
        "post_caption": caption,
        "hashtags": tags
    }

def main():
    parser = argparse.ArgumentParser(description="Te2sr Multilingual Video Generation CLI")
    parser.add_argument("--scan", action="store_true", help="Scan repository for markdown scripts and media assets")
    parser.add_argument("--script", default="showcase", help="Storyboard key (showcase, clock_trap, all)")
    parser.add_argument("--lang", default="vi,en,de,ja", help="Comma-separated language codes (vi,en,de,ja,fr,es,all)")
    parser.add_argument("--output-dir", default=str(VIDEOS_DIR), help="Output directory for MP4 videos")
    args = parser.parse_args()
    
    if args.scan:
        print("=== TE2SR ASSET SCANNER ===")
        scripts = scan_markdown_scripts()
        print(f"Discovered {len(scripts)} Markdown Scripts:")
        for k, v in scripts.items():
            print(f"  - [{k}] {v['title']}")
        assets = scan_media_assets()
        print(f"Discovered {len(assets['mockups'])} Mockups, {len(assets['proof_images'])} Proof Images.")
        return
        
    # Determine languages
    if args.lang == "all":
        target_langs = get_available_languages()
    else:
        target_langs = [l.strip() for l in args.lang.split(",") if l.strip()]
        
    # Determine scripts
    if args.script == "all":
        target_scripts = list(STORYBOARDS.keys())
    else:
        target_scripts = [s.strip() for s in args.script.split(",") if s.strip()]
        
    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    
    all_metadata = []
    print("\n" + "="*60)
    print("🚀 TE2SR MULTILINGUAL VIDEO GENERATOR PIPELINE")
    print(f"Target Scripts: {target_scripts}")
    print(f"Target Languages: {target_langs}")
    print(f"Output Directory: {out_dir}")
    print("="*60)
    
    for s_key in target_scripts:
        for l_code in target_langs:
            if l_code not in VOICE_MAP:
                print(f"Skipping unknown language code: {l_code}")
                continue
            v_path, dur = render_storyboard_video(story_key=s_key, lang=l_code, output_dir=out_dir)
            meta = generate_social_metadata(s_key, l_code, v_path, dur)
            all_metadata.append(meta)
            
    # Save metadata JSON and Markdown catalog
    meta_json_path = out_dir / "videos_catalog.json"
    with open(meta_json_path, "w", encoding="utf-8") as f:
        json.dump(all_metadata, f, indent=2, ensure_ascii=False)
        
    meta_md_path = out_dir / "VIDEOS_CATALOG.md"
    with open(meta_md_path, "w", encoding="utf-8") as f:
        f.write("# 📱 Te2sr.com Video Catalog & Social Posting Kit\n\n")
        f.write("> **Format:** 9:16 Vertical (1080x1920) | **Platforms:** TikTok (@te2sr.com), YouTube Shorts, Instagram Reels\n\n")
        f.write("---\n\n")
        for m in all_metadata:
            f.write(f"## 🎬 [{m['lang'].upper()} - {m['lang_name']}] {m['post_title']}\n\n")
            f.write(f"- **Video Path:** `{m['video_file']}`\n")
            f.write(f"- **Duration:** `{m['duration_seconds']}s`\n")
            f.write(f"- **Hashtags:** `{m['hashtags']}`\n\n")
            f.write("### 📝 Nội Dung Bài Đăng (Copy & Paste Caption):\n")
            f.write("```text\n")
            f.write(m['post_caption'] + "\n")
            f.write("```\n\n")
            f.write("---\n\n")
            
    print(f"\n🎉 ALL VIDEOS GENERATED SUCCESSFULLY!")
    print(f"Metadata catalog saved to: {meta_md_path}")

if __name__ == "__main__":
    main()
