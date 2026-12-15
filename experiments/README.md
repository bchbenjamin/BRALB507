# BRALB507 — React and Node.js Lab

Five experiment modules following the department's React and Node JS Lab Manual. Existing introductory projects remain unchanged.

Run from this directory:

```sh
npm ci
npm run server
# in another terminal
npm run dev
```

Open http://127.0.0.1:5070. The default starts an ephemeral **real MongoDB** via mongodb-memory-server. For persistent data, set MONGO_URI and JWT_SECRET before starting the server. Register and sign in through Experiment 1; the same session is used for profile, cart and orders. The product catalog is seeded only when empty. Use local test data only; this is a teaching application, not a production commerce service.

Run `npm run build` and `npm run test:e2e` while both servers are running. Browser tests use Chromium/Chrome and save actual output screenshots.

