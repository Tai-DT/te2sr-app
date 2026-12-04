#!/usr/bin/env python3
"""
Te2sr Graphics & UI Overlay Generator - Polished Vector Edition
Renders high-DPI transparent 1080x1920 PNG graphics for short-form video overlays:
Glassmorphism cards, custom vector icons (checkmarks, badges), and brand lockups.
No emoji tofu boxes!
"""

import os
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
WIDTH = 1080
HEIGHT = 1920

def clean_text(text):
    """Strips out unicode emojis that might cause font rendering tofu boxes while preserving CJK."""
    if not text:
        return ""
    # Explicitly remove known decorative emojis
    unwanted = ["🚨", "📊", "⚠️", "🚀", "⏱️", "⏱", "🛡️", "🛡", "👉", "✔", "✓", "•", "✨", "🔥"]
    res = str(text)
    for u in unwanted:
        res = res.replace(u, "")
    # Also strip high surrogate emoji range (0x1F300 to 0x1FAFF) safely without touching CJK (0x3000 to 0x9FFF)
    filtered = []
    for ch in res:
        cp = ord(ch)
        if 0x1F300 <= cp <= 0x1FAFF or 0x2600 <= cp <= 0x27BF:
            continue
        filtered.append(ch)
    return "".join(filtered).strip()

def get_font(size=36, bold=False, lang="en"):
    """Selects the best system font for the given language and weight."""
    if lang == "ja":
        font_path = "/System/Library/Fonts/Hiragino Sans GB.ttc"
    else:
        if bold:
            font_path = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
        else:
            font_path = "/System/Library/Fonts/Supplemental/Arial.ttf"
            
    try:
        return ImageFont.truetype(font_path, size)
    except Exception:
        return ImageFont.load_default()

def draw_rounded_rect(draw, bbox, radius, fill=None, outline=None, width=1):
    """Draws a smooth rounded rectangle with optional fill and outline."""
    draw.rounded_rectangle(bbox, radius=radius, fill=fill, outline=outline, width=width)

def draw_vector_check(draw, cx, cy, radius=16, bg_color=(16, 185, 129, 255), check_color=(255, 255, 255, 255)):
    """Draws a crisp circular badge with a white vector checkmark."""
    # Circle
    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=bg_color)
    # Checkmark lines (scaled to radius)
    r = radius
    p1 = (cx - r * 0.45, cy)
    p2 = (cx - r * 0.1, cy + r * 0.4)
    p3 = (cx + r * 0.5, cy - r * 0.35)
    draw.line([p1, p2, p3], fill=check_color, width=max(2, int(r * 0.22)), joint="curve")

def draw_vector_star(draw, cx, cy, radius=14, color=(245, 158, 11, 255)):
    """Draws a small vector star/diamond badge."""
    draw.polygon([
        (cx, cy - radius),
        (cx + radius * 0.6, cy),
        (cx, cy + radius),
        (cx - radius * 0.6, cy)
    ], fill=color)

