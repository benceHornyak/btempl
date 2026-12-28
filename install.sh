#!/bin/sh
# btempl one-line installer
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/benceHornyak/btempl/main/install.sh | sh
#   curl -fsSL https://raw.githubusercontent.com/benceHornyak/btempl/main/install.sh | sh -s -- --version v0.1.0
#   curl -fsSL https://raw.githubusercontent.com/benceHornyak/btempl/main/install.sh | sh -s -- --from-source
set -eu

REPO="${BTEMPL_REPO:-benceHornyak/btempl}"
VERSION="${BTEMPL_VERSION:-latest}"
INSTALL_DIR="${BTEMPL_INSTALL_DIR:-$HOME/.local/bin}"
FROM_SOURCE="${BTEMPL_FROM_SOURCE:-0}"
LOCAL_REPO="${BTEMPL_REPO_DIR:-}"

usage() {
  cat <<'EOF'
Install btempl — zero-GC HTML templating compiler, formatter, dev proxy, and LSP proxy for Blood.

Usage:
  install.sh [options]

Options:
  --version <tag>   Release tag to install (default: latest)
  --dir <path>      Destination directory (default: ~/.local/bin)
  --from-source     Build from source using the local Blood compiler
  -h, --help        Show this help message

Environment:
  BTEMPL_INSTALL_DIR   Override install directory (default: ~/.local/bin)
  BTEMPL_VERSION       Override release tag (default: latest)
  BTEMPL_FROM_SOURCE   Set to 1 to force building from source
  BLOOD_BIN            Path to the blood compiler binary (used for source builds)
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --version)
      shift
      [ "$#" -gt 0 ] || { echo "btempl install: --version requires an argument" >&2; exit 1; }
      VERSION="$1"
      ;;
    --version=*)
      VERSION="${1#--version=}"
      ;;
    --dir)
      shift
      [ "$#" -gt 0 ] || { echo "btempl install: --dir requires an argument" >&2; exit 1; }
      INSTALL_DIR="$1"
      ;;
    --dir=*)
      INSTALL_DIR="${1#--dir=}"
      ;;
    --from-source)
      FROM_SOURCE=1
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "btempl install: unknown option: $1" >&2
      exit 1
      ;;
  esac
  shift
done

detect_target() {
  os=$(uname -s)
  arch=$(uname -m)
  case "$os" in
    Darwin) os_part="macos" ;;
    Linux)  os_part="linux" ;;
    *)      echo "unsupported"; return 0 ;;
  esac
  case "$arch" in
    arm64|aarch64) arch_part="arm64" ;;
    x86_64|amd64)  arch_part="x86_64" ;;
    *)             echo "unsupported"; return 0 ;;
  esac
  echo "${os_part}-${arch_part}"
}

find_blood() {
  if [ -n "${BLOOD_BIN:-}" ] && [ -x "$BLOOD_BIN" ]; then
    echo "$BLOOD_BIN"
    return 0
  fi
  if command -v blood >/dev/null 2>&1; then
    command -v blood
    return 0
  fi
  for candidate in "$HOME/.blood/bin/blood" "$HOME/.local/blood/blood"; do
    if [ -x "$candidate" ]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

verify_sha256() {
  file="$1"
  sums="$2"
  name=$(basename "$file")
  expected=$(grep "  ${name}\$" "$sums" | awk '{print $1}' | head -n 1 || true)
  [ -n "$expected" ] || { echo "btempl install: checksum entry missing for $name" >&2; return 1; }
  if command -v sha256sum >/dev/null 2>&1; then
    actual=$(sha256sum "$file" | awk '{print $1}')
  elif command -v shasum >/dev/null 2>&1; then
    actual=$(shasum -a 256 "$file" | awk '{print $1}')
  else
    echo "btempl install: neither sha256sum nor shasum found" >&2
    return 1
  fi
  if [ "$actual" != "$expected" ]; then
    echo "btempl install: checksum mismatch for $name" >&2
    return 1
  fi
}

TMP_DIR=$(mktemp -d "${TMPDIR:-/tmp}/btempl-install.XXXXXX")
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

install_binary() {
  src="$1"
  mkdir -p "$INSTALL_DIR"
  chmod 755 "$src"
  # Atomic replace via same-directory staging
  staged="$INSTALL_DIR/.btempl.tmp.$$"
  cp "$src" "$staged"
  chmod 755 "$staged"
  mv -f "$staged" "$INSTALL_DIR/btempl"
}

try_release_install() {
  target=$(detect_target)
  [ "$target" != "unsupported" ] || return 1
  command -v curl >/dev/null 2>&1 || return 1
  command -v tar >/dev/null 2>&1 || return 1

  tag="$VERSION"
  if [ "$tag" = "latest" ]; then
    tag=$(curl -fsSL "https://api.github.com/repos/${REPO}/releases/latest" 2>/dev/null \
      | sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1 || true)
    [ -n "$tag" ] || return 1
  fi

  archive="btempl-${tag}-${target}.tar.gz"
  base_url="https://github.com/${REPO}/releases/download/${tag}"
  echo "Downloading btempl ${tag} (${target})..."
  curl -fsSL "${base_url}/${archive}" -o "${TMP_DIR}/${archive}" 2>/dev/null || return 1
  curl -fsSL "${base_url}/SHA256SUMS.txt" -o "${TMP_DIR}/SHA256SUMS.txt" 2>/dev/null || return 1

  verify_sha256 "${TMP_DIR}/${archive}" "${TMP_DIR}/SHA256SUMS.txt" || return 1
  mkdir -p "${TMP_DIR}/extract"
  tar -xzf "${TMP_DIR}/${archive}" -C "${TMP_DIR}/extract"
  [ -x "${TMP_DIR}/extract/btempl" ] || return 1
  install_binary "${TMP_DIR}/extract/btempl"
  return 0
}

build_from_source() {
  blood_bin=$(find_blood || true)
  if [ -z "$blood_bin" ]; then
    echo "btempl install: no prebuilt release found and 'blood' compiler is not on PATH." >&2
    echo "Install Blood first: https://github.com/anomalyco/blood/releases" >&2
    exit 1
  fi

  src_dir="$LOCAL_REPO"
  if [ -z "$src_dir" ]; then
    command -v git >/dev/null 2>&1 || { echo "btempl install: git is required to build from source" >&2; exit 1; }
    src_dir="${TMP_DIR}/src"
    echo "Building btempl from source using ${blood_bin}..."
    if [ "$VERSION" = "latest" ]; then
      git clone --depth 1 "https://github.com/${REPO}.git" "$src_dir" >/dev/null 2>&1
    else
      git clone --depth 1 --branch "$VERSION" "https://github.com/${REPO}.git" "$src_dir" >/dev/null 2>&1
    fi
  else
    echo "Building btempl from local checkout ${src_dir}..."
  fi

  (cd "$src_dir" && "$blood_bin" build btempl_cli.main -o "${TMP_DIR}/btempl")
  install_binary "${TMP_DIR}/btempl"
}

if [ "$FROM_SOURCE" = "1" ] || [ -n "$LOCAL_REPO" ]; then
  build_from_source
elif ! try_release_install; then
  echo "No prebuilt archive for this platform/tag yet; falling back to source build..."
  build_from_source
fi

echo "Installed: ${INSTALL_DIR}/btempl"
"${INSTALL_DIR}/btempl" version

case ":${PATH}:" in
  *":${INSTALL_DIR}:"*) ;;
  *)
    echo ""
    echo "Add btempl to your PATH:"
    echo "  export PATH=\"${INSTALL_DIR}:\$PATH\""
    ;;
esac
