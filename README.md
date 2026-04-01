# FinTrack Dashboard

A finance dashboard demo built with **React + TypeScript + Vite**, styled using **Tailwind CSS**, with charts powered by **Recharts** and state managed by **Zustand**.

## What it does

- Dashboard overview with:
  - Total balance, income, and expense summaries
  - Monthly net trend area chart
  - Category spending breakdown pie chart
- Transactions page with:
  - Search, filter, and sort controls
  - Editable transaction table (Admin only)
  - Add, edit, and delete transaction flows
  - Export current transaction view as **JSON** or **CSV**
  - Import CSV support with validation, duplicate handling, and feedback
  - Sample CSV download for quick onboarding
- Insights page with:
  - Top spending category
  - Monthly net change comparison
  - Smart recommendations and product-style copy
- Role-based demo UI:
  - **Viewer** mode for read-only access
  - **Admin** mode for transaction management
- Local persistence:
  - Transaction data, filters, role, and theme are persisted to **localStorage**

## Tech stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- Recharts
- Lucide icons

## Project structure

```text
FinTrack Dashboard/
├── public/
│   └── ...
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── TransactionForm.tsx
│   │   └── ui/
│   │       ├── Badge.tsx
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Input.tsx
│   │       ├── Modal.tsx
│   │       └── Select.tsx
│   ├── data/
│   │   └── mockTransactions.ts
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── InsightsPage.tsx
│   │   └── TransactionsPage.tsx
│   ├── store/
│   │   └── useAppStore.ts
│   ├── utils/
│   │   ├── constants.ts
│   │   └── transactions.ts
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── .gitignore
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Usage

- `npm run dev` — start the local development server
- `npm run build` — compile the project for production
- `npm run preview` — serve the production build locally

## Notes

- Transactions are seeded from mock data in `src/data/mockTransactions.ts`.
- The sidebar includes role switching and a demo data reset control.
- CSV import expects columns: `date`, `type`, `description`, `amount`, `category`.
- Invalid rows are skipped and the user receives success/error feedback.

## Author

Ravindra Kumar Suthar

Built as part of a frontend assignment.
