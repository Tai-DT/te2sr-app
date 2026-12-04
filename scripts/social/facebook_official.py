#!/usr/bin/env python3
"""
TE2SR Facebook Page Official Poster (Cách 2 - Meta Graph API - 0% Ban)
Sử dụng: Facebook Graph API v20.0 (Official Page Publishing)

Cách dùng:
    .venv/bin/python scripts/social/facebook_official.py --caption "Nội dung" --image "/duong/dan/anh.png"
"""

import argparse
import os
import sys
import requests

def load_env(env_path):
    if not os.path.exists(env_path):
        return
    with open(env_path, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

load_env('/Volumes/SecondaryDisk/Kai-dev/te2sr-app/.env.local')
load_env('/Volumes/SecondaryDisk/Kai-dev/te2sr-app/.env')

PAGE_ID = os.environ.get('FB_PAGE_ID', '61592332571131')
PAGE_ACCESS_TOKEN = os.environ.get('FB_PAGE_ACCESS_TOKEN')

DEFAULT_IMAGE = '/Volumes/SecondaryDisk/Kai-dev/te2sr-app/assets-social/bang-chung/du-3-dieu-kien-vuong.png'
DEFAULT_CAPTION = """TE2SR — Giải pháp vượt qua 14 ngày Closed Testing Google Play & App Store Review.
Cam kết 100% thiết bị thật, hoàn tiền nếu không được cấp quyền Production."""

def main():
    parser = argparse.ArgumentParser(description="Post photo to Facebook Page using Meta Graph API")
    parser.add_argument("--caption", default=DEFAULT_CAPTION, help="Post caption")
    parser.add_argument("--image", default=DEFAULT_IMAGE, help="Path to image file")
    args = parser.parse_args()

    if not PAGE_ACCESS_TOKEN:
        print("""
❌ Thiếu FB_PAGE_ACCESS_TOKEN trong .env!
Vui lòng thêm vào file .env hoặc .env.local:
    FB_PAGE_ID=61592332571131
    FB_PAGE_ACCESS_TOKEN=your_page_access_token

👉 Lấy Page Access Token chính thức tại: https://developers.facebook.com/tools/explorer/
""", file=sys.stderr)
        sys.exit(1)

    if not os.path.exists(args.image):
        print(f"❌ Không tìm thấy file ảnh: {args.image}", file=sys.stderr)
        sys.exit(1)

    print(f"📤 [Meta Graph API] Đang đăng ảnh lên Fanpage ID {PAGE_ID}...")
    url = f"https://graph.facebook.com/v20.0/{PAGE_ID}/photos"

    with open(args.image, 'rb') as img_file:
        files = {'source': img_file}
        data = {
            'caption': args.caption,
            'access_token': PAGE_ACCESS_TOKEN
        }
        res = requests.post(url, files=files, data=data)

    if res.status_code == 200:
        post_id = res.json().get('post_id') or res.json().get('id')
        print(f"🎉 ĐÃ ĐĂNG BÀI THÀNH CÔNG LÊN FACEBOOK PAGE!")
        print(f"👉 Post ID: {post_id}")
    else:
        print(f"❌ Lỗi đăng Facebook ({res.status_code}): {res.text}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    main()
