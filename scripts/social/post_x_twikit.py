#!/usr/bin/env python3
"""
TE2SR Social Auto-Poster using Twikit (Headless API - No Browser UI Needed)
GitHub: https://github.com/d60/twikit

Cách dùng:
    .venv/bin/python scripts/social/post_x_twikit.py --text "Nội dung" --image "/duong/dan/anh.png"
"""

import asyncio
import argparse
import os
import sys
from twikit import Client

COOKIE_FILE = os.path.expanduser('~/.config/te2sr_twitter_cookies.json')
DEFAULT_IMAGE = '/Volumes/SecondaryDisk/Kai-dev/te2sr-app/assets-social/bang-chung/du-3-dieu-kien-vuong.png'
DEFAULT_TEXT = """The most heartbreaking moment for an indie Android developer:

You waited 14 days for Google Play closed testing.
You clicked "Apply for production".
And Google rejected it.

Here is why your 14-day clock resets (and 4 mistakes to avoid) 🧵👇
#AndroidDev #buildinpublic"""

async def main():
    parser = argparse.ArgumentParser(description="Auto post tweet with image using Twikit")
    parser.add_argument("--text", default=DEFAULT_TEXT, help="Tweet text")
    parser.add_argument("--image", default=DEFAULT_IMAGE, help="Path to image file")
    parser.add_argument("--auth-token", help="Twitter auth_token cookie value")
    parser.add_argument("--ct0", help="Twitter ct0 (csrf) cookie value")
    args = parser.parse_args()

    if not os.path.exists(args.image):
        print(f"❌ Không tìm thấy file ảnh: {args.image}", file=sys.stderr)
        sys.exit(1)

    client = Client('en-US')

    # Nạp cookie nếu có
    if os.path.exists(COOKIE_FILE):
        print(f"🔑 Đang nạp cookie từ {COOKIE_FILE}...")
        client.load_cookies(COOKIE_FILE)
    elif args.auth_token and args.ct0:
        client.set_cookies({
            'auth_token': args.auth_token,
            'ct0': args.ct0
        })
        os.makedirs(os.path.dirname(COOKIE_FILE), exist_ok=True)
        client.save_cookies(COOKIE_FILE)
        print("💾 Đã lưu cookie để dùng cho các lần sau.")
    else:
        print("""
⚠️  Chưa cấu hình Cookie xác thực cho Twikit!
Bạn chỉ cần truyền cookie 1 lần duy nhất từ trình duyệt:
    .venv/bin/python scripts/social/post_x_twikit.py --auth-token "YOUR_AUTH_TOKEN" --ct0 "YOUR_CT0"
Sau đó các lần tiếp theo script sẽ tự động đăng mà không cần tham số này.
""")
        sys.exit(1)

    print(f"📤 Đang upload ảnh lên X: {args.image} ...")
    media_id = await client.upload_media(args.image)
    print(f"✅ Ảnh đã upload thành công! Media ID: {media_id}")

    print("🚀 Đang gửi tweet...")
    tweet = await client.create_tweet(
        text=args.text,
        media_ids=[media_id]
    )
    print(f"🎉 ĐÃ ĐĂNG BÀI THÀNH CÔNG! Link: https://x.com/i/status/{tweet.id}")

if __name__ == '__main__':
    asyncio.run(main())
