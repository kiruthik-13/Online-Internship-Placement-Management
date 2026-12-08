# Mobile App (Expo / React Native)

Uses the same backend API as the web app.

## Setup
```powershell
cd mobile
npm install
```

## Configure API URL
Edit `mobile/src/api/client.js`:
- Android emulator: `http://10.0.2.2:5001/api` (default)
- Real phone (same Wi-Fi): `http://<YOUR_PC_IP>:5001/api` (e.g. `http://192.168.1.5:5001/api`)
- Deployed backend: `https://<your-render-app>.onrender.com/api`

Also ensure backend `CLIENT_URL`/CORS allows requests (mobile apps don't send browser Origin like web).

## Run
```powershell
npm run start
```
Then press `a` for Android emulator, or scan QR with Expo Go on your phone.

## Notes
- Login/Register + Jobs list + Job detail + Apply (student) are included.
- For a production APK: use `eas build` (Expo Application Services).
