# TÆ STUDIO — วิธีเปิดใช้จริง

เตรียม Firebase Hosting config ไว้แล้วในโฟลเดอร์นี้ โดย `index.html` เป็นไฟล์เว็บหลัก และ `.firebaserc` ชี้ไปยังโปรเจกต์ `potae-38bc6`

## Deploy เว็บและ Database Rules

1. ติดตั้ง Node.js รุ่น 18 ขึ้นไป หากยังไม่มี จากนั้นเปิด PowerShell ในโฟลเดอร์ `outputs`
2. รันคำสั่งเหล่านี้:

```powershell
npm install -g firebase-tools
firebase login
firebase deploy --only hosting,database
```

3. รอจน Firebase แสดง URL ของเว็บ แล้วเปิด URL นั้นจากคอมพิวเตอร์หรือโทรศัพท์

คำสั่งนี้เผยแพร่ทั้งเว็บและ rules ใน `database.rules.json` ไปยัง Potae การ Deploy database rules จะแทนที่ rules ปัจจุบันด้วยไฟล์นี้ ถ้าต้องการเผยแพร่เฉพาะเว็บ ใช้ `firebase deploy --only hosting`

ถ้า Firebase CLI แจ้งว่ายังไม่มี Hosting site ให้รัน `firebase init hosting` ก่อน เลือกโปรเจกต์ `potae-38bc6` และตั้ง public directory เป็น `.` จากนั้นรันคำสั่ง deploy อีกครั้ง

## เข้าระบบ

- Studio Admin: เลือก **Studio Admin** แล้วใช้รหัส `009098`
- Client: ในหน้า **Clients** เพิ่มลูกค้าและบันทึก Client Code 6 หลักให้ลูกค้า ลูกค้าเลือก **Client portal** แล้วกรอกรหัสนี้
- เพิ่มโปรเจกต์จาก **New project** แล้วเลือกลูกค้า ข้อมูลจะซิงก์ไป Realtime Database ใต้ `/taestudio`

ตอนตรวจล่าสุด `/taestudio` เชื่อมต่อและทำ create/read/update/delete ได้แล้ว ระบบไม่ได้อ่านหรือเขียนข้อมูลใน `/donors`
