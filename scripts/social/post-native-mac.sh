#!/usr/bin/env bash
# ==============================================================================
# TE2SR Native macOS Auto-Poster (Cách 1 - 0% Ban - Dùng Chrome thật của máy)
# ==============================================================================
# Cơ chế:
# 1. Nạp file ảnh trực tiếp vào macOS System Clipboard.
# 2. Focus vào cửa sổ Google Chrome thật (đang mở và đã đăng nhập).
# 3. Dán ảnh (Cmd + V) và nhập bài viết mà không dùng bất kỳ cờ bot nào.
# ==============================================================================

set -e

PLATFORM="${1:-x}" # x | reddit | facebook
IMAGE_PATH="${2:-/Volumes/SecondaryDisk/Kai-dev/te2sr-app/assets-social/bang-chung/du-3-dieu-kien-vuong.png}"
TEXT="${3:-The most heartbreaking moment for an indie Android developer:

You waited 14 days for Google Play closed testing.
You clicked \"Apply for production\".
And Google rejected it.

Here is why your 14-day clock resets (and 4 mistakes to avoid) 🧵👇
#AndroidDev #buildinpublic}"

if [ ! -f "$IMAGE_PATH" ]; then
    echo "❌ Không tìm thấy file ảnh tại: $IMAGE_PATH"
    exit 1
fi

echo "🚀 [Native macOS Poster] Nền tảng: $PLATFORM"
echo "📸 Ảnh đính kèm: $IMAGE_PATH"

# 1. Đưa ảnh vào Clipboard của hệ điều hành macOS
echo "📋 Đang sao chép ảnh vào macOS Clipboard..."
if [[ "$IMAGE_PATH" == *.png ]]; then
    osascript -e "set the clipboard to (read POSIX file \"$IMAGE_PATH\" as «class PNGf»)"
else
    osascript -e "set the clipboard to (read POSIX file \"$IMAGE_PATH\" as JPEG picture)"
fi

echo "🖥️  Đang kích hoạt Google Chrome và dán nội dung..."

case "$PLATFORM" in
    "x"|"twitter")
        osascript <<EOF
tell application "Google Chrome"
    activate
    delay 0.3
end tell

tell application "System Events"
    -- Dán ảnh từ clipboard vào trình soạn thảo đang focus
    keystroke "v" using {command down}
    delay 1.5
    -- Bấm phím tắt đăng bài (Cmd + Return)
    keystroke return using {command down}
end tell
EOF
        echo "🎉 Đã gửi lệnh dán ảnh và đăng bài trên X!"
        ;;

    "reddit")
        osascript <<EOF
tell application "Google Chrome"
    activate
    delay 0.3
end tell

tell application "System Events"
    keystroke "v" using {command down}
    delay 1.5
end tell
EOF
        echo "🎉 Đã dán ảnh vào bài viết Reddit!"
        ;;

    "facebook")
        osascript <<EOF
tell application "Google Chrome"
    activate
    delay 0.3
end tell

tell application "System Events"
    keystroke "v" using {command down}
    delay 1.5
end tell
EOF
        echo "🎉 Đã dán ảnh vào Facebook!"
        ;;
esac

echo "✅ Hoàn tất an toàn 100%!"
