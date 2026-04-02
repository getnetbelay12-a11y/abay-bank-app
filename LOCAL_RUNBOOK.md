# Local Runbook

## Backend

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/backend
npm install
npm run seed:demo
npm run start:dev
```

Required local reminder settings in `backend/.env`:

```env
HOST=0.0.0.0
PORT=4004
CLIENT_APP_ORIGIN=http://127.0.0.1:4180,http://localhost:4180
MONGODB_URI=mongodb+srv://loanadmin:0UZsqc2FSWOptgJM@bankdemo.d0xv8rp.mongodb.net/abay_bank_app?retryWrites=true&w=majority
EMAIL_PROVIDER=log
EMAIL_FORCE_TEST_RECIPIENT=write2get@gmail.com
DEMO_MODE=true
```

## Admin Console

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/web
cat > .env.local <<'EOF'
VITE_API_BASE_URL=http://127.0.0.1:4004
EOF
npm install
npm run dev -- --host 127.0.0.1 --port 4180
```

Open:

```text
http://127.0.0.1:4180/?preview=admin
```

## Customer App

Chrome:

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/mobile
flutter pub get
flutter run -d chrome --web-port 7361 --dart-define=API_BASE_URL=http://127.0.0.1:4004
```

Open:

```text
http://127.0.0.1:7361/?preview=customer
```

iOS Simulator:

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/mobile
flutter run -d "iPhone 17 Pro" --dart-define=API_BASE_URL=http://127.0.0.1:4004
```

## Seeded Access

Staff:
- `admin.head-office@abaybank.com`
- `bahirdar.district.manager`
- `bahirdar.branch.manager`
- password: `demo-pass`

Customer:
- `0911000001` or `ABY-100001`
- `0911000003` or `ABY-100003`
- password / PIN in local seeded mode: `demo-pass` / `1234`

## Reminder Verification

Backend only:

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/backend
npm run verify:reminder
```

Wait for backend, then verify:

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/backend
npm run verify:reminder:wait
```

Backend + web:

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/backend
npm run verify:reminder:stack
```

Backend + web + mobile:

```bash
cd /Users/getnetbelay/Documents/abay_bank_app/backend
npm run verify:full-stack
```
