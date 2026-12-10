#!/usr/bin/env bash
# Dev-only CI. Upstream repositories are read-only; this script never pushes.
set -euo pipefail
die() { echo "::error::$*" >&2; exit 1; }
[[ "$GITHUB_REPOSITORY" == vikasreddymusku/tinitiateaiwebsite && "$GITHUB_REF" == refs/heads/main && "$GITHUB_ACTIONS" == true ]] || die "Run only in Development GitHub Actions."
[[ -z "$(git status --porcelain)" ]] || die "Checkout is not clean."
base=$(git rev-parse HEAD)
prod="$SYNC_PRODUCTION_SHA"
mc="$SYNC_MASTERCLASS_SHA"
old_prod=$(cat .dev-sync-production)
old_mc=$(python3 -c 'import json; print(json.load(open("masterclass-source.json"))["commit"])')
for sha in "$base" "$prod" "$mc" "$old_prod" "$old_mc"; do
  [[ "$sha" =~ ^[0-9a-f]{40}$ ]] || die "Invalid SHA"
done
git merge-base --is-ancestor "$old_prod" HEAD || die "Recorded Production commit missing from Dev history."
git config user.name 'TinitiateAI Dev Sync'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
test "$(git ls-files .github/workflows)" = .github/workflows/dev-upstream-watch.yml || die "Unexpected workflow in Dev."
if [[ "$prod" != "$old_prod" ]]; then
  git fetch --no-tags https://github.com/tinitiateaiprime/tinitiateaiwebsite.git refs/heads/main
  git merge-base --is-ancestor "$prod" FETCH_HEAD || die "Production moved or rewrote history."
  git merge-base --is-ancestor "$old_prod" "$prod" || die "Production history rewritten."
  git merge --no-ff --no-commit "$prod" || die "Production merge conflict. No remote changes made."
  git diff --cached --quiet HEAD -- .github scripts/dev-upstream-sync.sh .dev-sync-production masterclass-source.json || die "Production changed Dev-only control files."
  printf '%s\n' "$prod" > .dev-sync-production
  git add -- .dev-sync-production
  git diff --cached --check
  git commit -m "Sync Production into Dev: $prod"
fi
if [[ "$mc" != "$old_mc" ]]; then
  tmp=$(mktemp -d)
  scratch="$tmp/website"
  cleanup() { git worktree remove --force "$scratch" >/dev/null 2>&1 || true; rm -rf -- "$tmp"; }
  trap cleanup EXIT
  git clone --quiet --no-checkout --single-branch --branch main https://github.com/jaykumsi/masterclass-interactive-web-training-center.git "$tmp/source"
  git -C "$tmp/source" merge-base --is-ancestor "$mc" refs/remotes/origin/main || die "MasterClass head moved or rewrote history."
  git -C "$tmp/source" merge-base --is-ancestor "$old_mc" "$mc" || die "MasterClass history rewritten."
  for rev in "$old_mc" "$mc"; do
    if git -C "$tmp/source" ls-tree -r "$rev" | grep -E '^(120000|160000) ' >/dev/null; then
      die "Unexpected symlink or submodule in MasterClass source."
    fi
  done
  # Normalize both source versions through the website's existing importer.
  # Apply only the upstream delta, not a wholesale replacement of Dev files.
  git worktree add --detach "$scratch" HEAD
  git -C "$tmp/source" checkout --quiet --detach "$old_mc"
  (cd "$scratch"; node scripts/sync-masterclasses.mjs --source "$tmp/source")
  git -C "$scratch" add -A -- public/masterclasses
  git -C "$scratch" commit --allow-empty -m "Temporary normalized old MasterClass snapshot"
  git -C "$tmp/source" checkout --quiet --detach "$mc"
  (cd "$scratch"; node scripts/sync-masterclasses.mjs --source "$tmp/source")
  git -C "$scratch" add -A -- public/masterclasses
  python3 - "$scratch" <<'PY'
import pathlib, subprocess, sys
root = pathlib.Path(sys.argv[1])
paths = subprocess.check_output(["git", "-C", str(root), "diff", "--cached", "--name-only", "-z"]).decode("utf-8").split("\0")
allowed = {".html", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".css", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".avif", ".pdf", ".mp4", ".webm", ".mp3", ".wav", ".json", ".txt", ".woff", ".woff2"}
for name in filter(None, paths):
    p = pathlib.PurePosixPath(name)
    if not name.startswith("public/masterclasses/") or any(x.startswith(".") for x in p.parts):
        raise SystemExit("Unexpected import path: " + name)
    if name.startswith(("public/masterclasses/foundational/python/", "public/masterclasses/foundational/sql/")) or (name.lower().startswith("public/masterclasses/final-videos/foundational-sql-") and p.suffix.lower() == ".mp4"):
        raise SystemExit("Protected website-owned content: " + name)
    f = root / name
    if p.suffix.lower() not in allowed or f.is_symlink() or not f.is_file() or f.stat().st_size > 95 * 1024 * 1024:
        raise SystemExit("Unexpected import file (review required): " + name)
PY
  git -C "$scratch" diff --cached --binary --full-index HEAD -- public/masterclasses > "$tmp/masterclass.patch"
  if [[ -s "$tmp/masterclass.patch" ]]; then
    git apply --3way --index "$tmp/masterclass.patch" || die "MasterClass update overlaps Dev content. No remote changes made."
  fi
  python3 - "$mc" <<'PY'
import json, pathlib, sys
p = pathlib.Path("masterclass-source.json")
data = json.loads(p.read_text())
data["commit"] = sys.argv[1]
p.write_text(json.dumps(data, indent=2) + "\n")
PY
  git add -- masterclass-source.json
  git diff --cached --check
  git commit -m "Sync MasterClass source into Dev: $mc"
fi
git diff --quiet "$base" HEAD -- .github scripts/dev-upstream-sync.sh || die "Unexpected automation change."
test "$(git ls-files .github/workflows)" = .github/workflows/dev-upstream-watch.yml || die "Unexpected workflow in Dev."
[[ -z "$(git status --porcelain)" ]] || die "Candidate has uncommitted changes."
head=$(git rev-parse HEAD)
changed=false
if [[ "$head" != "$base" ]]; then changed=true; fi
printf 'base=%s\nhead=%s\nchanged=%s\n' "$base" "$head" "$changed" >> "$GITHUB_OUTPUT"
echo "Candidate: $head; changed=$changed"
