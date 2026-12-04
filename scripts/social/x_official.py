#!/usr/bin/env python3
"""
TE2SR X (Twitter) Official Poster (Cách 2 - Official API v2 - 0% Ban)
Sử dụng: Twitter API v2 + v1.1 Media Upload (Official Free Tier)

Cách dùng:
    .venv/bin/python scripts/social/x_official.py --text "Nội dung" --image "/duong/dan/anh.png"
"""

import argparse
import os
import sys
import requests
from requests_oauthlib import OAuth1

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

API_KEY = os.environ.get('X_API_KEY')
API_SECRET = os.environ.get('X_API_SECRET')
ACCESS_TOKEN = os.environ.get('X_ACCESS_TOKEN')
ACCESS_TOKEN_SECRET = os.environ.get('X_ACCESS_TOKEN_SECRET')

DEFAULT_IMAGE = '/Volumes/SecondaryDisk/Kai-dev/te2sr-app/assets-social/bang-chung/du-3-dieu-kien-vuong.png'
DEFAULT_TEXT = """The most heartbreaking moment for an indie Android developer:

You waited 14 days for Google Play closed testing.
You clicked "Apply for production".
And Google rejected it.

Here is why your 14-day clock resets (and 4 mistakes to avoid) 🧵👇
#AndroidDev #buildinpublic"""

def main():
    parser = argparse.ArgumentParser(description="Post tweet with image using Official X API v2")
    parser.add_argument("--text", default=DEFAULT_TEXT, help="Tweet text")
    parser.add_argument("--image", default=DEFAULT_IMAGE, help="Path to image file")
    args = parser.parse_args()

    if not API_KEY or not API_SECRET or not ACCESS_TOKEN or not ACCESS_TOKEN_SECRET:
        print("""
❌ Thiếu cấu hình X Official API trong .env!
Vui lòng thêm vào file .env hoặc .env.local:
    X_API_KEY=your_api_key
    X_API_SECRET=your_api_secret
    X_ACCESS_TOKEN=your_access_token
    X_ACCESS_TOKEN_SECRET=your_access_token_secret

👉 Lấy API Keys miễn phí tại: https://developer.x.com/en/portal/dashboard
""", file=sys.stderr)
        sys.exit(1)

    auth = OAuth1(API_KEY, API_SECRET, ACCESS_TOKEN, ACCESS_TOKEN_SECRET)

    # 1. Upload ảnh qua Twitter Media Upload API (v1.1)
    media_id = None
    if args.image and os.path.exists(args.image):
        print(f"📤 [X Official API] Đang upload ảnh: {args.image} ...")
        upload_url = "https://upload.twitter.com/1.1/media/upload.json"
        with open(args.image, "rb") as img_file:
            files = {"media": img_file}
            res = requests.post(upload_url, auth=auth, files=files)
            if res.status_code == 200:
                media_id = res.json()["media_id_string"]
                print(f"✅ Upload ảnh thành công! Media ID: {media_id}")
            else:
                print(f"⚠️ Lỗi upload ảnh ({res.status_code}): {res.text}", file=sys.stderr)

    # 2. Tạo tweet qua Twitter API v2
    print("🚀 [X Official API] Đang gửi bài tweet...")
    tweet_url = "https://api.twitter.com/2/tweets"
    payload = {"text": args.text}
    if media_id:
        payload["media"] = {"media_ids": [media_id]}

    headers = {"Content-Type": "application/json"}
    res = requests.post(tweet_url, auth=auth, json=payload, headers=headers)
    if res.status_code in [200, 201]:
        tweet_data = res.json()["data"]
        print(f"🎉 ĐÃ ĐĂNG BÀI THÀNH CÔNG LÊN 𝕏!")
        print(f"👉 Link tweet: https://x.com/i/status/{tweet_data['id']}")
    else:
        print(f"❌ Lỗi đăng tweet ({res.status_code}): {res.text}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    main()
