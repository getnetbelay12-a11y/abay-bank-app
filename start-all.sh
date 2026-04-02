#!/bin/bash

echo "Starting Abay Bank App..."

(cd /Users/getnetbelay/Documents/abay_bank_app/web && VITE_API_BASE_URL=http://127.0.0.1:4004 npm run dev -- --host 0.0.0.0 --port 5174) &

(cd /Users/getnetbelay/Documents/abay_bank_app/backend && HOST=0.0.0.0 PORT=4004 npm run seed:demo && HOST=0.0.0.0 PORT=4004 npm run start:dev) &

(cd /Users/getnetbelay/Documents/abay_bank_app/mobile && flutter run -d apple_ios_simulator --dart-define=API_BASE_URL=http://127.0.0.1:4004)

wait
