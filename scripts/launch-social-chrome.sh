#!/bin/bash
# Script khởi chạy Google Chrome kết nối sẵn tài khoản Mạng xã hội của Te2sr
# Cổng Debug: 9222
# Thư mục dữ liệu: ~/.chrome-mcp-profile

echo "🚀 Đang khởi động Google Chrome cho Te2sr Social Media Automation (port 9222)..."

if lsof -Pi :9222 -sTCP:LISTEN -t >/dev/null ; then
    echo "✅ Chrome trên cổng 9222 đã đang chạy sẵn!"
else
    /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
      --remote-debugging-port=9222 \
      --user-data-dir="$HOME/.chrome-mcp-profile" >/dev/null 2>&1 &
    sleep 2
    echo "✅ Đã mở Google Chrome với Profile Mạng xã hội Te2sr!"
fi
