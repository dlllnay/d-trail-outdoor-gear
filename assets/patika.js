(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const html = (value = "") => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const money = new Intl.NumberFormat("tr-TR", {style:"currency", currency:"TRY", maximumFractionDigits:0});
  const dateLabel = new Intl.DateTimeFormat("tr-TR", {dateStyle:"medium", timeZone:"UTC"});
  const dates = date => dateLabel.format(new Date(`${date}T00:00:00Z`));
  const normalize = value => String(value).toLocaleLowerCase("tr").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/ı/g,"i");
  const productHref = id => `urun.html?id=${encodeURIComponent(id)}`;
  const categoryLinks = {barinma:"cadir-ve-barinma.html",yuruyus:"doga-yuruyusu.html",kamp:"kamp-yasami.html"};
  const unitLinks = {magaza:"magaza-ve-satis.html",destek:"musteri-iliskileri.html",depo:"depo-ve-lojistik.html"};
  const page = document.body.dataset.page.split(":");
  const params = new URLSearchParams(location.search);
  const drawing = {
    mountain:'<path d="M2 19 9 7l4 6 3-4 6 10H2Z"/><path d="m7.1 10.3 1.9 2.5 1.9-2.4"/>',
    logo:'<path d="M12 1.5 22 7.3v9.4L12 22.5 2 16.7V7.3L12 1.5Z"/><path d="m4.8 15.6 5-7.3 3.8 5.3 2.5-3.6 3.4 5.6M8.3 11l1.5 1.5 1.4-1.5"/>',
    tent:'<path d="m3 20 9-16 9 16H3Zm4 0 5-9 5 9M9.5 2l5 6m0-6-5 6"/>',
    lantern:'<path d="M8 8h8l2 11H6L8 8Zm2 0V6a2 2 0 0 1 4 0v2m-4 5h4m-7 9h10"/>',
    bag:'<path d="M5 8h14l1 13H4L5 8Zm4 2V6a3 3 0 1 1 6 0v4"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', plus:'<path d="M12 4v16M4 12h16"/>',
    pause:'<path d="M9 5v14m6-14v14"/>',play:'<path d="m9 5 10 7-10 7V5Z"/>',
    message:'<path d="M4 5h16v11H9l-5 4V5Zm4 4h8m-8 3h5"/>',
    box:'<path d="m3 8 9-4 9 4v10l-9 4-9-4V8Zm0 0 9 4 9-4m-9 4v10"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
    left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing[name] ?? ""}</svg>`;
  let db = window.PATIKA;
  let cart = {};
  let storageReady = true;
  const objectUrls = new Map();
  function resolveImage(path) {
    if (!(path instanceof Blob)) return path || "assets/kamp-hero.webp";
    if (!objectUrls.has(path)) objectUrls.set(path, URL.createObjectURL(path));
    return objectUrls.get(path);
  }
  function releaseImages() {
    for (const url of objectUrls.values()) URL.revokeObjectURL(url);
    objectUrls.clear();
  }
  window.addEventListener("pagehide", event => { if (!event.persisted) releaseImages(); });
  function announce(message) {
    const region = $("#activity");
    region.textContent = message;
    clearTimeout(announce.timer);
    announce.timer = setTimeout(() => { region.textContent = ""; }, 4000);
  }
  const brand = () => `<a class="mark" href="index.html">${icon("logo")}<span lang="en">${html(db.settings.name)}<small>Outdoor Gear</small></span></a>`;
  const nav = (title, href, active) => `<li class="nav-item"><a class="nav-link${active ? " active" : ""}" href="${href}"${active ? ' aria-current="page"' : ""}>${title}</a></li>`;
  const dropdown = (id, title, url, children) => `<li class="nav-item dropdown">
    <button id="${id}" class="nav-link dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">${title}</button>
    <ul class="dropdown-menu" aria-labelledby="${id}"><li><a class="dropdown-item fw-bold" href="${url}">${title} genel bakış</a></li>
    ${children.map(([label, link]) => `<li><a class="dropdown-item" href="${link}">${html(label)}</a></li>`).join("")}</ul>
  </li>`;
  function header() {
    $("#site-header").innerHTML = `
      <div class="utility"><div class="wrap"><span>${icon("pin")} İzmit, Kocaeli</span><a class="utility-end" href="iletisim.html">Ekipman seçimi için bize ulaş</a></div></div>
      <div class="site-navbar"><div class="wrap layout">
        ${brand()}
        <nav class="main-menu navbar navbar-expand-xl topnav" aria-label="Ana menü">
          <button class="navbar-toggler icon-button d-xl-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasNavbar" aria-controls="offcanvasNavbar" aria-label="Menüyü aç">${icon("menu")}</button>
          <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasNavbar" aria-labelledby="nav-title">
            <div class="offcanvas-header d-xl-none"><h2 id="nav-title" class="h5 mb-0">Menü</h2><button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Kapat"></button></div>
            <div class="offcanvas-body"><ul class="navbar-nav menu-list list-unstyled mb-0">
              ${nav("Ana Sayfa","index.html",page[0]==="home")}
              ${dropdown("products-menu","Ürünlerimiz","urunler.html",db.categories.map(c => [c.name,categoryLinks[c.id]]))}
              ${dropdown("units-menu","Birimlerimiz","birimler.html",db.units.map(u => [u.name,unitLinks[u.id]]))}
              ${nav("Duyurular","duyurular.html",page[0]==="announcements")}
              ${nav("Sayılarla D. Trail","sayilarla-patika.html",page[0]==="stats")}
              ${nav("Hakkımızda","hakkimizda.html",page[0]==="about")}
              ${nav("Misyon-Vizyon","misyon-vizyon.html",page[0]==="mission")}
              ${nav("İletişim","iletisim.html",page[0]==="contact")}
              <li class="nav-item d-xl-none"><a class="nav-link" href="yonetim.html">Yönetim Paneli</a></li>
            </ul></div>
          </div>
        </nav>
        <div class="navtools">
          <button class="icon-button" type="button" data-bs-toggle="collapse" data-bs-target="#search-tray" aria-expanded="false" aria-controls="search-tray" aria-label="Ürün ara">${icon("search")}</button>
          <a href="sepet.html" class="icon-button cart-link" aria-label="Sepetim">${icon("bag")}<span class="cart-label">Sepet</span><span id="cart-count" aria-hidden="true">0</span></a>
        </div>
      </div></div>
      <div id="search-tray" class="collapse search-tray"><form action="urunler.html" class="wrap" role="search">
        <label class="visually-hidden" for="global-search">Katalogda ara</label><input id="global-search" name="q" type="search" class="form-control" placeholder="Ürün adı veya özellik ara" required>
        <button class="btn patika-btn primary" type="submit">Ara</button>
      </form></div>`;
    $("#search-tray").addEventListener("shown.bs.collapse", () => $("#global-search").focus());
  }
  function footer() {
    const s = db.settings;
    $("#footer").innerHTML = `<div class="wrap"><div class="footer-grid">
        <div>${brand()}<p class="mt-3">${html(s.tagline)}. Kamp ve doğa yürüyüşü için ekipman kataloğu.</p><p class="mb-0">TBL303 Web Tasarımı dersi projesi</p></div>
        <div><h2>Mağaza</h2><address>${html(s.address)}<br><a href="tel:${html(s.phone.replace(/[^\d+]/g,""))}">${html(s.phone)}</a><br><a href="mailto:${html(s.email)}">${html(s.email)}</a></address><a href="iletisim.html">İletişim ve konum</a></div>
        <div><h2>Bağlantılar</h2><ul><li><a href="yonetim.html">Yönetim Paneli</a></li><li><a href="sayilarla-patika.html">Sayılarla D. Trail</a></li>
          <li>Instagram · @dtrailoutdoor (örnek)</li>
          <li>YouTube · @dtrailoutdoor (örnek)</li>
          <li><a href="https://api.whatsapp.com/send?text=${encodeURIComponent(`${s.name} ${location.protocol.startsWith("http") ? new URL("index.html",location.href).href : ""}`)}" target="_blank" rel="noopener noreferrer">WhatsApp’ta paylaş</a></li>
        </ul></div></div>
      <div class="footer-bottom"><span>Tasarım ve uyarlama ${html(s.designer)}</span><span>waGGy teması <a href="https://templatesjungle.com/">TemplatesJungle</a> · <a href="https://themewagon.com/themes/waggy/">ThemeWagon</a></span></div>
    </div>`;
  }
  const inner = (title, description = "", previous = "") => `<div class="interior"><div class="wrap"><nav class="breadcrumbs" aria-label="Konum"><a href="index.html">Ana Sayfa</a>${previous ? ` <span aria-hidden="true">/</span> ${previous}` : ""}</nav><h1>${html(title)}</h1>${description ? `<p>${html(description)}</p>` : ""}</div></div>`;
  const missing = (kind, url, label) => `${inner(`${kind} bulunamadı`)}<div class="wrap content"><a class="btn patika-btn primary" href="${url}">${label}</a></div>`;
  const heading = (name, url, label) => `<div class="section-head"><h2>${name}</h2>${url ? `<a class="btn patika-btn secondary" href="${url}">${label}</a>` : ""}</div>`;
  const cat = id => db.categories.find(item => item.id === id);
  const product = id => db.products.find(item => item.id === id);
  const price = p => `<span class="price">${money.format(p.price)}${p.oldPrice > p.price ? `<del>${money.format(p.oldPrice)}</del>` : ""}</span>`;
  const addButton = p => `<button type="button" class="icon-button add" data-add="${html(p.id)}" aria-label="${html(p.name)} sepete ekle" ${p.stock < 1 ? "disabled" : ""}>${icon("plus")}</button>`;
  const card = p => `<article class="product-card">
    <a class="card-photo" href="${productHref(p.id)}"><img loading="lazy" src="${html(resolveImage(p.image))}" alt="${html(p.alt || p.name)}"></a>
    ${p.tag ? `<span class="product-tag">${html(p.tag)}</span>` : ""}
    <div class="card-info"><small>${html(cat(p.category)?.short)}</small>
      <h3><a href="${productHref(p.id)}">${html(p.name)}</a></h3>
      <div class="card-bottom">${price(p)}${addButton(p)}</div>
    </div></article>`;
  const productGrid = rows => `<div class="product-grid">${rows.map(card).join("")}</div>`;
  const categoryCards = () => `<div class="category-grid">${db.categories.map(c => `<a class="category-card" href="${categoryLinks[c.id]}"><span class="icon-frame">${icon(c.icon)}</span><span><strong>${html(c.name)}</strong><small>${db.products.filter(p => p.category === c.id).length} ürün</small></span></a>`).join("")}</div>`;
  const sortedNotices = () => [...db.announcements].sort((a,b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title,"tr"));
  const noticeCards = rows => `<div class="notice-grid">${rows.map(n => `<button type="button" class="notice-card" data-notice="${html(n.id)}" aria-haspopup="dialog"><small><time datetime="${html(n.date)}">${dates(n.date)}</time> · ${html(n.label)}</small><strong>${html(n.title)}</strong><span>${html(n.summary)}</span></button>`).join("")}</div>`;
  function banner() {
    const featured = db.featured.filter(x => product(x.id));
    return `<section id="billboard" class="hero" aria-label="Öne çıkan ürünler">
      <div id="hero-slider" class="carousel slide carousel-fade main-swiper">
      <div class="carousel-inner">${featured.map((item,index) => {
        const p = product(item.id);
        const tag = index === 0 ? "h1" : "h2";
        return `<div class="carousel-item${index === 0 ? " active" : ""}"><div class="hero-slide${index ? " hero-product" : ""}">
          <img class="hero-img" src="${html(resolveImage(index ? p.image : p.scene || p.image))}" alt="" ${index ? 'loading="lazy"' : 'fetchpriority="high"'}>
          <div class="wrap"><p class="kicker">${index ? html(cat(p.category).name) : "Kamp ve doğa sporları"}</p>
          <${tag} class="slide-heading">${html(item.line)}<br><em>${html(item.emphasis)}</em></${tag}><p class="hero-copy">${html(item.text)}</p>
          <div class="hero-action"><a href="${productHref(p.id)}" class="btn patika-btn earth">${index ? "Ürünü incele" : "Çadırı incele"}</a>
          <a href="urunler.html" class="btn patika-btn secondary">Tüm ürünler</a></div></div></div></div>`;
      }).join("")}</div>
      <div class="hero-controls"><button type="button" data-bs-target="#hero-slider" data-bs-slide="prev" aria-label="Önceki ürün">${icon("left")}</button>
      ${featured.map((item,index) => `<button type="button" data-bs-target="#hero-slider" data-bs-slide-to="${index}" aria-pressed="${index === 0}" aria-label="${html(product(item.id).name)} slaytına git">${index+1}</button>`).join("")}
      <button type="button" data-bs-target="#hero-slider" data-bs-slide="next" aria-label="Sonraki ürün">${icon("right")}</button>
      <button type="button" id="toggle-cycle" aria-label="Slaytları duraklat">${icon("pause")}</button></div></div>
    </section>`;
  }
  function home() {
    return `${banner()}
      <section class="wrap section goods" id="categories">${heading("Ekipman kategorileri")}${categoryCards()}</section>
      <section class="wrap section" id="clothing">${heading("Öne çıkan ekipmanlar","urunler.html","Tüm ürünler")}${productGrid(db.products.slice(0,4))}</section>
      <section class="band section" id="duyurular"><div class="wrap">${heading("Duyurular ve fırsatlar","duyurular.html","Daha Fazla")}${noticeCards(sortedNotices().slice(0,5))}</div></section>
      <section class="wrap section"><div class="cta-panel"><div><h2>Sayılarla D. Trail</h2><p>Kategorilere göre ürün çeşitliliğini ve katalogdaki stokları incele.</p><a class="btn patika-btn earth" href="sayilarla-patika.html">İstatistikleri gör</a></div><img loading="lazy" src="assets/kamp-hero.webp" alt="Göl kenarında çam ormanına bakan çadır"></div></section>`;
  }
  function catalog(id) {
    const category = cat(id);
    return `${inner(category?.name || "Ürünlerimiz", category?.description || "Kamp ve doğa yürüyüşü ekipmanlarını karşılaştır. Ürünün ölçülerini, fiyatını ve stok durumunu incele.")}
      <div class="wrap content"><div class="catalog-tools">
        <label><span class="form-label d-block">Ürün ara</span><input class="form-control" type="search" id="catalog-search" placeholder="Örn. çadır, 35 L veya USB-C" value="${html(params.get("q") || "")}"></label>
        <label><span class="form-label d-block">Kategori</span><select id="catalog-category" class="form-select"><option value="">Tüm kategoriler</option>${db.categories.map(c => `<option value="${c.id}"${id === c.id ? " selected" : ""}>${html(c.name)}</option>`).join("")}</select></label>
        <label><span class="form-label d-block">Sıralama</span><select id="catalog-sort" class="form-select"><option value="default">Önerilen</option><option value="asc">En düşük fiyat</option><option value="desc">En yüksek fiyat</option></select></label>
      </div><p id="result-count" aria-live="polite"></p><div id="results"></div></div>`;
  }
  function showCatalog() {
    const query = normalize($("#catalog-search").value.trim());
    const category = $("#catalog-category").value;
    const order = $("#catalog-sort").value;
    const results = db.products.filter(p => (!category || p.category === category) &&
      normalize([p.name,p.description,cat(p.category).name,...p.specs.flat()].join(" ")).includes(query));
    if (order === "asc") results.sort((a,b) => a.price-b.price);
    if (order === "desc") results.sort((a,b) => b.price-a.price);
    $("#result-count").textContent = `${results.length} ürün`;
    $("#results").innerHTML = results.length ? productGrid(results) : '<p class="panel">Bu aramaya uygun ürün bulunamadı.</p>';
  }
  function detail() {
    const p = product(params.get("id"));
    if (!p) return missing("Ürün","urunler.html","Ürünlere dön");
    document.title = `${p.name} | ${db.settings.name}`;
    return `${inner(p.name,cat(p.category).name,'<a href="urunler.html">Ürünlerimiz</a>')}
      <div class="wrap content"><div class="detail"><div>
        <figure><img src="${html(resolveImage(p.image))}" alt="${html(p.alt || p.name)}"><figcaption>Ürün görseli</figcaption></figure>
        ${p.scene ? `<figure><img loading="lazy" src="${html(resolveImage(p.scene))}" alt="${html(p.name)} ek görseli"><figcaption>Ürünün ikinci görünümü</figcaption></figure>` : ""}
      </div><div class="panel"><div>${price(p)}</div><p class="mt-2">${html(p.description)}</p>
         <h2 class="h4">Teknik özellikler</h2><dl class="specs">${p.specs.map(([k,v]) => `<dt>${html(k)}</dt><dd>${html(v)}</dd>`).join("")}</dl>
         <p>${p.stock ? `Örnek stok ${p.stock} adet` : "Stokta yok"}</p><button class="btn patika-btn primary" type="button" data-add="${html(p.id)}"${p.stock ? "" : " disabled"}>Sepete ekle</button>
      </div></div></div>`;
  }
  function units(id) {
    if (!id) return `${inner("Birimlerimiz","Ürün seçimi, geri bildirim ve depo süreçlerinde görev alan birimler.")}
      <div class="wrap content category-grid">${db.units.map(u => `<a class="category-card" href="${unitLinks[u.id]}"><span class="icon-frame">${icon(u.icon)}</span><span><strong>${html(u.name)}</strong><small>${html(u.summary)}</small></span></a>`).join("")}</div>`;
    const unit = db.units.find(u => u.id === id);
    if (!unit) return missing("Birim","birimler.html","Birimlere dön");
    return `${inner(unit.name,unit.summary,'<a href="birimler.html">Birimlerimiz</a>')}
      <div class="wrap content"><div class="panel prose"><p>${html(unit.content)}</p><h2 class="h4">Çalışma alanları</h2><ul>${unit.bullets.map(b => `<li>${html(b)}</li>`).join("")}</ul><a href="iletisim.html" class="btn patika-btn secondary">İletişim</a></div></div>`;
  }
  function about() {
    return `${inner("Hakkımızda",db.settings.tagline)}<div class="wrap content detail"><div class="panel prose"><h2 class="h3">${html(db.settings.name)}</h2><p>D. Trail adı, “Dolunay’ın patikası” anlamındaki <span lang="en">Dolunay’s Trail</span> ifadesinden geliyor.</p><p>${html(db.settings.about)}</p><p>${html(db.settings.aboutMore)}</p><p class="mb-0">Proje, Kocaeli Üniversitesi TBL303 Web Tasarımı dersi için hazırlanmıştır. Ürünler, fiyatlar ve mağaza bilgileri örnek içeriktir.</p></div><img src="assets/kamp-hero.webp" alt="Göl kıyısında turuncu kamp çadırı"></div>`;
  }
  function mission() {
    return `${inner("Misyon ve Vizyon")}<div class="wrap content two-cols"><div class="panel"><h2>Misyon</h2><p class="mb-0">${html(db.settings.mission)}</p></div><div class="panel"><h2>Vizyon</h2><p class="mb-0">${html(db.settings.vision)}</p></div></div>`;
  }
  function announcements() {
    return `${inner("Duyurular","Kampanyalar, etkinlikler ve ekipman rehberleri. En yeni duyurular önce gösterilir.")}
      <div class="wrap content">${noticeCards(sortedNotices())}</div>`;
  }
  function showNotice(id, opener) {
    const n = db.announcements.find(item => item.id === id);
    if (!n) return;
    $("#notice-title").textContent = n.title;
    $("#notice-body").innerHTML = `<p class="kicker"><time datetime="${html(n.date)}">${dates(n.date)}</time> · ${html(n.label)}</p><p class="notice-body">${html(n.body)}</p>
      ${n.files.length ? `<h3 class="h5">Ekler</h3><ul class="file-list">${n.files.map(f => `<li><a href="${html(f.path || resolveImage(f.blob))}" download="${html(f.name)}">${html(f.name)}</a></li>`).join("")}</ul>` : ""}`;
    const element = $("#notice-modal");
    element.addEventListener("hidden.bs.modal", () => opener.focus(), {once:true});
    bootstrap.Modal.getOrCreateInstance(element).show(opener);
  }
  function statistics() {
    const values = db.categories.map(c => {
      const rows = db.products.filter(p => p.category === c.id);
      return {name:c.short,count:rows.length,stock:rows.reduce((sum,p) => sum+p.stock,0)};
    });
    const total = values.reduce((sum,v) => sum+v.stock,0);
    const metrics = [[db.products.length,"Ürün çeşidi"],[values.length,"Kategori"],[total,"Örnek stok adedi"],[db.announcements.length,"Duyuru"]];
    function chart(title, key, unit) {
      const maximum = Math.max(1,...values.map(a => a[key]));
      return `<section class="panel"><h2 class="h4">${title}</h2>${values.map(v => `<div class="chart-row" role="img" aria-label="${html(v.name)} ${v[key]} ${unit}"><span>${html(v.name)}</span><strong>${v[key]}</strong><div class="chart-track" aria-hidden="true"><div class="chart-bar" style="width:${100*v[key]/maximum}%"></div></div></div>`).join("")}</section>`;
    }
    return `${inner("Sayılarla D. Trail","Sayılar bu projenin örnek kataloğundan hesaplanır. Yönetim panelinde yapılan yerel veri değişiklikleri grafiklere yansır.")}
      <div class="wrap content"><div class="metrics">${metrics.map(([n,l]) => `<div class="panel metric"><strong>${n}</strong><span>${l}</span></div>`).join("")}</div>
      <div class="two-cols">${chart("Kategoriye göre ürün çeşidi","count","ürün")}${chart("Kategoriye göre stok adedi","stock","adet")}</div>
      <details class="panel stats-table"><summary>Grafik verilerini tablo olarak görüntüle</summary><div class="table-responsive"><table class="table mt-2 mb-0">
      <caption class="visually-hidden">Ürün ve stok sayıları</caption><thead><tr><th scope="col">Kategori</th><th scope="col">Ürün çeşidi</th><th scope="col">Stok adedi</th></tr></thead>
      <tbody>${values.map(v => `<tr><th scope="row">${html(v.name)}</th><td>${v.count}</td><td>${v.stock}</td></tr>`).join("")}</tbody></table></div></details></div>`;
  }
  function contact() {
    const s = db.settings;
    const map = `https://www.google.com/maps?q=${encodeURIComponent(s.map)}&output=embed`;
    return `${inner("İletişim","Ürünlerle ilgili soruların, önerilerin ve şikayetlerin için müşteri ilişkilerine ulaş.")}
      <div class="wrap content two-cols"><section class="panel"><h2 class="h3">Mağaza konumu</h2>
       <address>${html(s.address)}<br><a href="tel:${html(s.phone.replace(/[^\d+]/g,""))}">${html(s.phone)}</a><br><a href="mailto:${html(s.email)}">${html(s.email)}</a></address>
       <p class="form-note">Adres ve iletişim bilgileri ders projesi için örnek olarak kullanılmıştır.</p>
       <button type="button" class="btn patika-btn secondary" id="open-map" aria-controls="map-slot" aria-expanded="false" data-map="${html(map)}">Google Haritasını göster</button>
       <div id="map-slot" class="map-slot"></div><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(s.map)}" target="_blank" rel="noopener noreferrer">Google Haritalar’da aç</a>
      </section><section class="panel"><h2 class="h3">Şikayet ve öneri</h2>
        <p class="form-note">Form, müşteri ilişkileri için bir e-posta taslağı hazırlar. Bu prototipte alıcı adresi örnektir.</p>
        <form id="feedback-form" class="form-grid">
          <label><span class="form-label d-block">Tür</span><select name="type" class="form-select"><option>Öneri</option><option>Şikayet</option></select></label>
          <label><span class="form-label d-block">E-posta adresin</span><input name="email" type="email" class="form-control" autocomplete="email" required maxlength="120"></label>
          <label><span class="form-label d-block">Başlık</span><input name="title" class="form-control" required maxlength="100"></label>
          <label><span class="form-label d-block">İçerik</span><textarea name="body" class="form-control" required maxlength="1800"></textarea></label>
          <div><button class="btn patika-btn primary" type="submit">E-posta taslağı hazırla</button></div>
          <div id="feedback-result" role="status"></div>
        </form></section></div>`;
  }
  function draft(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!form.get("title").trim() || !form.get("body").trim()) {
      $("#feedback-result").textContent = "Başlık ve içerik alanlarını doldur.";
      return;
    }
    const subject = `${form.get("type")} | ${form.get("title").trim()}`;
    const body = `Yanıt adresi: ${form.get("email")}\n\n${form.get("body").trim()}`;
    const link = `mailto:${db.settings.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $("#feedback-result").innerHTML = `<div class="inline-feedback">Taslak hazırlandı. <a id="email-draft" href="${html(link)}">E-posta uygulamasında aç</a></div>`;
    $("#email-draft").focus();
  }
  function readCart() {
    try {
      const stored = JSON.parse(localStorage.getItem("patika-cart") || "{}");
      cart = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch { cart = {}; }
  }
  function updateCart() {
    for (const id of Object.keys(cart)) {
      const stock = product(id)?.stock ?? 0;
      if (Number.isInteger(cart[id]) && cart[id] > 0 && stock > 0) cart[id] = Math.min(cart[id],stock);
      else delete cart[id];
    }
    try {
      const updated = JSON.stringify(cart);
      if (localStorage.getItem("patika-cart") !== updated) localStorage.setItem("patika-cart",updated);
    } catch {
      // Keep the current cart available in memory.
    }
    $("#cart-count").textContent = Object.values(cart).reduce((sum,n) => sum+n,0);
    if (page[0] === "cart") renderCart();
  }
  function renderCart() {
    const list = Object.entries(cart).map(([id,quantity]) => [product(id),quantity]);
    $("#cart-records").innerHTML = list.length ? `<div class="panel">${list.map(([p,q]) => `<div class="cart-row">
       <img src="${html(resolveImage(p.image))}" alt=""><a href="${productHref(p.id)}">${html(p.name)}</a>
       <strong>${money.format(p.price*q)}</strong>
       <label><span class="visually-hidden">${html(p.name)} miktarı</span><input type="number" min="1" max="${p.stock}" step="1" required class="form-control" data-quantity="${html(p.id)}" value="${q}"></label>
       <button type="button" class="btn patika-btn secondary" data-remove="${html(p.id)}">Kaldır</button>
     </div>`).join("")}<div class="cart-total"><span>Sepet toplamı</span><span>${money.format(list.reduce((sum,[p,q]) => sum+p.price*q,0))}</span></div></div>` :
     `<div class="panel"><p>Sepetin boş.</p><a class="btn patika-btn primary" href="urunler.html">Ürünleri keşfet</a></div>`;
  }
  function wireHero() {
    const slider = $("#hero-slider");
    const toggle = $("#toggle-cycle");
    const carousel = new bootstrap.Carousel(slider, {interval:6500, pause:false, touch:true, wrap:true});
    let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cycle = () => {
      if (!slider.isConnected) return;
      if (paused || slider.matches(":hover") || slider.contains(document.activeElement)) carousel.pause();
      else carousel.cycle();
      toggle.innerHTML = icon(paused ? "play" : "pause");
      toggle.setAttribute("aria-label",paused ? "Slaytları oynat" : "Slaytları duraklat");
    };
    cycle();
    toggle.addEventListener("click",() => { paused = !paused; cycle(); });
    slider.addEventListener("mouseenter",cycle);
    slider.addEventListener("mouseleave",cycle);
    slider.addEventListener("focusin",cycle);
    slider.addEventListener("focusout",() => setTimeout(cycle,0));
    slider.addEventListener("slid.bs.carousel",event => slider.querySelectorAll("[data-bs-slide-to]").forEach((button,i) => button.setAttribute("aria-pressed",String(i===event.to))));
  }
  const renderers = {
    home,catalog,product:detail,units,unit:units,announcements,about,mission,stats:statistics,contact,
    cart:() => `${inner("Sepetim","Ekipman seçkini ve tahmini toplamını incele. Sepet bu tarayıcıda saklanır.")}<div id="cart-records" class="wrap content"></div>`,
    admin:() => `${inner("Yönetim Paneli","Ürün, duyuru ve sayfa içeriğini düzenle. Kayıtlar ve ekler bu tarayıcıda tutulur.")}<div id="admin-root" class="wrap content"></div>`
  };
  function render() {
    const hero = $("#hero-slider");
    if (hero) {
      const carousel = bootstrap.Carousel.getInstance(hero);
      carousel?.pause();
      carousel?.dispose();
    }
    releaseImages();
    header();
    footer();
    $("#icerik").innerHTML = renderers[page[0]](page[1]);
    updateCart();
    if (page[0] === "home") wireHero();
    if (page[0] === "catalog") {
      $("#catalog-search").addEventListener("input",showCatalog);
      $("#catalog-category").addEventListener("change",showCatalog);
      $("#catalog-sort").addEventListener("change",showCatalog);
      showCatalog();
    }
    if (page[0] === "contact") $("#feedback-form").addEventListener("submit",draft);
    if (page[0] === "admin") {
      window.PatikaAdmin.mount($("#admin-root"),{db,storageReady,html,resolveImage,announce,onSave:snapshot => {
        db = snapshot;
        header();
        footer();
        updateCart();
      }});
    }
  }
  document.addEventListener("click",event => {
    const button = event.target.closest("[data-add],[data-remove],[data-notice],#open-map");
    if (!button) return;
    if (button.dataset.add) {
      const p = product(button.dataset.add);
      const quantity = cart[p.id] || 0;
      if (quantity >= p.stock) return announce("Mevcut stok sınırına ulaştın.");
      cart[p.id] = quantity + 1;
      updateCart();
      announce(`${p.name} sepete eklendi.`);
    } else if (button.dataset.remove) {
      delete cart[button.dataset.remove];
      updateCart();
      ($("#cart-records [data-remove]") || $("#cart-records a"))?.focus();
      announce("Ürün sepetten kaldırıldı.");
    } else if (button.dataset.notice) {
      showNotice(button.dataset.notice,button);
    } else {
      $("#map-slot").innerHTML = `<iframe class="map" title="Google Haritalar ${html(db.settings.name)} örnek konumu" src="${html(button.dataset.map)}" referrerpolicy="no-referrer-when-downgrade" loading="lazy"></iframe>`;
      button.setAttribute("aria-expanded","true");
      button.disabled = true;
    }
  });
  document.addEventListener("change",event => {
    const input = event.target.closest("[data-quantity]");
    if (!input) return;
    const id = input.dataset.quantity;
    if (!input.checkValidity()) {
      input.reportValidity();
      input.value = cart[id];
      return;
    }
    cart[id] = input.valueAsNumber;
    updateCart();
    $("#cart-records").querySelector(`[data-quantity="${CSS.escape(id)}"]`)?.focus();
  });
  window.addEventListener("storage",event => {
    if (event.key !== "patika-cart") return;
    readCart();
    updateCart();
  });
  async function start() {
    try { db = await PatikaStore.get(); }
    catch { storageReady = false; }
    readCart();
    render();
    PatikaStore.subscribe(async () => {
      if (page[0] === "admin") return;
      const modal = $("#notice-modal");
      if (modal.classList.contains("show")) {
        modal.addEventListener("hidden.bs.modal",async () => { db = await PatikaStore.get(); render(); },{once:true});
        return;
      }
      db = await PatikaStore.get();
      render();
    });
  }
  document.addEventListener("DOMContentLoaded",start);
})();
