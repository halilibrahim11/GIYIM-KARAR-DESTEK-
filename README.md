

\# Giyim Karar Destek Sistemi (KDS)



Bu proje, bir perakende işletmesinin satış verilerini analiz etmek, envanter yönetimini sağlamak ve mağaza performanslarını takip etmek amacıyla geliştirilmiş web tabanlı bir \*\*Karar Destek Sistemi\*\* uygulamasıdır.



\## 🛠 Kullanılan Teknolojiler



\* \*\*Backend:\*\* Node.js, Express.js

\* \*\*Veritabanı:\*\* MySQL

\* \*\*Güvenlik:\*\* Bcrypt (Şifre Karma)

\* \*\*Bağımlılık Yönetimi:\*\* npm

\* \*\*Arayüz:\*\* HTML, CSS ve JavaScript (Statik dosyalar üzerinden servis edilmektedir)



\## 📊 Veritabanı Şeması



!\[Veritabanı Şeması](giyim_kds_db.jpeg)



Sistemin kalbi, satışların sezonluk ve mağaza bazlı takibine olanak tanıyan ilişkisel bir veritabanı yapısıdır.



\*\*İlişki Yapısı:\*\*



\* \*\*Satislar (Satışlar):\*\* Mağazalar, ürünler ve sezonlar arasındaki bağlantıyı kurarak adet ve yıl bazlı verileri tutar.

\* \*\*Urunler (Ürünler):\*\* Kategori bazlı fiyatlandırılmış ürün bilgilerini içerir.

\* \*\*Magazalar (Mağazalar):\*\* Farklı şubelerin isim bilgilerini depolar.

\* \*\*Kullanicilar (Kullanıcılar):\*\* Admin paneline erişim için yetkilendirilmiş personeli tanımlar.



\## 🚀 Öne Çıkan Özellikler



\* \*\*Kapsamlı CRUD Operasyonları:\*\* Admin paneli üzerinden ürünlerin, mağazaların ve kategorilerin eklenmesi, güncellenmesi, listelenmesi ve silinmesi.

\* \*\*Gelişmiş Analizler:\*\* Yıl ve sezon bazlı toplam satış adetlerinin hesaplanması.

\* \*\*Gelir Takibi:\*\* Satılan ürün adedi ve birim fiyat üzerinden toplam ciro analizi.

\* \*\*Güvenli Kimlik Doğrulama:\*\* Admin kullanıcıları için şifrelerin Bcrypt ile şifrelendiği kayıt ve giriş sistemi.

\* \*\*Dashboard:\*\* Toplam ürün sayısı ve mağaza bazlı performans göstergeleri.



\## ⚙️ Kurulum ve Çalıştırma



1\. \*\*Projeyi Klonlayın:\*\*

```bash

git clone https://github.com/kullaniciadi/proje-adi.git



```





2\. \*\*Bağımlılıkları Yükleyin:\*\*

```bash

npm install



```





3\. \*\*Veritabanı Yapılandırması:\*\* `dbConfig.js` dosyasını kendi MySQL bilgilerinizle güncelleyin.

```javascript

const dbConfig = {

&nbsp; host: 'localhost',

&nbsp; user: 'root',

&nbsp; password: 'sifreniz',

&nbsp; database: 'nodejs'

};



```





4\. \*\*Uygulamayı Başlatın:\*\*

```bash

node index.js



```





5\. \*\*Erişim:\*\* Tarayıcınızdan `http://localhost:3000` adresine gidin.



\## 📂 Proje Yapısı



\* `index.js`: API uç noktaları, CRUD mantığı ve sunucu ayarları.

\* `dbConfig.js`: Veritabanı bağlantı konfigürasyonu.

\* `admin/`: Dashboard, ürün yönetimi ve satış takip sayfalarını içeren frontend dosyaları.



\---

