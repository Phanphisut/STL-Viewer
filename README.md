# STL Viewer

แอปสำหรับเปิดไฟล์ .stl แล้วดูเป็น 3D ใช้ได้ทั้งแบบโปรแกรมบน Windows (ติดตั้งด้วย setup.exe) และแบบหน้าเว็บ

## ติดตั้งโปรแกรม

ดับเบิลคลิก `dist\STL-Viewer-Setup-1.0.0.exe` แล้วกดถัดไปตามขั้นตอน

- ติดตั้งให้ผู้ใช้คนปัจจุบัน ไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ (ค่าเริ่มต้น: `%LOCALAPPDATA%\Programs\STL Viewer`)
- สร้างทางลัดที่เดสก์ท็อปและเมนู Start
- เพิ่ม STL Viewer ในเมนูคลิกขวา **Open with** ของไฟล์ .stl (ไม่แย่งโปรแกรมเปิดไฟล์หลักที่ตั้งไว้)
- ถอนการติดตั้งได้จาก Settings > Apps

ตัวติดตั้งยังไม่ได้เซ็นชื่อดิจิทัล Windows SmartScreen อาจขึ้นเตือน "Windows protected your PC" ให้กด **More info** แล้วกด **Run anyway**

## ใช้งาน

- **+ เพิ่มไฟล์** (Ctrl+O) / **+ เพิ่มโฟลเดอร์** (Ctrl+Shift+O) หรือลากไฟล์/โฟลเดอร์มาวาง
- แตะชิ้นเพื่อดูขนาด จำนวนสามเหลี่ยม ปริมาตร และเช็กว่าใส่ฐานพิมพ์ได้ไหม
- หมุนชิ้นทีละ 90° ซ่อน/แสดง หรือลบทีละชิ้น
- **จัดเรียง / ตำแหน่งในไฟล์**, **โครงลวด**, มุมมองบน/หน้า/ข้าง
- เมาส์: ลากซ้ายหมุน ลากขวาเลื่อน ล้อเมาส์ซูม

## พัฒนาต่อใน VS Code

ต้องมี [Node.js](https://nodejs.org) (เวอร์ชัน 18 ขึ้นไป)

```
npm install        ติดตั้งครั้งแรก
npm start          เปิดแอปเพื่อทดสอบ (Electron)
npm run web        เปิดแบบหน้าเว็บที่ http://localhost:5501
npm run dist       สร้าง setup.exe ใหม่ (ได้ไฟล์ใน dist\)
```

แก้หน้าตาและการทำงานที่ `index.html` แล้ว `npm start` เพื่อดูผล เสร็จแล้ว `npm run dist` เพื่อสร้างตัวติดตั้งใหม่
เปลี่ยนเลขเวอร์ชันที่ `"version"` ใน `package.json`

## โครงสร้าง

```
stl-viewer/
├─ index.html              หน้าแอปทั้งหมด (HTML + CSS + JS)
├─ electron/
│  ├─ main.js              หน้าต่างโปรแกรม เมนู และการเปิดไฟล์จากการดับเบิลคลิก
│  └─ preload.js           สะพานเชื่อมระหว่างโปรแกรมกับหน้าเว็บ
├─ build/
│  ├─ icon.ico             ไอคอนโปรแกรม (Windows)
│  └─ icon.png             ไอคอนขนาด 1024 px
├─ scripts/afterPack.js    ใส่ไอคอนและข้อมูลเวอร์ชันลงในไฟล์ .exe
├─ installer/installer.nsi สคริปต์ NSIS ที่ใช้สร้าง setup.exe ชุดแรก (สร้างบน Linux)
├─ vendor/                 three.js r128 + OrbitControls + STLLoader
├─ dist/                   setup.exe ที่สร้างแล้ว
└─ package.json            ตั้งค่าแอปและ electron-builder
```

บน Windows คำสั่ง `npm run dist` ใช้ electron-builder สร้างตัวติดตั้ง NSIS ได้เลย ไม่ต้องใช้ `installer/installer.nsi`
ไฟล์นั้นเก็บไว้เป็นทางเลือกถ้าต้องการปรับหน้าตัวติดตั้งเอง (ใช้ร่วมกับ `npx electron-builder --win --dir` และ NSIS)

three.js ใช้สัญญาอนุญาต MIT (ดู vendor/three-LICENSE.txt)
