/* ============================================
   OYUN VERİLERİ — Tüm JSON veriler gömülü
   ============================================ */

const GAME_DATA = {
  npcs: {
    manager:    { name: "Yönetici",     avatar: "👨‍💼", role: "Proje Yöneticisi" },
    it_support: { name: "IT Destek",    avatar: "🔧", role: "Teknik Uzman" },
    employee:   { name: "Geliştirici",  avatar: "👩‍💻", role: "Yazılım Mühendisi" },
    qa:         { name: "QA Uzmanı",    avatar: "🔍", role: "Kalite Kontrol" },
    customer:   { name: "Müşteri",      avatar: "🧑‍💼", role: "Proje Sponsor" }
  },

  weeks: [
    { week:1, theme:"📋 Gereksinim Analizi", msg:"Proje başlıyor! Müşterinin ne istediğini anlamalısın.", tasks:["ch2_req_func","ch2_req_nonfunc","ch2_scenario_req","ch2_req_conveyor"] },
    { week:2, theme:"🎭 Use Case & Süreç", msg:"Aktörleri ve senaryoları modelleme zamanı.", tasks:["ch2_usecase_modeling","ch2_process_cleanup","ch2_testing_stages"] },
    { week:3, theme:"🗃️ Veri & Etkileşim", msg:"ER diyagramı ve Sequence Diagram ile modelle.", tasks:["ch3_erd_design","ch3_sequence_diagram","ch3_state_machine"] },
    { week:4, theme:"🧬 OOP Analiz", msg:"Sınıf diyagramları ve OOP prensipleriyle tasarımı güçlendir.", tasks:["ch4_class_diagram","ch4_oop_crossword"] },
    { week:5, theme:"🏗️ Mimari Tasarım", msg:"Sistem mimarisini sağlam temeller üzerine kur!", tasks:["ch5_architecture_maze","ch3_system_tower","ch6_layered_tetris"] },
    { week:6, theme:"📊 Proje Yönetimi", msg:"Iron Triangle dengesini koru, kaynakları yönet!", tasks:["ch6_iron_triangle","ch6_resource_auction","ch7_agile_sprint"] },
    { week:7, theme:"🚀 Deployment & Final", msg:"Teknoloji stack'ini seç ve sistemi canlıya al!", tasks:["ch8_tech_stack_recipe","ch8_system_detective"] }
  ],

  tasks: {
    ch2_req_func: {
      id:"ch2_req_func", title:"Gereksinim Avı: Fonksiyonel İstekler", npc:"manager", ui:"sorting",
      description:"Kullanıcının isteklerini analiz edip Fonksiyonel olanları ayıkla.",
      learning:"Fonksiyonel gereksinimler", duration_days:1,
      outcome:{time:5,score:25,budget:-2},
      content: {
        categories: ["Fonksiyonel", "Non-Fonksiyonel"],
        items: [
          {text:"Kullanıcı sisteme giriş yapabilmeli", cat:"Fonksiyonel"},
          {text:"Sistem 99.9% uptime sağlamalı", cat:"Non-Fonksiyonel"},
          {text:"Ürün arama ve filtreleme yapılabilmeli", cat:"Fonksiyonel"},
          {text:"Sayfa 2 saniyede yüklenmeli", cat:"Non-Fonksiyonel"},
          {text:"Sipariş oluşturulabilmeli", cat:"Fonksiyonel"},
          {text:"Veriler şifrelenerek saklanmalı", cat:"Non-Fonksiyonel"},
          {text:"Rapor PDF olarak indirilebilmeli", cat:"Fonksiyonel"},
          {text:"Sistem 10.000 eşzamanlı kullanıcı desteklemeli", cat:"Non-Fonksiyonel"},
          {text:"Kullanıcı şifresini sıfırlayabilmeli", cat:"Fonksiyonel"},
          {text:"Mobil cihazlarda da çalışmalı", cat:"Non-Fonksiyonel"}
        ]
      }
    },
    ch2_req_nonfunc: {
      id:"ch2_req_nonfunc", title:"Gizli Kriterler: NFR Sınıflandırma", npc:"employee", ui:"sorting",
      description:"Kalite özelliklerini FURPS+ kategorilerine göre sınıflandır.",
      learning:"Non-Fonksiyonel gereksinimler (FURPS+)", duration_days:1,
      outcome:{time:5,score:30,budget:-3},
      content: {
        categories: ["Performance", "Security", "Usability", "Reliability"],
        items: [
          {text:"Sayfa yükleme süresi < 2sn", cat:"Performance"},
          {text:"Şifreler bcrypt ile hashlensin", cat:"Security"},
          {text:"Arayüz 3 tıkta hedefe ulaşmalı", cat:"Usability"},
          {text:"Sistem 7/24 çalışmalı", cat:"Reliability"},
          {text:"API yanıt süresi < 200ms", cat:"Performance"},
          {text:"SQL Injection koruması olmalı", cat:"Security"},
          {text:"Renk körü kullanıcıları desteklemeli", cat:"Usability"},
          {text:"Otomatik yedekleme yapılmalı", cat:"Reliability"},
          {text:"1000 eşzamanlı istek karşılanmalı", cat:"Performance"},
          {text:"İki faktörlü kimlik doğrulama", cat:"Security"}
        ]
      }
    },
    ch2_scenario_req: {
      id:"ch2_scenario_req", title:"Kayıp Senaryo: Gereksinimleri Dizme", npc:"qa", ui:"ordering",
      description:"Karmaşık senaryoyu analiz edip olayları doğru sıraya koy.",
      learning:"Senaryodan gereksinime", duration_days:1,
      outcome:{time:8,score:40,budget:-2},
      content: {
        correctOrder: [
          "Müşteri web sitesine girer",
          "Ürün kataloğuna göz atar",
          "Beğendiği ürünü sepete ekler",
          "Sepeti görüntüler ve miktarı ayarlar",
          "Ödeme sayfasına geçer",
          "Adres ve kargo bilgilerini girer",
          "Kredi kartı bilgilerini girer",
          "Siparişi onaylar",
          "Sistem onay e-postası gönderir",
          "Sipariş durumu takip edilebilir hale gelir"
        ]
      }
    },
    ch2_usecase_modeling: {
      id:"ch2_usecase_modeling", title:"Aktörlerin Yolu: Use Case Modelleme", npc:"manager", ui:"wiring",
      description:"Aktörleri doğru Use Case'lerle eşleştir.",
      learning:"Use Case Modelleme", duration_days:2,
      outcome:{time:12,score:60,budget:-5},
      content: {
        left: ["Müşteri","Müşteri","Müşteri","Admin","Admin","Sistem"],
        right: ["Sipariş Ver","Ürün Ara","Ödeme Yap","Kullanıcı Yönet","Rapor Oluştur","E-posta Gönder"],
        connections: [[0,0],[1,1],[2,2],[3,3],[4,4],[5,5]]
      }
    },
    ch2_testing_stages: {
      id:"ch2_testing_stages", title:"Kalite Doğrulama: Test Seviyeleri", npc:"qa", ui:"bug_smasher",
      description:"Test seviyelerine göre hatalı tanımları bul ve düzelt.",
      learning:"Yazılım test düzeyleri", duration_days:1,
      outcome:{time:9,score:55,budget:-4},
      content: {
        items: [
          {text:"Unit Test: Tek bir fonksiyonu izole olarak test eder", bug:false},
          {text:"Unit Test: Tüm sistemi baştan sona test eder", bug:true},
          {text:"Integration Test: Modüller arası etkileşimi test eder", bug:false},
          {text:"Integration Test: Sadece UI görünümünü kontrol eder", bug:true},
          {text:"System Test: Tüm sistemi bir bütün olarak test eder", bug:false},
          {text:"UAT: Geliştiriciler tarafından yapılır", bug:true},
          {text:"UAT: Son kullanıcı kabul testi — kullanıcı doğrular", bug:false},
          {text:"Regression Test: Yeni değişikliklerin eski kodu bozup bozmadığını kontrol eder", bug:false},
          {text:"Regression Test: Sadece yeni özellikler test edilir", bug:true},
          {text:"Smoke Test: Sistemin temel fonksiyonlarının çalıştığını hızlıca doğrular", bug:false}
        ]
      }
    },
    ch2_process_cleanup: {
      id:"ch2_process_cleanup", title:"Darboğaz Avı: Süreç Temizleme", npc:"employee", ui:"minesweeper",
      description:"İş akışındaki darboğazları (mayınları) bul!",
      learning:"İş akışı darboğaz tespiti", duration_days:1,
      outcome:{time:15,score:60,budget:-5},
      content: { rows:6, cols:8, mines:8 }
    },
    ch2_req_conveyor: {
      id:"ch2_req_conveyor", title:"Gereksinim Fabrikası: Hızlı Ayıklama", npc:"qa", ui:"conveyor",
      description:"Konveyör bandından akan gereksinimleri hızlıca doğru istasyonlara yönlendir!",
      learning:"Hızlı gereksinim sınıflandırma", duration_days:1,
      outcome:{time:4,score:35,budget:-2},
      content: {
        stations: ["Fonksiyonel", "Non-Fonksiyonel", "Kısıt"],
        items: [
          {text:"Kullanıcı giriş yapabilmeli", station:"Fonksiyonel"},
          {text:"Yanıt süresi < 1sn", station:"Non-Fonksiyonel"},
          {text:"Java kullanılacak", station:"Kısıt"},
          {text:"Ürün aranabilmeli", station:"Fonksiyonel"},
          {text:"99% uptime", station:"Non-Fonksiyonel"},
          {text:"Oracle DB zorunlu", station:"Kısıt"},
          {text:"Rapor alınabilmeli", station:"Fonksiyonel"},
          {text:"KVKK uyumlu olmalı", station:"Kısıt"},
          {text:"Sepete ürün eklenebilmeli", station:"Fonksiyonel"},
          {text:"Mobil uyumlu olmalı", station:"Non-Fonksiyonel"},
          {text:"Şifre sıfırlanabilmeli", station:"Fonksiyonel"},
          {text:"Linux sunucu kullanılacak", station:"Kısıt"},
          {text:"10K eşzamanlı kullanıcı", station:"Non-Fonksiyonel"},
          {text:"Bildirim gönderilebilmeli", station:"Fonksiyonel"},
          {text:"SSL zorunlu", station:"Kısıt"}
        ],
        speedMs: 3000
      }
    },
    ch3_system_tower: {
      id:"ch3_system_tower", title:"Sistem Kulesi: Mimari İnşaat", npc:"manager", ui:"tower",
      description:"Mimari katmanları doğru sırayla kuleye yerleştir.",
      learning:"Sistem mimarisi katmanları", duration_days:1,
      outcome:{time:10,score:75,budget:-5},
      content: {
        correctOrder: [
          "Veritabanı (PostgreSQL)",
          "Veri Erişim Katmanı (ORM)",
          "İş Mantığı Katmanı (Services)",
          "API Katmanı (REST Controller)",
          "Güvenlik Katmanı (Auth & HTTPS)",
          "Ön Yüz (React SPA)",
          "CDN & Load Balancer"
        ]
      }
    },
    ch3_sequence_diagram: {
      id:"ch3_sequence_diagram", title:"Mesaj Trafiği: Sequence Diagram", npc:"it_support", ui:"wiring",
      description:"Nesneler arası mesaj kablolarını doğru sırayla bağla.",
      learning:"Sequence Diagram ile etkileşim modelleme", duration_days:2,
      outcome:{time:7,score:50,budget:-4},
      content: {
        left: ["Müşteri","Web Arayüz","Sipariş Servisi","Ödeme Servisi","Veritabanı","Bildirim Servisi"],
        right: ["Login isteği gönderir","Sipariş formunu gösterir","Ödeme işlemini başlatır","Kartı doğrular","Siparişi kaydeder","Onay e-postası gönderir"],
        connections: [[0,0],[1,1],[2,2],[3,3],[4,4],[5,5]]
      }
    },
    ch3_erd_design: {
      id:"ch3_erd_design", title:"Veri Mimarı: ER Kavramları", npc:"employee", ui:"memory",
      description:"Hafıza kartlarını çevirerek ER kavram-tanım çiftlerini eşleştir.",
      learning:"ER Diyagramı kavramsal modelleme", duration_days:2,
      outcome:{time:8,score:55,budget:-5},
      content: {
        pairs: [
          {a:"Entity", b:"Gerçek dünya nesnesi (Müşteri, Ürün)"},
          {a:"Attribute", b:"Entity'nin özelliği (ad, fiyat)"},
          {a:"Primary Key", b:"Her kaydı benzersiz tanımlayan alan"},
          {a:"Foreign Key", b:"Başka tabloya referans veren alan"},
          {a:"1:N İlişki", b:"Bir müşterinin birden fazla siparişi"},
          {a:"M:N İlişki", b:"Öğrenci-Ders (ara tablo gerekir)"},
          {a:"Weak Entity", b:"Bağımsız var olamayan varlık"},
          {a:"Cardinality", b:"İlişkideki kayıt sayısı oranı"}
        ]
      }
    },
    ch3_state_machine: {
      id:"ch3_state_machine", title:"Durum Makinesi: Sipariş Döngüsü", npc:"manager", ui:"ordering",
      description:"Sipariş nesnesinin yaşam döngüsünü doğru sıraya diz.",
      learning:"State Machine Diagram", duration_days:1,
      outcome:{time:5,score:45,budget:-2},
      content: {
        correctOrder: [
          "Oluşturuldu",
          "Ödeme Bekleniyor",
          "Ödeme Onaylandı",
          "Hazırlanıyor",
          "Kargoya Verildi",
          "Taşınıyor",
          "Teslim Edildi"
        ]
      }
    },
    ch4_class_diagram: {
      id:"ch4_class_diagram", title:"Sınıf Diyagramı: Bug Smasher", npc:"employee", ui:"bug_smasher",
      description:"Sınıf Diyagramı kavramlarındaki hataları bul!",
      learning:"Class Diagram bileşenleri", duration_days:1,
      outcome:{time:6,score:40,budget:-3},
      content: {
        items: [
          {text:"Class: Nesnelerin şablonudur, attribute ve method içerir", bug:false},
          {text:"Class: Her class mutlaka abstract olmalıdır", bug:true},
          {text:"Inheritance: Alt sınıf, üst sınıfın özelliklerini miras alır", bug:false},
          {text:"Inheritance: Java'da çoklu kalıtım (multiple inheritance) desteklenir", bug:true},
          {text:"Encapsulation: Private alanlar getter/setter ile erişilir", bug:false},
          {text:"Polymorphism: Aynı metod farklı sınıflarda farklı davranır", bug:false},
          {text:"Association: İki sınıf arasındaki genel ilişkidir", bug:false},
          {text:"Composition: Parça, bütün olmadan da var olabilir", bug:true},
          {text:"Aggregation: Parça bağımsız var olabilir (has-a ilişkisi)", bug:false},
          {text:"Interface: Sadece metod imzaları içerir, gövde içermez", bug:false}
        ]
      }
    },
    ch4_oop_crossword: {
      id:"ch4_oop_crossword", title:"Kavram Labirenti: OOP Bulmacası", npc:"employee", ui:"crossword",
      description:"OOP terimlerini çapraz bulmacaya yerleştir!",
      learning:"OOP terminolojisi", duration_days:1,
      outcome:{time:4,score:35,budget:-2},
      content: {
        words: [
          {word:"KALITIM", clue:"Alt sınıfın üst sınıftan özellik alması", row:0, col:0, dir:"across"},
          {word:"SINIF", clue:"Nesnelerin oluşturulduğu şablon", row:0, col:0, dir:"down"},
          {word:"NESNE", clue:"Sınıftan türetilen somut örnek (instance)", row:2, col:2, dir:"across"},
          {word:"METOD", clue:"Sınıfın davranışını tanımlayan fonksiyon", row:1, col:4, dir:"down"},
          {word:"ALAN", clue:"Sınıfın veri saklayan özelliği (field)", row:4, col:0, dir:"across"}
        ]
      }
    },
    ch5_architecture_maze: {
      id:"ch5_architecture_maze", title:"Mimari Labirent: Karar Yolculuğu", npc:"it_support", ui:"maze",
      description:"Her kavşakta mimari karar! Doğru seçim çıkışa götürür.",
      learning:"Mimari karar verme: Monolith vs Microservices, SQL vs NoSQL", duration_days:1,
      outcome:{time:5,score:40,budget:-2},
      content: {
        questions: [
          {q:"Küçük takım, basit proje. Hangi mimari?", options:["Monolith","Microservices"], correct:0},
          {q:"Her servis bağımsız ölçeklenmeli. Hangi mimari?", options:["Monolith","Microservices"], correct:1},
          {q:"İlişkisel veri, ACID gereksinimi. Hangi DB?", options:["SQL (PostgreSQL)","NoSQL (MongoDB)"], correct:0},
          {q:"Esnek şema, yatay ölçekleme. Hangi DB?", options:["SQL","NoSQL"], correct:1},
          {q:"Standart CRUD API. Hangi stil?", options:["REST","GraphQL"], correct:0},
          {q:"İç içe ilişkili veri, tek istekte çok kaynak. Hangi stil?", options:["REST","GraphQL"], correct:1}
        ]
      }
    },
    ch6_iron_triangle: {
      id:"ch6_iron_triangle", title:"Üçlü Denge: Proje Yönetimi", npc:"manager", ui:"balance_beam",
      description:"10 karar boyunca Iron Triangle'ı dengede tut!",
      learning:"Iron Triangle (Scope-Time-Cost)", duration_days:2,
      outcome:{time:7,score:55,budget:-3},
      content: {
        scenarios: [
          {title:"Kapsam Kayması", desc:"Müşteri 3 yeni özellik istiyor.", choices:[
            {text:"Hepsini kabul et", effect:{scope:20,time:15,cost:10}},
            {text:"1 tanesini kabul et", effect:{scope:7,time:5,cost:3}},
            {text:"Reddet", effect:{scope:0,time:0,cost:0,satisfaction:-10}}
          ]},
          {title:"Geliştirici Krizi", desc:"2 geliştirici istifa etti.", choices:[
            {text:"Yeni geliştirici kirala", effect:{scope:0,time:5,cost:15}},
            {text:"Mevcut takımla devam", effect:{scope:-10,time:20,cost:0}},
            {text:"Freelancer tut", effect:{scope:0,time:3,cost:10}}
          ]},
          {title:"Teknoloji Değişikliği", desc:"Yeni framework daha performanslı.", choices:[
            {text:"Geçiş yap", effect:{scope:5,time:15,cost:10}},
            {text:"Mevcut kalsın", effect:{scope:0,time:0,cost:0}},
            {text:"Pilot proje yap", effect:{scope:3,time:8,cost:5}}
          ]},
          {title:"Test Bütçesi", desc:"QA ekibi daha fazla zaman istiyor.", choices:[
            {text:"Tam test yap", effect:{scope:0,time:10,cost:8}},
            {text:"Sadece kritik testler", effect:{scope:0,time:3,cost:2}},
            {text:"Test atla", effect:{scope:0,time:0,cost:0,risk:20}}
          ]},
          {title:"Müşteri Toplantısı", desc:"Müşteri demo görmek istiyor.", choices:[
            {text:"Detaylı demo hazırla", effect:{scope:0,time:5,cost:3,satisfaction:15}},
            {text:"Basit ekran görüntüsü", effect:{scope:0,time:1,cost:0,satisfaction:5}},
            {text:"Erteleme iste", effect:{scope:0,time:0,cost:0,satisfaction:-10}}
          ]}
        ]
      }
    },
    ch6_resource_auction: {
      id:"ch6_resource_auction", title:"Kaynak Müzayedesi: Bütçe Savaşı", npc:"manager", ui:"auction",
      description:"100 birim bütçeyle müzayededen en iyi kaynakları topla!",
      learning:"Kaynak planlama, bütçe yönetimi", duration_days:1,
      outcome:{time:5,score:45,budget:-6},
      content: {
        budget: 100,
        resources: [
          {name:"PostgreSQL Sunucusu",  desc:"Zorunlu — veritabanı", value:20, essential:true, minBid:10},
          {name:"Senior Geliştirici",   desc:"Deneyimli, hızlı üretim", value:18, essential:false, minBid:15},
          {name:"Junior Geliştirici",   desc:"Ucuz ama yavaş", value:8, essential:false, minBid:5},
          {name:"CI/CD Aracı (Pro)",    desc:"Otomatik deploy — lüks", value:12, essential:false, minBid:8},
          {name:"CI/CD Aracı (Free)",   desc:"Açık kaynak alternatif", value:10, essential:false, minBid:2},
          {name:"UX Designer",          desc:"Kullanıcı deneyimi uzmanı", value:14, essential:false, minBid:10},
          {name:"Cloud Hosting",        desc:"AWS/Azure — zorunlu", value:16, essential:true, minBid:12},
          {name:"Security Audit",       desc:"Güvenlik denetimi", value:15, essential:false, minBid:8}
        ]
      }
    },
    ch6_layered_tetris: {
      id:"ch6_layered_tetris", title:"Katmanlı Mimari: Mimari Tetris", npc:"it_support", ui:"tetris_layers",
      description:"Düşen bileşenleri doğru mimari katmana yerleştir!",
      learning:"Layered Architecture", duration_days:1,
      outcome:{time:6,score:50,budget:-3},
      content: {
        layers: ["Presentation","Business Logic","Data Access","Database"],
        blocks: [
          {name:"React Component", layer:"Presentation"},
          {name:"HTML Template", layer:"Presentation"},
          {name:"CSS Stylesheet", layer:"Presentation"},
          {name:"REST Controller", layer:"Presentation"},
          {name:"OrderService", layer:"Business Logic"},
          {name:"PaymentValidator", layer:"Business Logic"},
          {name:"BusinessRule", layer:"Business Logic"},
          {name:"AuthService", layer:"Business Logic"},
          {name:"UserRepository", layer:"Data Access"},
          {name:"OrderDAO", layer:"Data Access"},
          {name:"ORM Mapper", layer:"Data Access"},
          {name:"QueryBuilder", layer:"Data Access"},
          {name:"SQL Table", layer:"Database"},
          {name:"Stored Procedure", layer:"Database"},
          {name:"Index", layer:"Database"},
          {name:"Migration Script", layer:"Database"}
        ]
      }
    },
    ch7_agile_sprint: {
      id:"ch7_agile_sprint", title:"Sprint Planlama: Scrum Simülasyonu", npc:"manager", ui:"timeline",
      description:"User story'leri sprint'lere dağıt. Velocity: her sprint max 20 SP!",
      learning:"Scrum: Sprint, Backlog, Velocity", duration_days:2,
      outcome:{time:8,score:60,budget:-4},
      content: {
        sprintCapacity: 20,
        sprintCount: 3,
        stories: [
          {name:"Kullanıcı Girişi", sp:5, priority:1},
          {name:"Ürün Listeleme", sp:8, priority:2},
          {name:"Sepet İşlemleri", sp:8, priority:3},
          {name:"Ödeme Entegrasyonu", sp:13, priority:4},
          {name:"Sipariş Takibi", sp:5, priority:5},
          {name:"Admin Paneli", sp:8, priority:6},
          {name:"E-posta Bildirimi", sp:3, priority:7},
          {name:"Raporlama", sp:5, priority:8}
        ]
      }
    },
    ch8_system_detective: {
      id:"ch8_system_detective", title:"Sistem Dedektifi: Arıza Soruşturması", npc:"it_support", ui:"detective",
      description:"Sistem çöktü! Kanıtları analiz edip kök nedeni bul.",
      learning:"Root cause analysis, log analizi", duration_days:2,
      outcome:{time:8,score:60,budget:-4},
      content: {
        sources: {
          "📋 Log Dosyası": [
            "10:00:01 — INFO: Sistem başlatıldı",
            "10:15:22 — WARN: DB bağlantı havuzu %80 dolu",
            "10:30:45 — ERROR: DB bağlantı zaman aşımı (timeout: 30s)",
            "10:31:02 — ERROR: Connection pool exhausted — 0 available",
            "10:31:15 — FATAL: Uygulama yanıt vermiyor (health check failed)"
          ],
          "👤 Kullanıcı Şikayetleri": [
            "\"Saat 10:30 civarı sipariş veremedim, sayfa dondu\"",
            "\"Ödeme sayfası 'sunucu hatası' verdi\"",
            "\"Sabah erken saatlerde sorun yoktu, öğlene doğru başladı\""
          ],
          "📊 Performans Grafiği": [
            "CPU: %35 (normal)",
            "RAM: %60 (normal)",
            "DB Bağlantı Sayısı: 10:00'da 5 → 10:15'te 40 → 10:30'da 50 (MAX)",
            "Aktif Kullanıcı: 10:00'da 50 → 10:30'da 500 (10x artış)"
          ],
          "💻 Kod İncelemesi": [
            "OrderService.java: Her istekte yeni DB bağlantısı açılıyor",
            "connection.close() çağrısı catch bloğunda eksik",
            "Connection pool max_size: 50 (sabit, ölçeklenmiyor)",
            "Retry mekanizması yok — ilk hatada exception fırlatıyor"
          ]
        },
        hypotheses: [
          {text:"CPU aşırı yüklenmesi nedeniyle sistem çöktü", correct:false},
          {text:"DB bağlantı havuzu tükendi — bağlantı sızıntısı (connection leak)", correct:true},
          {text:"Kullanıcı sayısı arttığı için RAM yetersiz kaldı", correct:false}
        ],
        correctClues: ["DB bağlantı zaman aşımı","Connection pool exhausted","connection.close() eksik","DB Bağlantı Sayısı: 50 (MAX)"]
      }
    },
    ch8_tech_stack_recipe: {
      id:"ch8_tech_stack_recipe", title:"Teknoloji Tarifi: Stack Simyası", npc:"it_support", ui:"recipe",
      description:"Doğru bileşenleri birleştirerek çalışan sistem kur. Uyumsuzlar patlatır!",
      learning:"Teknoloji stack seçimi, uyumluluk", duration_days:1,
      outcome:{time:5,score:45,budget:-3},
      content: {
        target: "Güvenli ve ölçeklenebilir e-ticaret sistemi",
        requiredSlots: ["Frontend","Backend","Database","Cache","Auth","Hosting"],
        ingredients: [
          {name:"React", slot:"Frontend", group:"frontend"},
          {name:"Angular", slot:"Frontend", group:"frontend"},
          {name:"Vue.js", slot:"Frontend", group:"frontend"},
          {name:"Node.js", slot:"Backend", group:"backend"},
          {name:"Spring Boot", slot:"Backend", group:"backend"},
          {name:"Django", slot:"Backend", group:"backend"},
          {name:"PostgreSQL", slot:"Database", group:"db"},
          {name:"MongoDB", slot:"Database", group:"db"},
          {name:"MySQL", slot:"Database", group:"db"},
          {name:"Redis", slot:"Cache", group:"cache"},
          {name:"Memcached", slot:"Cache", group:"cache"},
          {name:"JWT", slot:"Auth", group:"auth"},
          {name:"OAuth 2.0", slot:"Auth", group:"auth"},
          {name:"AWS", slot:"Hosting", group:"hosting"},
          {name:"Azure", slot:"Hosting", group:"hosting"},
          {name:"jQuery", slot:"Frontend", group:"frontend"},
        ],
        incompatible: [
          ["React","Angular"],["React","Vue.js"],["Angular","Vue.js"],
          ["React","jQuery"],["Angular","jQuery"],["Vue.js","jQuery"]
        ]
      }
    }
  },

  tooltips: {
    ch2_req_func: "Fonksiyonel gereksinimleri ayıklamayı öğrendiniz. Süre +5, Score +25, Bütçe -2%",
    ch2_req_nonfunc: "FURPS+ sınıflandırmasıyla NFR'leri kategorize ettiniz. Süre +5, Score +30, Bütçe -3%",
    ch2_scenario_req: "Senaryodan gereksinim çıkarmayı öğrendiniz. Süre +8, Score +40, Bütçe -2%",
    ch2_usecase_modeling: "Aktör-UseCase eşleştirmesiyle modelleme yaptınız. Süre +12, Score +60, Bütçe -5%",
    ch2_testing_stages: "Yazılım test seviyelerini (Unit→Integration→System→UAT) öğrendiniz. Süre +9, Score +55, Bütçe -4%",
    ch2_process_cleanup: "İş akışındaki darboğazları tespit ettiniz. Süre +15, Score +60, Bütçe -5%",
    ch2_req_conveyor: "Zaman baskısı altında gereksinimleri hızlıca sınıflandırdınız. Süre +4, Score +35, Bütçe -2%",
    ch3_system_tower: "Mimari katmanları doğru sırayla inşa ettiniz. Süre +10, Score +75, Bütçe -5%",
    ch3_sequence_diagram: "Sequence Diagram ile nesne etkileşimlerini modellediniz. Süre +7, Score +50, Bütçe -4%",
    ch3_erd_design: "ER kavramlarını (Entity, Attribute, Relationship, Cardinality) öğrendiniz. Süre +8, Score +55, Bütçe -5%",
    ch3_state_machine: "State Machine ile nesne durumlarını ve geçişlerini modellediniz. Süre +5, Score +45, Bütçe -2%",
    ch4_class_diagram: "Class Diagram bileşenlerini (Class, Inheritance, Encapsulation) öğrendiniz. Süre +6, Score +40, Bütçe -3%",
    ch4_oop_crossword: "OOP terminolojisini bulmacayla pekiştirdiniz. Süre +4, Score +35, Bütçe -2%",
    ch5_architecture_maze: "Monolith vs Microservices, SQL vs NoSQL trade-off'larını deneyimlediniz. Süre +5, Score +40, Bütçe -2%",
    ch6_iron_triangle: "Iron Triangle'ı dengede tutarak proje yönetimi yaptınız. Süre +7, Score +55, Bütçe -3%",
    ch6_resource_auction: "Müzayedede bütçe yönetimi ve kaynak planlaması yaptınız. Süre +5, Score +45, Bütçe -6%",
    ch6_layered_tetris: "Katmanlı mimari prensiplerini uyguladınız. Süre +6, Score +50, Bütçe -3%",
    ch7_agile_sprint: "Sprint planlama, velocity ve backlog yönetimi yaptınız. Süre +8, Score +60, Bütçe -4%",
    ch8_system_detective: "Root cause analysis ile sistem arızasının kök nedenini buldunuz. Süre +8, Score +60, Bütçe -4%",
    ch8_tech_stack_recipe: "Teknoloji bileşenlerinin uyumluluğunu ve stack seçimini öğrendiniz. Süre +5, Score +45, Bütçe -3%"
  },

  dialogues: {
    manager: [
      {text:"Yeni proje için gereksinim toplamalısın. Fonksiyonel olanları ayıkla!", tasks:["ch2_req_func"]},
      {text:"Proje kısıtları arasında denge kurmak zorundasın. Iron Triangle'ı yönet!", tasks:["ch6_iron_triangle"]},
      {text:"Kaynak ihalesi başlıyor. Sınırlı bütçeyle en iyi takımı kur.", tasks:["ch6_resource_auction"]},
      {text:"Agile'a geçiyoruz. Sprint'leri planlamalı ve backlog'u organize etmelisin.", tasks:["ch7_agile_sprint"]},
      {text:"Sipariş durumlarının yaşam döngüsünü modellemen gerekiyor.", tasks:["ch3_state_machine"]},
      {text:"Mimari katmanları doğru sırayla inşa etmelisin.", tasks:["ch3_system_tower"]},
      {text:"Aktörleri doğru Use Case'lerle eşleştirerek diyagramı tamamla.", tasks:["ch2_usecase_modeling"]}
    ],
    it_support: [
      {text:"Sistem çöktü ve müşteriler erişemiyor! Kök nedeni bulmalısın.", tasks:["ch8_system_detective"]},
      {text:"Mimari kararlar vermemiz gerekiyor. Monolith mi, Microservices mı?", tasks:["ch5_architecture_maze"]},
      {text:"Teknoloji stack'i belirlemeliyiz. Doğru bileşenleri seç!", tasks:["ch8_tech_stack_recipe"]},
      {text:"Sistemin katmanlı mimarisini doğru kurmalısın.", tasks:["ch6_layered_tetris"]},
      {text:"Mesaj akışlarını Sequence Diagram ile modellemelisin.", tasks:["ch3_sequence_diagram"]}
    ],
    employee: [
      {text:"Kalite özelliklerini FURPS+ kategorilerine göre sınıflandır.", tasks:["ch2_req_nonfunc"]},
      {text:"OOP kavramlarını ne kadar iyi biliyorsun? Bulmacayı çöz!", tasks:["ch4_oop_crossword"]},
      {text:"Sınıf Diyagramı kavramlarındaki hataları bul ve düzelt!", tasks:["ch4_class_diagram"]},
      {text:"ER kavramlarını hafıza kartlarıyla pekiştir.", tasks:["ch3_erd_design"]},
      {text:"İş akışındaki darboğazları tespit et!", tasks:["ch2_process_cleanup"]}
    ],
    qa: [
      {text:"Senaryoyu analiz edip olayları doğru sıraya koy.", tasks:["ch2_scenario_req"]},
      {text:"Test seviyelerine göre hatalı tanımları bul!", tasks:["ch2_testing_stages"]},
      {text:"Gereksinimler çok hızlı geliyor! Hızlıca sınıflandır.", tasks:["ch2_req_conveyor"]}
    ]
  }
};
