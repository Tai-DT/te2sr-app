#!/bin/bash
# Backup Chrome profile of Te2sr
BACKUP_DIR="$HOME/.chrome-mcp-profile-backup"
echo "📦 Đang sao lưu Profile Te2sr từ ~/.chrome-mcp-profile sang $BACKUP_DIR..."
mkdir -p "$BACKUP_DIR"
rsync -a --delete \
  --exclude="Singleton*" \
  --exclude="Safe Browsing" \
  --exclude="*Cache*" \
  --exclude="*.pma" \
  --exclude="*.log" \
  "$HOME/.chrome-mcp-profile/" "$BACKUP_DIR/"
echo "✅ Đã sao lưu an toàn Profile Chrome Te2sr!"
