const http = require('http');
const express = require('express');
const mysql = require('mysql');
const dbConfig = require('./dbConfig');
const path = require('path');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const saltRounds = 10;

const app = express();

// Middleware Ayarları
app.use(express.static(path.join(__dirname, 'admin')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// --- SAYFA YÖNLENDİRMELERİ (ROUTING) ---

app.get('/', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  connection.query('SELECT * FROM urunler', (error, results) => {
    if (error) throw error;
    res.send('<h1>Admin Panel</h1><ul>' + results.map(urun => `<li>${urun.urun_ad}</li>`).join('') + '</ul>');
    connection.end();
  });
});

app.get('/admin/login', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'login.html')));
app.get('/admin/register', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'register.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'index.html')));
app.get('/admin/urunler', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'products.html')));
app.get('/admin/magazalar', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'stores.html')));
app.get('/admin/sezonlar', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'sezon.html')));
app.get('/admin/kategoriler', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'categories.html')));
app.get('/admin/satislar', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'sales.html')));

// --- VERİ ÇEKME İŞLEMLERİ (READ) ---

app.get('/admin/fetch-sales-by-year-and-season', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const query = `
        SELECT s.yil, sz.sezon_ad, COUNT(s.satis_id) AS toplam_satis
        FROM satislar s
        JOIN sezonlar sz ON s.sezon_id = sz.sezon_id
        GROUP BY s.yil, sz.sezon_ad
        ORDER BY s.yil DESC, sz.sezon_ad ASC
    `;
  connection.query(query, (error, results) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'Veri çekilemedi.' });
    res.json(results);
  });
});

app.get('/admin/fetch', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const query = `
    SELECT COUNT(*) AS total_products, SUM(u.fiyat * s.satis_adedi) AS total_revenue
    FROM urunler u
    LEFT JOIN satislar s ON u.urun_id = s.urun_id
  `;
  connection.query(query, (error, results) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'İstatistik hatası.' });
    res.json(results);
  });
});

app.get('/admin/fetch-stores', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const query = `SELECT m.*, COUNT(s.satis_id) AS toplam_satis FROM magazalar m LEFT JOIN satislar s ON m.magaza_id = s.magaza_id GROUP BY m.magaza_id`;
  connection.query(query, (error, results) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'Mağazalar çekilemedi.' });
    res.json(results);
  });
});

app.get('/admin/fetch-categories', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const query = `SELECT k.*, COUNT(u.urun_id) AS urun_sayisi FROM kategoriler k LEFT JOIN urunler u ON k.kategori_id = u.kategori_id GROUP BY k.kategori_id`;
  connection.query(query, (error, results) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'Kategoriler çekilemedi.' });
    res.json(results);
  });
});

app.get('/admin/fetch-products', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const query = `SELECT u.*, k.kategori_ad FROM urunler u JOIN kategoriler k ON u.kategori_id = k.kategori_id`;
  connection.query(query, (error, results) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'Ürünler çekilemedi.' });
    res.json(results);
  });
});

// --- YENİ CRUD İŞLEMLERİ (CREATE, UPDATE, DELETE) ---

// Ürün Ekle
app.post('/admin/urun-ekle', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const { urun_ad, kategori_id, fiyat } = req.body;
  const query = 'INSERT INTO urunler (urun_ad, kategori_id, fiyat) VALUES (?, ?, ?)';
  connection.query(query, [urun_ad, kategori_id, fiyat], (error) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'Ekleme başarısız.' });
    res.json({ message: 'Başarıyla eklendi.' });
  });
});

// Ürün Güncelle
app.post('/admin/urun-guncelle/:id', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const { urun_ad, kategori_id, fiyat } = req.body;
  const query = 'UPDATE urunler SET urun_ad = ?, kategori_id = ?, fiyat = ? WHERE urun_id = ?';
  connection.query(query, [urun_ad, kategori_id, fiyat, req.params.id], (error) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'Güncelleme hatası.' });
    res.json({ message: 'Güncellendi.' });
  });
});

// Ürün Sil
app.get('/admin/urun-sil/:id', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  connection.query('DELETE FROM urunler WHERE urun_id = ?', [req.params.id], (error) => {
    connection.end();
    if (error) return res.status(500).json({ error: 'Silme hatası.' });
    res.json({ message: 'Silindi.' });
  });
});

// Kategori Ekle/Sil
app.post('/admin/kategori-ekle', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  connection.query('INSERT INTO kategoriler (kategori_ad) VALUES (?)', [req.body.kategori_ad], (err) => {
    connection.end();
    res.json({ message: err ? 'Hata' : 'Eklendi' });
  });
});

app.get('/admin/kategori-sil/:id', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  connection.query('DELETE FROM kategoriler WHERE kategori_id = ?', [req.params.id], (err) => {
    connection.end();
    res.json({ message: err ? 'Hata' : 'Silindi' });
  });
});

// Mağaza Ekle/Sil
app.post('/admin/magaza-ekle', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  connection.query('INSERT INTO magazalar (magaza_ad) VALUES (?)', [req.body.magaza_ad], (err) => {
    connection.end();
    res.json({ message: err ? 'Hata' : 'Eklendi' });
  });
});

app.get('/admin/magaza-sil/:id', (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  connection.query('DELETE FROM magazalar WHERE magaza_id = ?', [req.params.id], (err) => {
    connection.end();
    res.json({ message: err ? 'Hata' : 'Silindi' });
  });
});

// --- KULLANICI İŞLEMLERİ (AUTH) ---

app.post('/register-post', async (req, res) => {
  const connection = mysql.createConnection(dbConfig);
  const { admin_adsoyad, admin_mail, admin_password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(admin_password, saltRounds);
    const query = 'INSERT INTO kullanicilar (admin_adsoyad, admin_mail, admin_password) VALUES (?, ?, ?)';
    connection.query(query, [admin_adsoyad, admin_mail, hashedPassword], (error) => {
      connection.end();
      if (error) return res.status(500).json({ error: 'Kayıt hatası.' });
      res.json({ message: 'Kayıt başarılı.' });
    });
  } catch (error) {
    res.status(500).json({ error: 'Hashing hatası.' });
  }
});

app.post('/login-post', async (req, res) => {
  const connection = mysql.createConnection(dbConfig); // Bağlantı eklendi
  const { admin_mail, admin_password } = req.body;
  const query = 'SELECT * FROM kullanicilar WHERE admin_mail = ?'; // Tablo adı düzeltildi
  
  connection.query(query, [admin_mail], async (error, results) => {
    connection.end();
    if (error || results.length === 0) return res.status(401).json({ message: 'Geçersiz bilgiler.' });

    const match = await bcrypt.compare(admin_password, results[0].admin_password);
    if (match) {
      res.json({ message: 'Giriş başarılı.' });
    } else {
      res.status(401).json({ message: 'Şifre hatalı.' });
    }
  });
});

// --- SUNUCU BAŞLATMA ---

const server = http.createServer(app);
server.listen(3000, () => {
  console.log('Admin Paneli CRUD desteğiyle http://localhost:3000 üzerinde aktif!');
});