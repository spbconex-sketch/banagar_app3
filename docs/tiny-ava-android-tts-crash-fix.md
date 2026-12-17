# رفع کرش موتور سیستمی آوا (Android TTS) — راهکار کد و آزمون

## شواهد
گزارش واقعی اندروید: `UninitializedPropertyAccessException: lateinit property engine has not been initialized` در `TinyAvaTtsService.onLoadLanguage(TinyAvaTtsService.kt:59)` هنگام `TextToSpeechService.onCreate`. موتور Google سالم است. این خطا مربوط به مخزن مستقل `mallahyari/tiny-ava` است و نه خود بناگر.

## علت در کد منبع
`TinyAvaTtsService` فیلد `private val engine: TinyAvaEngine by lazy { (application as TinyAvaApp).engine }` دارد؛ `super.onCreate()` ممکن است `onLoadLanguage()` را فراخوانی کند و دسترسی به فیلد `lateinit engine` در `TinyAvaApp` در آن لحظه خطا می‌دهد.

## وصله پیشنهادی برای مخزن tiny-ava
در `android-app/app/src/main/java/com/oncillaai/tinyava/tts/TinyAvaTtsService.kt`:

```diff
-    private val engine: TinyAvaEngine by lazy { (application as TinyAvaApp).engine }
+    // Independent of TinyAvaApp.engine lateinit initialization order.
+    // getInstance is synchronized and uses the application context.
+    private val engine: TinyAvaEngine by lazy(LazyThreadSafetyMode.SYNCHRONIZED) {
+        TinyAvaEngine.getInstance(applicationContext)
+    }
```

همچنین هنگام شکست `ensureLoaded()` خطای واقعی را لاگ کنید، وضعیت خطا را به UI نشان دهید و در `onSynthesizeText` قبل از `callback.start` آماده بودن موتور را تضمین کنید. خطای بارگذاری مدل نباید با `runCatching` بی‌صدا پنهان شود. هرگز روی thread اصلی مدل ONNX را بارگذاری نکنید. اگر `settingsStore` نیز مقداردهی نشده باشد، آن را با دسترسی امن و مقدار پیش‌فرض کنترل کنید.

## زنجیره آزمون اجباری فقط اندروید
- [ ] وصله در **مخزن اصلی tiny-ava یا fork مجاز** اعمال شود؛ بدون دسترسی نوشتن به مخزن ثالث، این سند جایگزین اصلاح آن مخزن نیست.
- [ ] `./gradlew testDebugUnitTest assembleDebug` موفق شود.
- [ ] APK اصلاح‌شده با همان applicationId و امضای سازگار روی دستگاه نصب/به‌روزرسانی شود؛ داده‌ها پاک نشوند.
- [ ] Settings → Text-to-speech → Preferred engine → tiny-ava: سرویس بدون crash انتخاب شود.
- [ ] «Listen to an example» و `TextToSpeech.speak` از برنامه مستقل و از بناگر با خروجی شنیداری واقعی تست شوند.
- [ ] اتصال بومی بناگر، میکروفون و مکالمه دوطرفه جداگانه تست شوند.
- [ ] فقط پس از تست موفق، لینک APK نهایی منتشر شود.

وضعیت: **تحلیل کد و وصله پیشنهادی؛ بدون ساخت APK و بدون تست واقعی دستگاه**. اطلاعات قبلی بناگر نباید حذف شوند.
