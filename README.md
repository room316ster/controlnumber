# ระบบทะเบียนคุมเลขหนังสือราชการ (Smart E-Saraban)

พัฒนาโดย **นายวีระยุทธ ประชุมรักษ์**

โปรเจกต์นี้รองรับการทำงานได้ **3 รูปแบบพร้อมกัน** โดยใช้ฐานข้อมูล Google Sheets และ Google Drive ชุดเดียวกันผ่าน Google Apps Script:
1. **Google Apps Script Web App** (ใช้งานผ่านลิงก์ `script.google.com`)
2. **GitHub Pages + PWA** (ติดตั้งเป็นแอปบน Android / iPhone / Desktop ได้ทันที)
3. **Android APK** (สร้างไฟล์ `.apk` อัตโนมัติด้วย Capacitor + GitHub Actions)

---

## 1. การใช้งานบน GitHub Pages & ติดตั้งเป็น PWA บนมือถือ

1. สร้าง Repository บน GitHub แล้วอัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้นสาขา `main`
2. ไปที่ **Settings > Pages** เลือก Source เป็น **GitHub Actions**
3. GitHub Actions Workflow (`Deploy PWA to GitHub Pages`) จะรันอัตโนมัติและเผยแพร่โฟลเดอร์ `www/`
4. เปิดลิงก์ GitHub Pages บนมือถือ:
   - **Android (Chrome/Edge):** กดปุ่ม **"ติดตั้งเป็นแอปบนโทรศัพท์ (PWA)"** บนหน้า Login หรือเมนูมุมขวาบน > Add to Home screen
   - **iOS (Safari):** กดปุ่ม **Share** แล้วเลือก **Add to Home Screen**

> **หมายเหตุ:** หากมีการ Deploy Google Apps Script Web App ใหม่และได้ URL ใหม่ สามารถกดปุ่ม **"ตั้งค่าการเชื่อมต่อ Apps Script API"** บนหน้า Login เพื่อเปลี่ยน URL ได้ทันที (หรือแก้ไขค่า `DEFAULT_GAS_API_URL` ใน `index.html`)

---

## 2. การสร้างไฟล์ติดตั้ง Android (.APK) อัตโนมัติด้วย GitHub Actions

ไม่ต้องติดตั้ง Android Studio บนเครื่องคอมพิวเตอร์:
1. เมื่ออัปโหลดโค้ดขึ้น GitHub แล้ว ไปที่แท็บ **Actions**
2. เลือก Workflow ชื่อ **Build Android APK (Capacitor)** (สามารถกด `Run workflow` ได้ตลอดเวลา)
3. เมื่อรันเสร็จ (ประมาณ 3-5 นาที) ให้ดาวน์โหลดไฟล์ **`Saraban-Registry-Android-APK`** ด้านล่างของหน้า Workflow Run
4. แตกไฟล์ `.zip` จะได้ไฟล์ `app-debug.apk` นำไปติดตั้งบนโทรศัพท์ Android ได้ทันที

---

## 3. การอัปโหลดโค้ดขึ้น Google Apps Script (Clasp)

ไฟล์ `.claspignore` ถูกตั้งค่าให้ push เฉพาะ `appsscript.json`, `code.gs`, และ `index.html` เท่านั้น:

```bash
npx @google/clasp push --force
```
