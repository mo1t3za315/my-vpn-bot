#!/data/data/com.termux/files/usr/bin/bash
SHORTCUTS="$HOME/.shortcuts"
SRC="$(cd "$(dirname "$0")" && pwd)/mo1t3za-conf.sh"

mkdir -p "$SHORTCUTS"
cp "$SRC" "$SHORTCUTS/mo1t3za-conf.sh"
chmod +x "$SHORTCUTS/mo1t3za-conf.sh"
chmod 700 "$SHORTCUTS"

echo "✅ میان‌بر «mo1t3za-conf» در ~/.shortcuts نصب شد."
echo ""
echo "مرحله بعد:"
echo "  ۱. ویجت Termux را رفرش کن (یا دوباره اضافه کن)."
echo "  ۲. روی «mo1t3za-conf» بزن تا سایت روشن شود (پورت 8090)."
echo ""
if command -v termux-clipboard-set >/dev/null 2>&1; then
  echo "📋 کپی کلیپ‌بورد فعال است."
else
  echo "💡 برای کپی خودکار لینک بزن: pkg install termux-api"
  echo "   و اپ «Termux:API» را هم از F-Droid نصب کن."
fi
