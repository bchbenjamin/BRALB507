# BRALB507 — React and Node.js Lab

Semester V · Computer Science and Engineering · Atria Institute of Technology

A coursework monorepo containing five full-stack laboratory experiments and earlier React practice projects.

## Experiments

| No. | Module | Features |
| --- | --- | --- |
| 01 | [Authentication](experiments/01-auth/) | Registration, validation, hashed passwords, login and logout |
| 02 | [Profile management](experiments/02-profile/) | View and edit profile, change password |
| 03 | [Product management](experiments/03-products/) | Product grid, creation, search, category filter, price sorting and details |
| 04 | [Shopping cart](experiments/04-cart/) | User-specific cart, quantities, removal and totals |
| 05 | [Order processing](experiments/05-orders/) | Delivery details, confirmation, history and tracking |

## Technology

React, Vite, Node.js, Express, MongoDB, Mongoose, bcryptjs, JWT and Playwright. The modules share a backend and frontend utilities.

## Run locally

```sh
git clone https://github.com/bchbenjamin/BRALB507.git
cd BRALB507/experiments
npm ci
npm run server
```

In a second terminal, from the same directory:

```sh
npm run dev
```

Open http://127.0.0.1:5070. Register and sign in using experiment 1 before opening the profile, cart or order modules. The default server launches an ephemeral real MongoDB instance; set MONGO_URI and JWT_SECRET locally to use a persistent database. Never commit credentials.

## Verification

```sh
npm run build
npm run test:e2e
```

The browser test requires both servers and Chrome (set CHROME_PATH if needed). All five experiments and 15 test cases passed in the [verification run](https://github.com/bchbenjamin/BRALB507/actions/runs/49490433205). Screenshots and test results are produced in the local screenshots directory.

## Earlier practice

- [Student](Student/)
- [Login page](login-page/)
- [Registration page](registration-page/)
- [Login and registration with backend](login-registration-with-backend/)

This repository is an educational coursework reference, not a production deployment. The individual laboratory report is maintained separately.