def create_scene_overlay(scene, lang="vi", scene_index=1, total_scenes=4, output_path=None):
    """
    Renders a 1080x1920 transparent PNG overlay for a video scene.
    Features:
      - Top Brand Header with Te2sr logo, verified badge, and progress pill.
      - Glassmorphism Caption Card with accent stripe, badge, headline, and vector bullets.
      - Bottom CTA Bar pointing to te2sr.com.
    """
    if output_path is None:
        raise ValueError("output_path must be specified")
        
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    
    # 1. Base transparent RGBA image
    im = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # 2. Extract and clean scene localized texts
    raw_badge = scene.get("badge", {}).get(lang, scene.get("badge", {}).get("en", "TE2SR"))
    raw_title = scene.get("title", {}).get(lang, scene.get("title", {}).get("en", "CLOSED TESTING"))
    raw_sub = scene.get("subtitle", {}).get(lang, scene.get("subtitle", {}).get("en", ""))
    
    badge_txt = clean_text(raw_badge)
    title_txt = clean_text(raw_title)
    sub_txt = clean_text(raw_sub)
    
    # Fonts
    font_brand = get_font(38, bold=True, lang=lang)
    font_badge = get_font(26, bold=True, lang=lang)
    font_title = get_font(46, bold=True, lang=lang)
    font_sub = get_font(30, bold=False, lang=lang)
    font_cta = get_font(32, bold=True, lang=lang)
    
    # ── A. TOP BRAND HEADER (Y: 120 - 210) ───────────────────────────────────
    header_y = 120
    # Header card background
    draw_rounded_rect(draw, (40, header_y, WIDTH - 40, header_y + 90), radius=24,
                      fill=(8, 14, 28, 225), outline=(46, 139, 255, 160), width=2)
    
    # Brand logo / text
    draw.text((70, header_y + 24), "TE2SR.COM", font=font_brand, fill=(255, 255, 255, 255))
    
    # Verified Blue Tick Badge
    tick_cx = 360
    tick_cy = header_y + 45
    draw_vector_check(draw, tick_cx, tick_cy, radius=16, bg_color=(37, 99, 235, 255))
    
    # Category tag
    tag_txt = "CLOSED TESTING" if lang != "vi" else "KIỂM THỬ 14 NGÀY"
    draw.text((400, header_y + 32), f"•  {tag_txt}", font=get_font(24, bold=False, lang=lang), fill=(148, 163, 184, 255))
    
    # Scene Step Counter Pill (Right side)
    counter_txt = f"{scene_index}/{total_scenes}"
    counter_bbox = (WIDTH - 170, header_y + 22, WIDTH - 70, header_y + 68)
    draw_rounded_rect(draw, counter_bbox, radius=16, fill=(30, 58, 138, 220), outline=(59, 130, 246, 180), width=1)
    draw.text((WIDTH - 145, header_y + 28), counter_txt, font=font_badge, fill=(147, 197, 253, 255))
    
    # ── B. MAIN GLASSMORPHISM CAPTION CARD (Y: 1330 - 1710) ─────────────────
    card_y1 = 1330
    card_y2 = 1715
    card_x1 = 50
    card_x2 = WIDTH - 50
    
    # Card background (Deep Navy with high opacity)
    draw_rounded_rect(draw, (card_x1, card_y1, card_x2, card_y2), radius=32,
                      fill=(7, 11, 25, 240), outline=(56, 189, 248, 210), width=3)
    
    # Left accent vertical glow bar (cyan to purple gradient simulated)
    bar_x = card_x1 + 14
    draw_rounded_rect(draw, (bar_x, card_y1 + 25, bar_x + 8, card_y2 - 25), radius=4,
                      fill=(56, 189, 248, 255))
    
    # Badge Pill inside card
    badge_w = len(badge_txt) * 16 + 50
    badge_x1 = card_x1 + 45
    badge_y1 = card_y1 + 32
    badge_x2 = badge_x1 + max(badge_w, 220)
    badge_y2 = badge_y1 + 46
    
    badge_bg = (220, 38, 38, 240) if "CẢNH BÁO" in badge_txt or "WARNING" in badge_txt or "WARNUNG" in badge_txt or "警告" in badge_txt else (37, 99, 235, 240)
    badge_border = (248, 113, 113, 255) if "CẢNH BÁO" in badge_txt or "WARNING" in badge_txt else (96, 165, 250, 255)
    
    draw_rounded_rect(draw, (badge_x1, badge_y1, badge_x2, badge_y2), radius=12,
                      fill=badge_bg, outline=badge_border, width=1)
    
    # Mini icon in badge
    draw_vector_star(draw, badge_x1 + 22, badge_y1 + 23, radius=8, color=(255, 255, 255, 255))
    draw.text((badge_x1 + 38, badge_y1 + 8), badge_txt, font=font_badge, fill=(255, 255, 255, 255))
    
    # Bold Main Headline (Handles space-separated and CJK scripts)
    max_line_width = card_x2 - card_x1 - 90
    lines = []
    if lang == "ja":
        curr = ""
        for ch in title_txt:
            if draw.textlength(curr + ch, font=font_title) > max_line_width:
                lines.append(curr)
                curr = ch
            else:
                curr += ch
        if curr:
            lines.append(curr)
    else:
        words = title_txt.split(" ")
        curr_line = []
        for w in words:
            curr_line.append(w)
            line_w = draw.textlength(" ".join(curr_line), font=font_title)
            if line_w > max_line_width:
                curr_line.pop()
                lines.append(" ".join(curr_line))
                curr_line = [w]
        if curr_line:
            lines.append(" ".join(curr_line))
        
    line_y = badge_y2 + 22
    for l in lines[:2]:
        draw.text((card_x1 + 45, line_y), l, font=font_title, fill=(240, 249, 255, 255))
        line_y += 56
        
    # Subtitle / Detail bullet items with vector checkmarks
    if sub_txt:
        sub_items = [s.strip() for s in sub_txt.split("•") if s.strip()]
        for s in sub_items:
            bullet_cy = line_y + 24
            # Draw vector green check badge
            draw_vector_check(draw, card_x1 + 60, bullet_cy, radius=13,
                              bg_color=(16, 185, 129, 255), check_color=(255, 255, 255, 255))
            draw.text((card_x1 + 88, line_y + 8), s, font=font_sub, fill=(186, 230, 253, 255))
            line_y += 46
            
    # ── C. BOTTOM FIXED CTA BANNER (Y: 1750 - 1845) ──────────────────────────
    cta_y = 1750
    cta_fill = (5, 150, 105, 245) if "cta" in scene.get("id", "") else (30, 58, 138, 235)
    cta_border = (52, 211, 153, 255) if "cta" in scene.get("id", "") else (96, 165, 250, 240)
    draw_rounded_rect(draw, (60, cta_y, WIDTH - 60, cta_y + 90), radius=24,
                      fill=cta_fill, outline=cta_border, width=2)
    
    cta_label = "te2sr.com • Link in Bio" if lang == "en" else (
        "te2sr.com • Link trên Bio" if lang == "vi" else (
            "te2sr.com • Link in der Bio" if lang == "de" else (
                "te2sr.com • プロフィールから" if lang == "ja" else (
                    "te2sr.com • Lien en Bio" if lang == "fr" else "te2sr.com • Enlace en Bio"
                )
            )
        )
    )
    
    # Vector pointer / arrow before CTA text
    cta_w = draw.textlength(cta_label, font=font_cta)
    start_x = (WIDTH - cta_w) / 2
    
    # Draw arrow icon
    arrow_x = start_x - 30
    arrow_y = cta_y + 45
    draw.polygon([
        (arrow_x - 8, arrow_y - 12),
        (arrow_x + 8, arrow_y),
        (arrow_x - 8, arrow_y + 12)
    ], fill=(255, 255, 255, 255))
    
    draw.text((start_x, cta_y + 24), cta_label, font=font_cta, fill=(255, 255, 255, 255))
    
    # Save PNG
    im.save(output_path, "PNG")
    return output_path

if __name__ == "__main__":
    from storyboards import get_storyboard
    sb = get_storyboard("showcase")
    test_out = "/tmp/test_overlay_polished.png"
    create_scene_overlay(sb["scenes"][0], lang="vi", scene_index=1, total_scenes=4, output_path=test_out)
    print("Polished overlay saved to:", test_out)
