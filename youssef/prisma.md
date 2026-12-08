غادي نشرح ليك **Prisma من الصفر** بالدارجة، ونستعمل نفس الأمثلة ديال مشروعك Touchline، باش تفهم علاش كنكتبو كل Command وشنو كتدير بالضبط.

## **1. أولاً، شنو هي Prisma؟**

`Prisma` هي **ORM (Object-Relational Mapping)**.

بمعنى بسيط، كتسمح ليك تتعامل مع PostgreSQL باستعمال TypeScript عوض ما تكتب SQL مباشرة في كل عملية.

مثلاً، باش تجيب Profile عندو `id = 5`:

باستعمال SQL:

```
SELECT * FROM "Profile" WHERE id = 5;
```

باستعمال Prisma:

```
const profile = await prisma.profile.findUnique({
  where: { id: 5 },
});
```

النتيجة هي أنك كتجيب نفس المعلومات، ولكن باستعمال TypeScript.

## **2. كيفاش Prisma خدامة في المشروع؟**

**schema.prisma**

كتحدد Models وFields وRelations

**prisma db push**

كيطبق بنية Models على PostgreSQL

**PostgreSQL**

فيها Tables والبيانات الحقيقية

**prisma generate**

كيجهز Prisma Client باش NestJS تستعمل Models

لاحظ أن `db push` و`generate` ماشي نفس الحاجة.

واحد كيبدل **Database**، والآخر كيولد **Code** باش تتعامل مع Database.

## **3. فهم الملفات ديال Prisma**

في `profile-service` عندك ملفات بحال:

```
profile-service/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── prisma7.config.ts
└── src/
    └── profile.service.ts
```

### **A. ملف&#x20;**`schema.prisma`

مثلاً:

```
model Profile {
  id        Int     @id @default(autoincrement())
  userId    Int     @unique
  bio       String?
  avatarUrl String?
}
```

هنا كتقول لـ Prisma أنك باغي Table سميتها `Profile` فيها أربعة Fields.

**ولكن كتابة هاد Model ما كتنشئش Table مباشرة في PostgreSQL.**

### **B. ملف&#x20;**`prisma7.config.ts`

في Prisma 7، هاد الملف كيحدد معلومات بحال مكان Schema وDatabase URL:

