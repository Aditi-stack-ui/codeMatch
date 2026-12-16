# CodeMatch: Code Plagiarism Detector

Structure-based plagiarism detection for programming assignments. Teachers upload student submissions and get a ranked list of suspicious pairs, a similarity matrix, copy groups, and a side-by-side view with matching lines highlighted. Renamed variables and changed comments cannot hide copying.

screenshots

![login](<Screenshot 2026-12-13 022610.png>)
![new check to upload files](<Screenshot 2026-12-13 022747.png>)
![detection calc](<Screenshot 2026-12-13 022900.png>)
![highlighted cde
](<Screenshot 2026-12-13 023014.png>)

![matrix](<Screenshot 2026-12-13 022948.png>)
![group of copy](<Screenshot 2026-12-13 023034.png>)


## Features
- Tokenization + normalization + k-grams + **winnowing** (the algorithm behind MOSS)
- Languages: Java, C, C++, Python, JavaScript, with separate indentation-aware handling for Python
- ZIP or multi-file upload, optional **template code** ignored during comparison
- Ranked suspicious pairs with search, similarity slider and CSV export
- Similarity matrix heatmap and **copy groups** graph
- Side-by-side code view with synced scrolling and highlighted matching lines
- Review workflow: confirm copied / mark original / reset
- **Flagged pairs** page across all assignments and a **How it works** page
- JWT login, teachers get their own assignment list, profile name and photo
- Responsive sidebar layout, Redux state management

## Tech stack
React (Vite), Redux Toolkit, React Router, Axios, Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, Multer, adm-zip

## Architecture
```mermaid
flowchart LR
  A[React + Redux client] -->|REST + JWT| B[Express routes]
  B --> M[Auth and ownership middleware]
  M --> C[Controllers]
  C --> D[Detection engine<br/>tokenizer / template filter / winnowing / compare]
  C --> E[(MongoDB)]
```

## How it works
1. **Tokenize and normalize:** drop comments, names become `ID`, numbers `NUM`, strings `STR`. Python also gets `INDENT` / `DEDENT` tokens
2. **Template:** code matching the template file is ignored
3. **k-grams:** every window of k = 8 tokens, each one hashed (djb2)
4. **Winnow:** in every window of w = 4 hashes keep the minimum, giving the fingerprints
5. **Compare:** Jaccard similarity of two fingerprint sets, lines with shared fingerprints are highlighted

Guarantee: any copied block of at least w + k - 1 = 11 tokens shares at least one fingerprint.

| Similarity | Verdict |
|---|---|
| 60% and above | Very likely copied |
| 20% to below 60% | Needs manual review |
| Below 20% | Likely original |

## Getting started
Requirements: Node.js 18+, a MongoDB Atlas URI or local MongoDB.

```bash
git clone <https://github.com/Aditi-stack-ui/codeMatch>
cd codeMatch

# backend
cd server
npm install
cp .env.example .env      # then fill in the values
npm run dev

# frontend (new terminal, from the project root)
cd client
npm install
npm run dev
```
Open http://localhost:5173, register a teacher account and click **New check**.

`server/.env`
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_text
CLIENT_URL=http://localhost:5173
```

Optional settings (defaults shown):
```
PORT=5000
K=8
W=4
FLAG_AT=60
REVIEW_AT=20
MAX_FILE_MB=20
```

The client calls `http://localhost:5000/api` by default. Set `VITE_API_URL` to change it.

## Results (k = 8, w = 4)
| Case | Similarity |
|---|---|
| Renamed variables + changed comments | 100% |
| Methods reordered | 79.6% |
| `for` changed to `while` | 24.6% |
| Same task, written independently | 35.1% |
| Unrelated programs | 5% to 13% |

## API
All routes except register and login need a JWT.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Create account, login |
| GET / PUT | /api/auth/me, /api/auth/profile | Current user, update name and photo |
| GET | /api/config | Current k, w and verdict limits |
| POST | /api/assignments | Upload files or ZIP and analyze |
| GET | /api/assignments | List my assignments |
| GET | /api/assignments/flagged | Flagged pairs across all assignments |
| GET | /api/assignments/:id/results, /matrix, /clusters, /export | Ranked pairs, matrix, groups, CSV |
| GET | /api/assignments/pair/:resultId | One pair for the side-by-side view |
| PATCH | /api/assignments/pair/:resultId/status | Set review status |
| DELETE | /api/assignments/:id | Delete an assignment |

## Limitations
- Regex-based tokenizer, not a full parser
- Very short programs can look alike by chance
- Changing loop type, reordering statements and adding dead code lower the score
- Token-level comparison, no semantic analysis
- JWT is kept in localStorage

## Future work
Rolling hash and O(n) window minimum, AST-based comparison, httpOnly cookie auth, more languages, deployment

## Author
Aditi Jaiswal, MCA, KIET Group of Institutions
