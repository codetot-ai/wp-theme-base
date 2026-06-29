#!/usr/bin/env bash
set -euo pipefail

# WP Theme Base — Setup Script
# Replaces all generic placeholders with your project-specific values.
# Run once after cloning, then this script self-deletes.
#
# Usage:
#   Interactive:     bash setup.sh
#   Non-interactive: bash setup.sh --slug my-theme --name "My Theme"
#   Dry run:         bash setup.sh --slug my-theme --dry-run
#
# Options:
#   --name NAME          Theme display name (e.g. "Client Theme")
#   --slug SLUG          Text domain and function prefix (e.g. client-theme)
#   --namespace NS       PHP namespace prefix (e.g. ClientTheme)
#   --url URL            Local dev URL (e.g. http://client.test)
#   --author AUTHOR      Author name (e.g. "Your Name")
#   --email EMAIL        Author email (e.g. dev@example.com)
#   --composer PKG       Composer package name (e.g. your-org/client-theme)
#   --dry-run            Show what would change without modifying files
#   --yes, -y            Skip confirmation prompt

# --- Defaults ---
THEME_NAME=""
THEME_SLUG=""
THEME_NAMESPACE=""
DEV_URL=""
AUTHOR_NAME=""
AUTHOR_EMAIL=""
COMPOSER_NAME=""
DRY_RUN=false
AUTO_YES=false

# --- Parse CLI arguments ---
while [[ $# -gt 0 ]]; do
	case "$1" in
		--name)       THEME_NAME="$2"; shift 2 ;;
		--slug)       THEME_SLUG="$2"; shift 2 ;;
		--namespace)  THEME_NAMESPACE="$2"; shift 2 ;;
		--url)        DEV_URL="$2"; shift 2 ;;
		--author)     AUTHOR_NAME="$2"; shift 2 ;;
		--email)      AUTHOR_EMAIL="$2"; shift 2 ;;
		--composer)   COMPOSER_NAME="$2"; shift 2 ;;
		--dry-run)    DRY_RUN=true; shift ;;
		--yes|-y)     AUTO_YES=true; shift ;;
		-*)           echo "Unknown option: $1"; exit 1 ;;
		*)            echo "Unknown argument: $1"; exit 1 ;;
	esac
done

echo "=== WP Theme Base Setup ==="
echo ""

# --- Interactive prompts (only for missing values) ---
if [[ -z "$THEME_SLUG" ]]; then
	read -rp "Theme slug / text domain (e.g. client-theme): " THEME_SLUG
fi

if [[ -z "$THEME_NAME" ]]; then
	# Default: titlecase from slug
	DEFAULT_NAME=$(echo "$THEME_SLUG" | sed 's/-/ /g' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) substr($i,2)}1')
	read -rp "Theme name [$DEFAULT_NAME]: " THEME_NAME
	THEME_NAME="${THEME_NAME:-$DEFAULT_NAME}"
fi

if [[ -z "$THEME_NAMESPACE" ]]; then
	# Default: PascalCase from slug
	DEFAULT_NS=$(echo "$THEME_SLUG" | sed 's/-/ /g' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) substr($i,2)}1' | tr -d ' ')
	read -rp "PHP namespace prefix [$DEFAULT_NS]: " THEME_NAMESPACE
	THEME_NAMESPACE="${THEME_NAMESPACE:-$DEFAULT_NS}"
fi

if [[ -z "$DEV_URL" ]]; then
	DEFAULT_URL="http://${THEME_SLUG}.test"
	read -rp "Local dev URL [$DEFAULT_URL]: " DEV_URL
	DEV_URL="${DEV_URL:-$DEFAULT_URL}"
fi

if [[ -z "$AUTHOR_NAME" ]]; then
	read -rp "Author name [CODE TOT]: " AUTHOR_NAME
	AUTHOR_NAME="${AUTHOR_NAME:-CODE TOT}"
fi

if [[ -z "$AUTHOR_EMAIL" ]]; then
	read -rp "Author email [tech@codetot.com]: " AUTHOR_EMAIL
	AUTHOR_EMAIL="${AUTHOR_EMAIL:-tech@codetot.com}"
