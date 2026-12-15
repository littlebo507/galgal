# Firebase тохиргоо — Student Hub

## 1. Firebase төсөл үүсгэх
1. https://console.firebase.google.com/ руу орж Google account-аараа нэвтэр.
2. **Add project** дарж Student Hub төсөл үүсгэ.
3. Project settings → General → Your apps → Web app (</>) нэм.
4. Firebase-ийн Web app config утгуудыг ав.

## 2. Вебсайтын тохиргоо
1. Repository дахь `firebase-config.js` файлыг нээ.
2. Firebase Console-оос авсан `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` утгуудыг оруул.
3. `adminEmail` талбарт доорх алхмаар үүсгэх админы Firebase Auth имэйл хаягийг оруул.
4. Service account private key болон Admin SDK key-г энэ файлд хэзээ ч бүү хий.

## 3. Админ бүртгэл үүсгэх
1. Firebase Console → Build → Authentication → Get started.
2. Sign-in method хэсгээс **Email/Password**-ийг идэвхжүүл.
3. Users → Add user дээр дарж зөвхөн өөрийн хянадаг имэйл хаяг болон урт, давтагдашгүй нууц үгээр админ бүртгэл үүсгэ.
4. Энэ имэйл хаягийг `firebase-config.js` дахь `adminEmail` утгад бич.
5. Сайт дээрх нэвтрэх нэр нь `123`; нууц үг нь Firebase Auth дээр өөрөө үүсгэсэн нууц үг байна. Нууц үгээ GitHub эсвэл чатад бүү бич.

## 4. Firestore Database болон хамгаалалт
1. Firebase Console → Build → Firestore Database → Create database.
2. Firestore → Rules хэсэгт repository дахь `firestore.rules` файлын агуулгыг хуул.
3. Доторх `ADMIN_EMAIL_HERE`-г `firebase-config.js` дахь `adminEmail`-тэй яг ижил имэйлээр солиод **Publish** дар.
4. Админ нэвтэрсэн үед эвент нэмэх, засах, устгах боломжтой. Бусад хэрэглэгч зөвхөн эвент уншиж, бүртгэл илгээнэ.

## 5. Зураг оруулах (Firebase Storage)
1. Firebase Console → Build → Storage → Get started.
2. Storage → Rules хэсэгт repository дахь `storage.rules` агуулгыг хуул.
3. `ADMIN_EMAIL_HERE`-г мөн адил админы имэйлээр солиод Publish дар.
4. Зөвхөн админ 5MB-аас бага зураг оруулна. Нийтэд эвентийн зураг харагдана.

## 6. Эвентүүдийн өгөгдөл
Сайт админ хэсгээс Firestore-ийн `events` collection-д автоматаар хадгална. Талбарууд:
- `title` (string)
- `category` (string: Боловсрол, Технологи, Урлаг, Спорт)
- `date` (string, YYYY-MM-DD)
- `time` (string)
- `place` (string)
- `attendees` (number)
- `icon` (string)
- `cover` (string: tech, art, learn, sport, music, community)
- `description` (string)
- `imageUrl` (string, optional; Storage зураг)

## 7. Санамж
- `firebase-config.js` дахь Firebase web config нь frontend-д зориулагдсан. Харин нууц үг, service-account key-г хэзээ ч GitHub-д бүү байршуул.
- `123` нь нэвтрэх нэрийн интерфэйсийн утга. Жинхэнэ баталгаажуулалт Firebase Authentication-аар хийгдэнэ.
- Өмнө нь ашиглахыг хүссэн `456` нууц үгийг зориуд ашиглаагүй: хэт богино, таахад амархан. Firebase Auth дээр өөрийн урт нууц үгийг тохируул.
- Firebase-ийн төсөл, Auth, Firestore, Storage-ийг Console дээр идэвхжүүлээгүй бол админ хэсэг ажиллахгүй.
- Demo горимд эвентүүдийг харуулах боловч админ удирдлага хийхийн тулд Firebase-ийг тохируулсан байх шаардлагатай.
