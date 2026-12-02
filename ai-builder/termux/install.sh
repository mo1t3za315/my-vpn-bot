#!/data/data/com.termux/files/usr/bin/bash
SHORTCUTS="$HOME/.shortcuts"
SRC="$(cd "$(dirname "$0")" && pwd)/ai-builder.sh"

mkdir -p "$SHORTCUTS"
cp "$SRC" "$SHORTCUTS/AI-Builder.sh"
chmod +x "$SHORTCUTS/AI-Builder.sh"
chmod 700 "$SHORTCUTS"

echo "✅ میان‌بر «AI-Builder» در ~/.shortcuts نصب شد."
echo ""
echo "مرحله بعد:"
echo "  ۱. ویجت Termux را روی صفحه گوشی رفرش کن (یا ویجت را دوباره اضافه کن)."
echo "  ۲. روی «AI-Builder» بزن تا سایت روشن شود."
echo ""
if command -v termux-clipboard-set >/dev/null 2>&1; then
  echo "📋 کپی کلیپ‌بورد فعال است."
else
  echo "💡 برای کپی خودکار لینک در کلیپ‌بورد، یک بار بزن:"
  echo "     pkg install termux-api"
  echo "   و اپ «Termux:API» را هم از F-Droid نصب کن."
fi
