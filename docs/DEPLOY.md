# Deploy

## 1. Deploy the contract in GenLayer Studio

1. Open https://studio.genlayer.com and connect the builder wallet.
2. Create a new contract and paste the full contents of
   `contract/milestone_verifier.py`, including the first-line `Depends`
   runner header. Do not change the pinned runner hash.
3. Deploy. No constructor arguments.
4. Smoke test in Studio:
   - `create_milestone("Ship v1", "A public release exists and CI is green.", "https://example.com/release")`
   - `get_milestone(1)` returns status OPEN, verdict PENDING.
   - `verify(1)` returns one of ACCEPTED, REJECTED, INCONCLUSIVE after
     validator consensus.
   - `get_stats()` reflects the verdict.
5. Copy the deployed contract address.

## 2. Switch the frontend to live mode

Put the address in `frontend/config.js`:

```js
export const CONTRACT_ADDRESS = "0x...";
```

The badge then shows live mode and the Verify button explains that the
verdict is produced by calling `verify(id)` on the deployed contract.
Wiring write transactions from the page through genlayer-js is the next
step after deployment; until then Studio is the write path and the page is
the public dashboard. This is stated in the UI rather than faked.

## 3. Publish the frontend

Any static host works, for example GitHub Pages from the `frontend/`
folder, or Netlify drop. No build command, no environment variables.

## Local checks before submitting

```bash
python3 -m unittest discover -s tests -v   # 11 contract tests
node --test tests/app-core.test.mjs        # 7 workflow tests
cd frontend && python3 -m http.server 8000 # demo workflow
```
