#!/bin/bash
# macOS/Linux setup: installs backend + frontend dependencies
set -e
[ -f backend/.env ] || cp backend/.env.example backend/.env
(cd backend && npm install)
(cd frontend && npm install)
echo "Done. Run 'cd backend && npm run dev' and 'cd frontend && npm run dev', then open http://localhost:5173"
