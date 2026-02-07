قاعدة بيانات MySQL لمتجر نوفا (عينة)

ملخص
- ملفات: `sql/schema.sql` (مخطط)، `scripts/setup_db.js` (نص إعداد بالـNode.js).
- يعتمد على MySQL/MariaDB و`mysql2` Node.js.

التثبيت والتشغيل (محلياً)
1. افتح موجه الأوامر في مجلد المشروع (`d:\htdocs\toop`).
2. ثبّت الحزم:

```bash
npm install
```

3. شغّل السكربت مع متغيرات البيئة المناسبة. مثال:

```bash
DB_HOST=127.0.0.1 DB_USER=root DB_PASS=yourpass node scripts/setup_db.js
```

أو على Windows (PowerShell):

```powershell
$env:DB_HOST='127.0.0.1'; $env:DB_USER='root'; $env:DB_PASS='yourpass'; node scripts/setup_db.js
```

ماذا يفعل السكربت
- ينشئ قاعدة البيانات `nova_store` إن لم تكن موجودة.
- ينشئ الجداول: `users`, `categories`, `products`, `cart_items`, `orders`, `order_items`.
- يضيف بيانات تجريبية (بعض التصنيفات والمنتجات ومستخدم أدمن).

ملاحظات أمان
- في المثال تم إدخال كلمة مرور الأدمن كنص واضح لأغراض التهيئة فقط. يجب استبدالها لاحقًا بتشفير/هاش (bcrypt) وإعداد آليات إدارة المستخدمين الحقيقية.
- في الإنتاج: استخدم مستخدم بامتيازات محدودة، ورفع إعدادات الأمان للفريق.

هل تريد أن أستبدل كلمة السر بالنص المشفر، أو أعدّل السكربت للعمل مع PostgreSQL بدلاً من MySQL؟