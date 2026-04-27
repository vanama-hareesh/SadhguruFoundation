#!/usr/bin/env bash
set -e

cd '/c/Users/aniru/Downloads/hareesh/livekit-full-project'
pwd
git --version

if [ ! -d .git ]; then
  git init
  echo 'Initialized git repo'
fi

git config user.name 'hareesh'
git config user.email 'noreply@github.com'

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -m 'Initial commit from workspace' || true
else
  echo 'No changes to commit'
fi

git branch -M main || true

git remote remove origin 2>/dev/null || true

git remote add origin 'https://x-access-token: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@github.com/vanama-hareesh/SadhguruFoundation.git'

echo 'Pushing to remote...'
if git push -u origin main --force; then
  echo 'Push succeeded'
else
  echo 'Push failed'
fi

git remote set-url origin 'https://github.com/vanama-hareesh/SadhguruFoundation.git'