```
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

`DATABASE_URL` كتحدد فين غادي تتصل Prisma.

مثلاً داخل Docker ديالك:

```
postgresql://profile_user:***@profile-db:5432/profile_db
```

## **4. شرح كل Prisma Command**

### **Command 1 —&#x20;**`prisma validate`

```
npx prisma validate
```

هاد الأمر كيتأكد واش `schema.prisma` مكتوبة بطريقة صحيحة.

مثلاً إلا كتبتي:

```
model Profile {
  posts Post[]
}
```

ولكن ما أنشأتيش `Post` Model، Prisma غادي تعطيك Error.

`validate` ما كتبدلش Tables، فقط كتفحص Schema.

### **Command 2 —&#x20;**`prisma db push`

```
npx prisma db push
```

هاد الأمر مهم جداً.

كيقارن Models ديالك مع PostgreSQL وكيحاول يخلي Tables مطابقة ليهم.

مثلاً، قبل عندك:

```
model Profile {
  id       Int    @id @default(autoincrement())
  username String
}
```

ودابا بدّلتيه إلى:

```
model Profile {
  id  Int     @id @default(autoincrement())
  bio String?
}
```

ملي تنفذ:

```
npx prisma db push
```

Prisma غادي تحاول:

- تحيد Column ديال `username`.
- تزيد Column ديال `bio`.

إذا كان التغيير فيه احتمال فقدان بيانات، Prisma ممكن توقف وتطلب منك تأكيد أو خيارات إضافية.

**مهم:** `db push` كتغير بنية Database، ولكن ما كتولدش Migration files.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.prisma.io\&sz=32)

Prisma Documentation



### **Command 3 —&#x20;**`prisma generate`

```
npx prisma generate
```

هاد الأمر كيولد **Prisma Client** انطلاقاً من Models ديالك.

مثلاً، إذا عندك:

```
model Profile {
  id  Int     @id @default(autoincrement())
  bio String?
}
```

من بعد `generate`، NestJS تقدر تستعمل:

```
this.prisma.profile.findMany();
```

يعني تجيب جميع Profiles.

ولكن إذا زدتي Model جديدة سميتها `Post`، خاص تعاود `generate` باش Prisma Client تعرفها.

**تذكر:**

`db push` → كيحدث Database.

`generate` → كيحدث Prisma Client.

وواحد ما كيعوضش الآخر في Prisma 7.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.prisma.io\&sz=32)

Prisma Documentation



### **Command 4 —&#x20;**`prisma studio`

```
npx prisma studio
```

كيشغل واجهة في Browser باش تشوف البيانات الموجودة داخل PostgreSQL.

تقدر تشوف Rows وColumns، وتعدل بعض البيانات.

ولكن `studio` ماشي هو الأمر اللي كينشئ Tables.

### **Command 5 —&#x20;**`prisma migrate dev`

```
npx prisma migrate dev --name add_bio
```

هاد الأمر كينشئ **Migration file** فيها التغييرات اللي خاصها تتطبق على Database ديال Development، وكيطبقها.

مثلاً، إلى زدتي `bio`، يقدر ينشئ SQL بحال:

```
ALTER TABLE "Profile"
ADD COLUMN "bio" TEXT;
```

وعوض ما تكون التغييرات غير مطبقة على Database، كتولي مسجلة في Migration files.

في Prisma 7، خاصك تشغل `prisma generate` بشكل منفصل من بعد `migrate dev`.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.prisma.io\&sz=32)

Prisma Documentation



### **Command 6 —&#x20;**`prisma migrate deploy`

```
npx prisma migrate deploy
```

هاد الأمر كيطبق **Migrations الموجودة مسبقاً** اللي ما زالت ما تطبقاتش على Database.

ما كينشئش Migration جديدة من `schema.prisma`.

مناسب عند تشغيل التطبيق في Production أو نشر تغييرات جهزتيها مسبقاً.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.prisma.io\&sz=32)

Prisma Documentation



## **5. الفرق بين الأوامر كاملين**

| Command                 | الدور ديالو              | كيبدل Tables؟       |
| ----------------------- | ------------------------ | ------------------- |
| `prisma validate`       | يفحص Schema              | لا                  |
| `prisma db push`        | يحدث بنية Database       | نعم                 |
| `prisma generate`       | يولد Prisma Client       | لا                  |
| `prisma studio`         | يعرض Database في Browser | لا، غير بفتح Studio |
| `prisma migrate dev`    | ينشئ ويطبق Migration     | نعم                 |
| `prisma migrate deploy` | يطبق Migrations الموجودة | نعم، إذا كانت معلقة |

## **6. علاش كنكتب&#x20;**`docker compose exec`**&#x20;قبل Prisma؟**

في مشروعك، Prisma خدامة داخل Docker Container ديال NestJS.

مثلاً:

```
docker compose -f compose.dev.yaml exec profile-service npx prisma db push
```

نفصلو الأمر:

| الجزء                 | المعنى                           |
| --------------------- | -------------------------------- |
| `docker compose`      | تعامل مع Docker Compose          |
| `-f compose.dev.yaml` | اختار ملف Compose                |
| `exec`                | نفذ أمر داخل Container خدامة     |
| `profile-service`     | اسم Service اللي غادي ننفذو فيها |
| `npx`                 | يشغل أداة Node.js من المشروع     |
| `prisma`              | أداة Prisma                      |
| `db push`             | يحدث Tables                      |

يعني الأمر كامل كيقول:

**دخل لـ Container ديال Profile Service، وشغل Prisma باش تحدث Database اللي متصلة بها هاد Service.**

وبنفس الطريقة عندك:

```
docker compose -f compose.dev.yaml exec auth-service-youssef npx prisma db push
```

ولكن هاد المرة غادي تحدث `auth_db`، بشرط `DATABASE_URL` ديال Auth تكون صحيحة.

## **7. مثال عملي من Touchline**

نفترض أنك بغيتي تزيد Field اسميتو `location` في `Profile`.

**أولاً — تعديل Schema:**

```
model Profile {
  id       Int     @id @default(autoincrement())
  userId   Int     @unique
  bio      String?
  location String?
}
```

**ثانياً — فحص Schema:**

```
docker compose -f compose.dev.yaml exec profile-service npx prisma validate
```

**ثالثاً — تحديث Database:**

```
docker compose -f compose.dev.yaml exec profile-service npx prisma db push
```

**رابعاً — تحديث Prisma Client:**

```
docker compose -f compose.dev.yaml exec profile-service npx prisma generate
```

**خامساً — التأكد من PostgreSQL:**

```
docker compose -f compose.dev.yaml exec profile-db \
psql -U profile_user -d profile_db -c '\d "Profile"'
```

غادي تلقى `location` في Columns إذا نجح `db push`.

## **8. شنو كيوقع ملي Docker كتبدأ؟**

أنت درتي داخل `compose.dev.yaml`:

```
command: >
  sh -c "npx prisma db push &&
         npx prisma generate &&
         npm run start:dev -- --no-shell"
```

هاد الأمر كيعني:

**1. prisma db push**

وجد Tables في PostgreSQL

**2. prisma generate**

ولد Prisma Client

**3. npm run start:dev**

شغل NestJS

الرمز `&&` كيعني أن الأمر الموالي ما كيبداش حتى ينجح اللي قبل منو.

لهذا ملي كتبدأ Container، Prisma تقدر تحدث Tables أوتوماتيكياً، ولكن فقط إلا ما كانش تغيير خطير كيحتاج تدخل منك.

## **9. شنو خاصك تحفظ؟**

أهم ثلاث أوامر بالنسبة ليك دابا:

```
npx prisma validate
```

باش تتأكد أن Schema صحيحة.

```
npx prisma db push
```

باش تطبق تغييرات Models على Database.

```
npx prisma generate
```

باش تخلي كود NestJS يعرف Models والتغييرات الجديدة.

**الخلاصة:** `schema.prisma` هي التصميم، وPostgreSQL هي المكان اللي فيه البيانات الحقيقية، وPrisma Client هو الوسيط اللي كيسمح لـ NestJS تقرا وتكتب البيانات.

في الدرس الجاي غادي نشرحو الفرق بين `prisma db push` و`prisma migrate dev` بمثال واحد فيه إضافة وحذف Columns، باش تعرف إمتى تستعمل كل واحد.