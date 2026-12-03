# Hotel English Manager

เกมบริหารโรงแรมสำหรับฝึกภาษาอังกฤษเพื่ออุตสาหกรรมบริการ เล่นคนเดียวผ่านเบราว์เซอร์ ไม่ต้องมีเซิร์ฟเวอร์

## รันในเครื่อง

```
npm install
npm run dev
```

## ทดสอบและสร้างไฟล์เว็บ

```
npm test
npm run build
```

## เผยแพร่บน GitHub Pages

1. สร้าง repository แบบ Public แล้ว push โฟลเดอร์นี้ขึ้น branch `main`
2. ไปที่ Settings > Pages > Source เลือก **GitHub Actions**
3. รอ workflow เสร็จ ลิงก์เกมคือ `https://<ชื่อบัญชี>.github.io/<ชื่อ repository>/`

ลิงก์ปัจจุบัน: https://theeradon-map.github.io/DR.JAY-SPUCATH/ (พิมพ์ตัวพิมพ์ใหญ่ตามนี้)

## แก้เนื้อหา

- `src/data/lessons.js` บทเรียนและสถานการณ์ 35 ข้อ
- `src/data/thai.js` คำแปลไทย (เพิ่มประโยคใหม่แล้วต้องเพิ่มคำแปล มิฉะนั้น `npm test` จะไม่ผ่าน)
- `src/data/actions.js` การกระทำ ราคา อัปเกรด และเหตุการณ์
- `src/game/engine.js` กติกาและการคิดคะแนน

## เครดิต

- ฟอนต์ Bricolage Grotesque, Atkinson Hyperlegible, Noto Sans Thai (OFL 1.1)
- ไอคอน Phosphor (MIT) และเสียงจาก SoundWeaver (MIT)
- ภาพพิกเซล ตัวละคร และบทสนทนาสร้างขึ้นใหม่สำหรับเกมนี้ ชื่อโรงแรมและแขกเป็นเรื่องสมมติ
