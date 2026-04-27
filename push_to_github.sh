#!/usr/bin/env bash
set -e

# push_to_github.sh
# Usage: run this from Git Bash in the project root: ./push_to_github.sh
# This script does NOT embed any tokens. You will be prompted for credentials when pushing if required.

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

if ! command -v git >/dev/null 2>&1; then
  echo "git not found in PATH; please install Git and restart your terminal."
  exit 1
fi

# Ensure git user config exists
if [ -z "$(git config user.name)" ]; then
  git config user.name "hareesh"
fi
if [ -z "$(git config user.email)" ]; then
  git config user.email "noreply@github.com"
fi

if [ ! -d .git ]; then
  git init
  echo "Initialized git repo"
fi

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -m "Initial commit from workspace" || true
else
  echo "No changes to commit"
fi

# Set main branch and remote
git branch -M main
git remote remove origin 2>/dev/null || true

REMOTE_URL="https://github.com/vanama-hareesh/SadhguruFoundation.git"

git remote add origin "$REMOTE_URL"

echo "About to push to $REMOTE_URL"

# Push; this will prompt for credentials if needed.
git push -u origin main

echo "Done"
