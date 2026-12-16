#!/bin/bash
set +e
export PATH="$HOME/.local/bin:$PATH"
OUT=strix-proof.txt
{
echo "date: $(date -u +%FT%TZ)"
echo "host: $(hostname) cores: $(nproc)"
python3 --version
command -v pipx || python3 -m pip install --user pipx
pipx install strix-agent==1.8.0 2>&1 | tail -5
echo "pipx exit: ${PIPESTATUS[0]}"
strix --help 2>&1 | head -20
echo "strix exit: ${PIPESTATUS[0]}"
docker info --format 'docker server: {{.ServerVersion}}' 2>&1
echo "docker exit: $?"
docker run --rm hello-world 2>&1 | head -5
echo "hello exit: ${PIPESTATUS[0]}"
} > "$OUT" 2>&1
cat "$OUT"
git config user.email "kozo@intigriti.me"
git config user.name "Kozo"
git checkout -b "strix-proof-$(date -u +%Y%m%d%H%M%S)"
git add "$OUT"
git commit -m "Strix codespace proof"
git push origin HEAD 2>&1 | tail -5