fi

if [[ -z "$COMPOSER_NAME" ]]; then
	DEFAULT_COMPOSER="codetot-ai/${THEME_SLUG}"
	read -rp "Composer package name [$DEFAULT_COMPOSER]: " COMPOSER_NAME
	COMPOSER_NAME="${COMPOSER_NAME:-$DEFAULT_COMPOSER}"
fi

# --- Validate ---
if [[ "$THEME_SLUG" =~ [[:space:]] ]]; then
	echo "Error: Theme slug must not contain spaces."
	exit 1
fi

if [[ "$THEME_NAMESPACE" =~ [[:space:]] ]]; then
	echo "Error: Namespace must not contain spaces."
	exit 1
fi

if [[ ! "$THEME_SLUG" =~ ^[a-z0-9-]+$ ]]; then
	echo "Error: Theme slug must be lowercase alphanumeric with hyphens only."
	exit 1
fi

# --- Old values ---
OLD_SLUG="codetot"
OLD_NAMESPACE="Codetot"
OLD_THEME_NAME="WP Theme Base"
OLD_DEV_URL="http://localhost:10086/"
OLD_COMPOSER="codetot-ai/wp-theme-base"
OLD_AUTHOR_EMAIL="tech@codetot.com"

# Derive uppercase constant prefix from slug (hyphens → underscores)
THEME_FUNC_PREFIX=$(echo "$THEME_SLUG" | tr '-' '_')
THEME_UPPER=$(echo "$THEME_FUNC_PREFIX" | tr '[:lower:]' '[:upper:]')

# --- Show summary ---
echo ""
echo "Will replace:"
echo "  Theme name:         $OLD_THEME_NAME -> $THEME_NAME"
echo "  Text domain/prefix: $OLD_SLUG -> $THEME_SLUG"
echo "  Function prefix:    ${OLD_SLUG}_ -> ${THEME_FUNC_PREFIX}_"
echo "  Constants:          CODETOT_ -> ${THEME_UPPER}_"
echo "  Namespace:          $OLD_NAMESPACE -> $THEME_NAMESPACE"
echo "  Dev URL:            $OLD_DEV_URL -> $DEV_URL"
echo "  Author:             CODE TOT -> $AUTHOR_NAME"
echo "  Author email:       $OLD_AUTHOR_EMAIL -> $AUTHOR_EMAIL"
echo "  Composer:           $OLD_COMPOSER -> $COMPOSER_NAME"
echo ""

if $DRY_RUN; then
	echo "[DRY RUN] No files were modified."
	exit 0
fi

if ! $AUTO_YES; then
	read -rp "Continue? (y/N): " CONFIRM
	if [[ "$CONFIRM" != "y" && "$CONFIRM" != "Y" ]]; then
		echo "Aborted."
		exit 1
	fi
fi

echo ""

# ============================================================
# STEP 1: Replace in PHP files
# ============================================================
echo "[1/6] Replacing in PHP files..."

# Order matters: asset handles first, then text domain, to avoid double-replacement.
find . -name "*.php" \
	-not -path "*/vendor/*" \
	-not -path "*/node_modules/*" \
	-print0 | xargs -0 perl -pi -e "
	s/'codetot-/'${THEME_SLUG}-/g;
"

find . -name "*.php" \
	-not -path "*/vendor/*" \
	-not -path "*/node_modules/*" \
	-print0 | xargs -0 perl -pi -e "
	s/Codetot\\\\Theme/${THEME_NAMESPACE}\\\\Theme/g;
	s/\\bCodetot\\b/${THEME_NAMESPACE}/g;
	s/\\bCODETOT_/${THEME_UPPER}_/g;
	s/\\bcodetot_/${THEME_FUNC_PREFIX}_/g;
	s/'codetot'/'${THEME_SLUG}'/g;
	s/\"codetot\"/\"${THEME_SLUG}\"/g;
	s/\@package codetot/\@package ${THEME_SLUG}/g;
	s/\@author codetot/\@author ${THEME_SLUG}/g;
