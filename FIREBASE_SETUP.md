# Firebase тохиргоо — Student Hub

## 1. Firebase төсөл үүсгэх
1. https://console.firebase.google.com/ руу орж Google account-аараа нэвтэр.
2. **Add project** дарж Student Hub төсөл үүсгэ.
3. Project settings → General → Your apps → Web app (</>) нэм.
4. Firebase-ийн Web app config утгуудыг ав.

## 2. Вебсайтын тохиргоо
1. Repository дахь `firebase-config.js` файлыг нээ.
2. Firebase Console-оос авсан `apiKey`, `authDomain`, `projectId`, `messagingSenderId`, `appId` утгуудыг placeholder-уудын оронд оруул.
3. Service account private key болон Admin SDK key-г энэ файлд хэзээ ч бүү хий.

## 3. Firestore Database асаах
1. Firebase Console → Build → Firestore Database → Create database.
2. Production mode сонго.
3. Firestore → Rules хэсэгт repository дахь `firestore.rules` файлын агуулгыг хуулж Publish дар.

## 4. Эвент нэмэх
Firestore → Data → Start collection → collection ID: `events`.
Эвент бүрийг document болгон нэм. Талбарууд:
- `title` (string)
- `category` (string)
- `date` (string, YYYY-MM-DD формат зөвлөмжтэй)
- `time` (string)
- `place` (string)
- `attendees` (number)
- `icon` (string)
- `cover` (string: tech, art, learn, sport, music, community)
- `description` (string)

## 5. Одоогийн эрхийн тохиргоо
- Эвентүүдийг нийтэд унших боломжтой.
- Зочин хэрэглэгч бүртгэл илгээж болно.
- Бүртгэлийн мэдээллийг нийтэд унших, засах, устгахыг хориглосон.
- Эвент нэмэх/засах эрхийг админ нэвтрэлт нэмэх хүртэл хаалттай байлгана.

> Firebase тохиргооны утгуудыг оруулаагүй үед сайт demo эвентүүдээ харуулсаар байна. Firebase тохируулсны дараа Firestore дахь эвентүүдийг уншиж, бүртгэлийг Firestore-д хадгална.
