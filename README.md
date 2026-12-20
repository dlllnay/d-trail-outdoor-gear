# D. Trail Outdoor Gear

TBL303 Web Tasarımı dersi projesi. Kocaeli Üniversitesi, Bilişim Sistemleri Mühendisliği. Dolunay Aksoy. D. Trail, “Dolunay’s Trail” adının kısa biçimidir.

## Çalıştırma

ZIP arşivini çıkar. Ana sayfayı bir statik web sunucusu üzerinden aç. Python yüklüyse arşivin açıldığı klasörde şu komut yeterlidir.

```text
python -m http.server 8000
```

Tarayıcıda `http://localhost:8000/` adresini aç. Sunucu, dosyaları olduğu gibi sunar. Uygulama için derleme, paket kurulumu veya sunucu tarafı uygulama kodu gerekmez. Google Haritalar için internet bağlantısı gerekir; katalog dosyaları, görseller ve Bootstrap pakete dahildir.

## İçerik

- `index.html` ana sayfadır. Ürün detayları `urun.html?id=...` adresini kullanır.
- `yonetim.html` ürün, duyuru, birim ve kurumsal sayfaları düzenleyen yerel paneldir.
- `assets/data.js` varsayılan veri kümesidir. Kalıcı ve tüm ziyaretçilere açık içerik güncellemesi için bunu düzenle ve statik dosyaları yeniden yayımla.
- Yönetim paneli kayıt ve ekleri IndexedDB’de saklar. Aynı tarayıcı profili ve aynı site adresinde görünürler. Sepet tarayıcının localStorage alanındadır. Tarayıcının site verileri temizlendiğinde varsayılan içerik geri gelir.
- Geri bildirim formu bir e-posta taslağı oluşturur. Örnek mağaza adresi, telefonu, ürünleri, fiyatları ve stokları sunum verisidir.
- `ekler/` duyuruya bağlı örnek PDF ve Word belgelerini içerir.

## Kaynak

waGGy by TemplatesJungle, ThemeWagon dağıtımı. Özgün tema atfı alt bilgide ve `assets/WAGGY-LISANS.txt` dosyasında yer alır. Projede waGGy tema CSS’si, Bootstrap 5.1.3 dağıtımı ve şablonun navigasyon, tanıtım, kategori ve ürün listeleme düzeni kullanılır.

- https://themewagon.com/themes/waggy/
- https://github.com/templatesJungle/waggy-pet-shop-free-website-template
- https://getbootstrap.com/docs/5.1/

Kamp ana görseli ve ekipman görselleri proje için OpenAI ImageGen ile üretildi. Görseller örnek ürünleri temsil eder.
