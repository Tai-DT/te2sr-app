#!/usr/bin/env python3
"""
TE2SR Reddit Official Poster (Cách 2 - Official API - 0% Ban)
Thư viện: praw (Python Reddit API Wrapper)

Cách dùng:
    .venv/bin/python scripts/social/reddit_official.py --sub AndroidClosedTesting --title "Tiêu đề" --image "/duong/dan/anh.png"
"""

import argparse
import os
import sys
import praw

def load_env(env_path):
    if not os.path.exists(env_path):
        return
    with open(env_path, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

# Nạp .env
load_env(os.path.expanduser('/Volumes/SecondaryDisk/Kai-dev/te2sr-app/.env.local'))
load_env(os.path.expanduser('/Volumes/SecondaryDisk/Kai-dev/te2sr-app/.env'))

CLIENT_ID = os.environ.get('REDDIT_CLIENT_ID')
CLIENT_SECRET = os.environ.get('REDDIT_CLIENT_SECRET')
USER_AGENT = os.environ.get('REDDIT_USER_AGENT', 'te2sr-app:v1.0 (by /u/te2sr)')
USERNAME = os.environ.get('REDDIT_USERNAME')
PASSWORD = os.environ.get('REDDIT_PASSWORD')

DEFAULT_IMAGE = '/Volumes/SecondaryDisk/Kai-dev/te2sr-app/public/blog/01-playconsole-du-3-dieu-kien.jpg'
DEFAULT_TITLE = 'Finally unlocked Production Access! 4 traps that reset your 14-day closed testing clock'

def main():
    parser = argparse.ArgumentParser(description="Post image to Reddit using Official API")
    parser.add_argument("--sub", default="AndroidClosedTesting", help="Subreddit name (without r/)")
    parser.add_argument("--title", default=DEFAULT_TITLE, help="Post title")
    parser.add_argument("--image", default=DEFAULT_IMAGE, help="Local image path")
    args = parser.parse_args()

    if not CLIENT_ID or not CLIENT_SECRET or not USERNAME or not PASSWORD:
        print("""
❌ Thiếu cấu hình Reddit API trong .env!
Vui lòng thêm vào file .env hoặc .env.local:
    REDDIT_CLIENT_ID=your_client_id
    REDDIT_CLIENT_SECRET=your_client_secret
    REDDIT_USERNAME=your_username
    REDDIT_PASSWORD=your_password

👉 Lấy Client ID & Secret miễn phí trong 1 phút tại: https://www.reddit.com/prefs/apps
(Chọn "create another app...", chọn loại "script", redirect uri điền: http://localhost:8080)
""", file=sys.stderr)
        sys.exit(1)

    if not os.path.exists(args.image):
        print(f"❌ Không tìm thấy file ảnh: {args.image}", file=sys.stderr)
        sys.exit(1)

    print(f"🚀 [Reddit Official API] Đang xác thực tài khoản /u/{USERNAME}...")
    reddit = praw.Reddit(
        client_id=CLIENT_ID,
        client_secret=CLIENT_SECRET,
        user_agent=USER_AGENT,
        username=USERNAME,
        password=PASSWORD
    )

    print(f"📤 Đang đăng ảnh '{os.path.basename(args.image)}' lên r/{args.sub}...")
    sub = reddit.subreddit(args.sub)
    submission = sub.submit_image(
        title=args.title,
        image_path=args.image
    )

    print(f"🎉 ĐÃ ĐĂNG BÀI THÀNH CÔNG LÊN REDDIT!")
    print(f"👉 Link bài viết: https://reddit.com{submission.permalink}")

if __name__ == '__main__':
    main()