"

# ============================================================
# STEP 2: Replace in style.css
# ============================================================
echo "[2/6] Replacing in style.css..."
perl -pi -e "
	s/Theme Name: WP Theme Base/Theme Name: ${THEME_NAME}/;
	s/Text Domain: codetot/Text Domain: ${THEME_SLUG}/;
	s/Author: CODE TOT/Author: ${AUTHOR_NAME}/;
	s|Author URI: https://codetot.com|Author URI: https://${THEME_SLUG}.com|;
" style.css

# ============================================================
# STEP 3: Replace in phpcs.xml
# ============================================================
echo "[3/6] Replacing in phpcs.xml..."
perl -pi -e "
	s/<element value=\"codetot\"\\/>/<element value=\"${THEME_SLUG}\"\\/>/g;
	s/WP Theme Base/${THEME_NAME}/g;
	s/codetot_get_svg_icon/${THEME_FUNC_PREFIX}_get_svg_icon/g;
" phpcs.xml

# ============================================================
# STEP 4: Replace in composer.json
# ============================================================
echo "[4/6] Replacing in composer.json..."
perl -pi -e "
	s|\"codetot-ai/wp-theme-base\"|\"${COMPOSER_NAME}\"|;
	s/WordPress Theme Base[^\"]*/${THEME_NAME}/;
	s|\"name\": \"CODE TOT\"|\"name\": \"${AUTHOR_NAME}\"|;
	s|tech@codetot.com|${AUTHOR_EMAIL}|g;
	s|https://codetot.com|${DEV_URL%/}/|;
" composer.json

# ============================================================
# STEP 5: Replace in package.json and other config files
# ============================================================
echo "[5/6] Replacing in package.json..."
perl -pi -e "
	s|\"name\": \"wp-theme-base\"|\"name\": \"${THEME_SLUG}\"|;
	s|codetot-ai/wp-theme-base|${COMPOSER_NAME}|;
	s|\"name\": \"CODE TOT\"|\"name\": \"${AUTHOR_NAME}\"|;
	s|tech@codetot.com|${AUTHOR_EMAIL}|;
	s|https://codetot.com|${DEV_URL%/}/|;
" package.json

echo "Replacing in README.md..."
if [ -f README.md ]; then
	perl -pi -e "
		s|codetot-ai/wp-theme-base|${COMPOSER_NAME}|g;
		s|Text domain / prefix \(codetot\)|Text domain / prefix (${THEME_SLUG})|g;
		s|codetot-ai/wp-theme-base|${COMPOSER_NAME}|g;
		s|WP Theme Base|${THEME_NAME}|g;
		s|https://codetot.com|${DEV_URL%/}/|g;
	" README.md
fi

# ============================================================
# STEP 6: Verification
# ============================================================
echo "[6/6] Verifying... Checking for remaining 'codetot' references..."
echo ""
REMAINING=$(find . \
	-not -path "*/node_modules/*" \
	-not -path "*/vendor/*" \
	-not -path "*/.git/*" \
	-not -path "*/assets/dist/*" \
	-not -path "*/assets/css/*" \
	-not -path "*/assets/js/*" \
	-not -name "package-lock.json" \
	-not -name "composer.lock" \
	\( -name "*.php" -o -name "*.css" -o -name "*.js" -o -name "*.json" -o -name "*.xml" -o -name "*.md" \) \
	-print0 2>/dev/null | xargs -0 grep -l "codetot" 2>/dev/null || true)

if [ -n "$REMAINING" ]; then
	echo "WARNING: The following files still contain 'codetot' references:"
	echo "$REMAINING" | sed 's/^/  /'
	echo ""
	echo "Review and update manually if needed."
else
	echo "All 'codetot' references have been replaced. ✓"
fi

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Next steps:"
echo "  1. composer install"
echo "  2. npm install && npm run build"
echo "  3. Verify: npm run validate"
echo "  4. git init && git add -A && git commit -m 'Initial ${THEME_NAME} theme'"
echo ""

# Self-delete
rm -- "$0"
