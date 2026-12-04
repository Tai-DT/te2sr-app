#!/usr/bin/env python3
"""
Te2sr Multilingual Video Engine - Repository & Asset Scanner
Scans markdown distribution scripts and social media assets to extract
video concepts, text hooks, proof images, and branding elements.
"""

import os
import re
import glob
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
DIST_DIR = ROOT_DIR / "distribution"
ASSETS_DIR = ROOT_DIR / "assets-social"
PUBLIC_DIR = ROOT_DIR / "public"

def scan_markdown_scripts():
    """Scans distribution directory for video scripts and markdown content."""
    scripts = {}
    
    # 1. Check tiktok-video-script-showcase.md
    showcase_path = DIST_DIR / "tiktok-video-script-showcase.md"
    if showcase_path.exists():
        with open(showcase_path, "r", encoding="utf-8") as f:
            content = f.read()
        scripts["showcase"] = {
            "file": str(showcase_path),
            "title": "Showcase Bằng Chứng App Lên Store",
            "content": content
        }
        
    # 2. Check video-scripts-shorts.md
    shorts_path = DIST_DIR / "video-scripts-shorts.md"
    if shorts_path.exists():
        with open(shorts_path, "r", encoding="utf-8") as f:
            content = f.read()
        scripts["shorts"] = {
            "file": str(shorts_path),
            "title": "3 Video Shorts / Reels / TikTok",
            "content": content
        }
        
    return scripts

def scan_media_assets():
    """Discovers high-res images, proof screenshots, and mockups."""
    assets = {
        "proof_images": [],
        "mockups": [],
        "brand_logos": [],
        "backgrounds": []
    }
    
    # Proof images in assets-social/bang-chung
    proof_dir = ASSETS_DIR / "bang-chung"
    if proof_dir.exists():
        for ext in ("*.png", "*.jpg", "*.jpeg"):
            for p in proof_dir.glob(ext):
                name = p.stem
                if "mockup" in name:
                    assets["mockups"].append(str(p))
                else:
                    assets["proof_images"].append(str(p))
                    
    # Public blog images
    blog_dir = PUBLIC_DIR / "blog"
    if blog_dir.exists():
        for ext in ("*.png", "*.jpg", "*.jpeg"):
            for p in blog_dir.glob(ext):
                assets["proof_images"].append(str(p))
                
    # Brand logos
    for d in [ASSETS_DIR / "tiktok", ASSETS_DIR / "linkedin"]:
        if d.exists():
            for p in d.glob("avatar*.*"):
                assets["brand_logos"].append(str(p))
            for p in d.glob("logo*.*"):
                assets["brand_logos"].append(str(p))
                
    # Backgrounds (1080x1920)
    tiktok_bg = ASSETS_DIR / "tiktok" / "bia-video-1080x1920.png"
    if tiktok_bg.exists():
        assets["backgrounds"].append(str(tiktok_bg))
        
    return assets

if __name__ == "__main__":
    print("=== TE2SR ASSET SCANNER ===")
    scripts = scan_markdown_scripts()
    print(f"Found {len(scripts)} markdown script documents:")
    for k, v in scripts.items():
        print(f"  - [{k}] {v['title']} ({v['file']})")
        
    assets = scan_media_assets()
    print("\nFound Media Assets:")
    print(f"  - Mockups: {len(assets['mockups'])}")
    for m in assets['mockups']:
        print(f"    * {m}")
    print(f"  - Proof Images: {len(assets['proof_images'])}")
    print(f"  - Logos: {len(assets['brand_logos'])}")
    print(f"  - Backgrounds: {len(assets['backgrounds'])}")
