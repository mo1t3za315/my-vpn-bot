#!/data/data/com.termux/files/usr/bin/bash
PORT=8080
REPO_DIR="$HOME/my-vpn-bot"
BRANCH="vibe/ai-builder-6cf176"
SITE_DIR="$REPO_DIR/ai-builder"

command -v git >/dev/null 2>&1 || { echo "❌ git نصب نیست. بزن: pkg install git python -y"; exit 1; }
command -v python >/dev/null 2>&1 || { echo "❌ python نصب نیست. بزن: pkg install git python -y"; exit 1; }

if [ ! -d "$SITE_DIR" ]; then
  echo "📥 در حال دانلود پروژه…"
  git clone --depth 1 -b "$BRANCH" https://github.com/mo1t3za315/my-vpn-bot "$REPO_DIR" \
    || { echo "❌ دانلود ناموفق بود؛ اینترنت را چک کن."; exit 1; }
fi

IP=$(ifconfig 2>/dev/null | awk '/inet /{sub("addr:","",$2); if ($2 !~ /^127\./) {print $2; exit}}')
if [ -z "$IP" ] && command -v ip >/dev/null 2>&1; then
  IP=$(ip -4 addr show scope global 2>/dev/null | awk '/inet /{split($2,a,"/"); print a[1]; exit}')
fi

if [ -n "$IP" ]; then
  URL="http://$IP:$PORT"
else
  URL="http://localhost:$PORT"
fi

pkill -f "http.server ${PORT}" 2>/dev/null
sleep 1

if command -v termux-clipboard-set >/dev/null 2>&1; then
  termux-clipboard-set "$URL" && COPIED=1
fi

cd "$SITE_DIR" || exit 1

echo ""
echo "======================================"
echo "  ⚡ AI Builder روشن شد ✅"
echo ""
echo "  📱 لینک:  $URL"
if [ -n "$COPIED" ]; then
  echo "  📋 لینک در کلیپ‌بورد کپی شد"
else
  echo "  💡 برای کپی خودکار لینک بزن:"
  echo "     pkg install termux-api"
  echo "     (و اپ Termux:API را هم نصب کن)"
fi
echo ""
echo "  🛑 خاموش کردن: Ctrl+C"
echo "======================================"
echo ""

python -m http.server "$PORT"
