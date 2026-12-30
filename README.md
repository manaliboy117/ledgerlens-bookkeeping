# LedgerLens — Bank Bookkeeping & Transaction Reconciliation

An interactive, GitHub Pages-ready accounting portfolio project built with HTML, CSS and vanilla JavaScript.

## Recruiter-first experience

The landing page includes a guided 3-minute tour and a three-scenario accounting judgement challenge. A reviewer can test how the project handles unidentified receipts, possible inter-bank transfers and unclear payments, then inspect the live transaction register and proposed treatment. The challenge is educational and does not write to the dataset.

## What it demonstrates

- Multi-bank transaction register and transaction filtering
- Receipt and payment analysis
- Account and payment-channel summaries
- Counterparty grouping using anonymised aliases
- High-value and exception review
- Provisional bookkeeping treatment and double-entry control concepts
- Filtered CSV export

## Dataset and privacy

The included dataset contains **837 transfer-related records** prepared from three bank-statement extracts. Account labels and counterparty names are anonymised; transaction references are masked. No original bank statement, full account number, real counterparty name or unmasked transaction reference is included.

This is a portfolio case study, not a full general ledger, bank-certified reconciliation, audit or tax filing. The extracted population is transfer-related rather than every line in the source statements. Bank narrations alone do not establish transaction purpose or legal identity. All proposed accounting treatments are provisional and require supporting evidence before posting.

## Run locally

Because the dashboard loads a JSON file with `fetch()`, run it through a local web server rather than opening `index.html` directly.

### Option 1: Python
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.

### Option 2: VS Code
Install the Live Server extension, right-click `index.html`, and select **Open with Live Server**.

## Publish with GitHub Pages

1. Create a new **public** GitHub repository, e.g. `ledgerlens-bookkeeping`.
2. Upload the contents of this project folder (not the ZIP itself).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site.

Your dashboard will be available at:
`https://YOUR-USERNAME.github.io/ledgerlens-bookkeeping/`

## Project structure

```text
ledgerlens-bookkeeping/
├── index.html
├── styles.css
├── app.js
├── data/
│   └── transactions.json
├── README.md
└── LICENSE
```

## Accounting logic shown

- **Unidentified receipt:** Bank Dr / Unallocated receipts clearing Cr, pending remitter and purpose verification.
- **Unidentified payment:** Unidentified payment clearing Dr / Bank Cr, pending beneficiary and purpose verification.
- **Own-account transfer:** Use an inter-bank transfer clearing account and match both legs; do not classify it as revenue or expense.
- **Third-party payment:** Determine expense, payable, asset, loan or other account only from supporting documentation and approval.

## Suggested interview walkthrough

1. Start with **Recruiter tour** and complete the three-case judgement challenge.
2. Explain why the safest accounting answer depends on evidence, not just bank narration.
3. Filter to receipts and show the receipt population.
4. Filter by account and payment channel.
5. Search for `Review required` and explain the exception categories.
6. Open a transaction and explain why its accounting treatment remains provisional.
7. Export the filtered records to CSV.
8. Explain how you would complete a full bank reconciliation using opening balances, all statement lines, book balances and closing balances.

## Author

Accounting & Bookkeeping Portfolio Project  
Built as a practical demonstration of transaction review, bookkeeping controls and reconciliation workflow.
