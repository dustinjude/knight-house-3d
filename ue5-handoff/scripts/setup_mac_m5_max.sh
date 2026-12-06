#!/usr/bin/env bash
# Knight House — One-Command Mac M5 Max (128 GB) UE5 Handoff Installer
# Usage:
#   ./ue5-handoff/scripts/setup_mac_m5_max.sh /path/to/KnightHouseUE
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HANDOFF_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
UE_PROJECT_DIR="${1:-}"

echo "=== Knight House · Mac M5 Max UE5 Readiness Check ==="
echo "Arch: $(uname -m) · OS: $(uname -s)"
if command -v xcodebuild >/dev/null 2>&1; then
  echo "OK: Xcode ($(xcodebuild -version | head -n 1))"
else
  echo "NOTE: Install Xcode from the Mac App Store for UE5 C++ & iPhone 18 Pro Max Metal builds."
fi

if command -v claude >/dev/null 2>&1; then
  echo "OK: Claude Code CLI detected ($(claude --version 2>/dev/null || echo ready))"
else
  echo "NOTE: Install Claude Code with: npm install -g @anthropic-ai/claude-code"
fi

UE_FOUND=""
for ver in UE_5.8 UE_5.7 UE_5.6; do
  if [ -d "/Users/Shared/Epic Games/$ver" ]; then
    UE_FOUND="/Users/Shared/Epic Games/$ver"
    break
  fi
done
if [ -n "$UE_FOUND" ]; then
  echo "OK: Unreal Engine found at $UE_FOUND"
else
  echo "NOTE: Install Unreal Engine 5.7+ via Epic Games Launcher (enable MetaHuman Creator plugin)."
fi

if [ -n "$UE_PROJECT_DIR" ]; then
  SRC_DEST="$UE_PROJECT_DIR/Source/KnightHouseUE"
  if [ ! -d "$SRC_DEST" ]; then
    echo "Creating $SRC_DEST ..."
    mkdir -p "$SRC_DEST"
  fi
  cp "$HANDOFF_DIR"/cpp/*.h "$HANDOFF_DIR"/cpp/*.cpp "$SRC_DEST/"
  echo "OK: Copied all $(ls "$HANDOFF_DIR"/cpp/*.h "$HANDOFF_DIR"/cpp/*.cpp | wc -l | tr -d ' ') drop-in C++ files into $SRC_DEST"
  echo "Next inside Unreal Editor:"
  echo "  Tools -> Execute Python Script -> $HANDOFF_DIR/scripts/ue5_setup_knight_house.py"
else
  echo ""
  echo "Pass your UE5 project path to auto-install all C++ files:"
  echo "  ./ue5-handoff/scripts/setup_mac_m5_max.sh ~/Documents/Unreal\\ Projects/KnightHouseUE"
fi
