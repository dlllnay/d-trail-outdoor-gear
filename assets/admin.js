(() => {
  const imageTypes = ["image/jpeg","image/png","image/webp","image/gif","image/avif"];
  const documentTypes = /\.(pdf|docx?|jpe?g|png|webp|gif|avif)$/i;
  const maxBytes = 8 * 1024 * 1024;
  const labels = {products:"Ürünler",announcements:"Duyurular",units:"Birimler",settings:"Sayfa ve mağaza bilgileri"};
  const settingsFields = [
    ["name","Mağaza adı",50],["tagline","Mağaza tanıtımı",120],
    ["about","Hakkımızda",1200,true],["aboutMore","Hakkımızda ek metin",1200,true],
    ["mission","Misyon",1200,true],["vision","Vizyon",1200,true],
    ["address","Açık adres",250],["map","Google Haritalar arama konumu",200],
    ["phone","Telefon",25,false,"tel"],["email","Müşteri ilişkileri e-posta adresi",120,false,"email"],
    ["designer","Tasarımcı",80]
  ];
  function mount(root,{db,storageReady,html,resolveImage,announce,onSave}) {
    let tab = "products";
    let selected = "";
    let isBusy = false;
    const $ = selector => root.querySelector(selector);
    const field = (name,label,value="",options={}) => {
      const {type="text",max=150,required=true,multiline=false,extra=""} = options;
      const control = multiline ?
        `<textarea name="${name}" class="form-control" maxlength="${max}"${required ? " required" : ""} ${extra}>${html(value)}</textarea>` :
        `<input type="${type}" name="${name}" class="form-control" maxlength="${max}" value="${html(value)}"${required ? " required" : ""} ${extra}>`;
      return `<label><span class="form-label d-block">${label}</span>${control}</label>`;
    };
    const read = (data,key) => String(data.get(key) ?? "").trim();
    function text(data,key,label) {
      const value = read(data,key);
      if (!value) throw new Error(`${label} alanını doldur.`);
      return value;
    }
    function optionalFile(form,key) {
      return form.elements.namedItem(key).files[0];
    }
    function verifyFile(file,test,message) {
      if (file.size === 0 || file.size > maxBytes) throw new Error(`${file.name} boş veya 8 MB sınırını aşıyor.`);
      if (!test(file)) throw new Error(message);
    }
    const verifyImage = file => verifyFile(file,f => imageTypes.includes(f.type),"JPG, PNG, WEBP, GIF veya AVIF görseli seç.");
    function blobEntry(file) {
      return {name:file.name,blob:file.slice(0,file.size,file.type)};
    }
    function productForm(p) {
      const features = (p.specs || []).map(([k,v]) => `${k}: ${v}`).join("\n");
      return `${field("name","Ürün adı",p.name,{max:100})}
        <label><span class="form-label d-block">Kategori</span><select class="form-select" name="category" required>${db.categories.map(c => `<option value="${c.id}"${p.category === c.id ? " selected" : ""}>${html(c.name)}</option>`).join("")}</select></label>
        <div class="two-cols">${field("price","Fiyat (TL)",p.price,{type:"number",extra:'min="1" max="1000000" step="1"'})}${field("stock","Stok adedi",p.stock,{type:"number",extra:'min="0" max="1000000" step="1"'})}</div>
        <div class="two-cols">${field("oldPrice","Önceki fiyat (TL)",p.oldPrice,{type:"number",required:false,extra:'min="1" max="1000000" step="1"'})}${field("tag","Ürün etiketi",p.tag,{required:false,max:24})}</div>
        ${field("description","Ürün açıklaması",p.description,{multiline:true,max:1400})}
        ${field("specs","Teknik özellikler",features,{multiline:true,max:1000,extra:'placeholder="Kapasite: 2 kişi (her özellik ayrı satır)"'})}
        ${field("alt","Görselin alternatif metni",p.alt,{max:150})}
        <label><span class="form-label d-block">Ürün görseli</span><input type="file" class="form-control" name="image" accept=".jpg,.jpeg,.png,.webp,.gif,.avif"${p.id ? "" : " required"}></label>
        ${p.image ? `<img width="112" src="${html(resolveImage(p.image))}" alt="${html(p.alt || "")}">` : ""}
        <label><span class="form-label d-block">İkinci ürün görseli (isteğe bağlı)</span><input type="file" class="form-control" name="scene" accept=".jpg,.jpeg,.png,.webp,.gif,.avif"></label>
        <span class="form-note">Ürün görselleri için dosya başına 8 MB sınırı.</span>`;
    }
    function announcementForm(n) {
      return `${field("title","Duyuru başlığı",n.title,{max:110})}
        <div class="two-cols">${field("date","Yayın tarihi",n.date || new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"}),{type:"date",extra:'min="2000-01-01" max="2099-12-31"'})}${field("label","Duyuru türü",n.label || "Duyuru",{max:24})}</div>
        ${field("summary","Liste özeti",n.summary,{max:170})}
        ${field("body","Duyuru içeriği",n.body,{multiline:true,max:2500})}
        <label><span class="form-label d-block">Ek dosyalar</span><input class="form-control" type="file" name="files" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.gif,.avif" multiple></label>
        <span class="form-note">PDF, Word veya görsel. Duyuru başına 8 dosya, dosya başına 8 MB.</span>
        ${(n.files || []).map((f,i) => `<label class="admin-file"><input type="checkbox" name="keep" value="${i}" checked> ${html(f.name)} dosyasını tut</label>`).join("")}`;
    }
    function unitForm(unit) {
      return `${field("summary","Kısa tanıtım",unit.summary,{max:120})}
        ${field("content","Birim açıklaması",unit.content,{multiline:true,max:1600})}
        ${field("bullets","Çalışma alanları",unit.bullets.join("\n"),{multiline:true,max:700,extra:'placeholder="Her çalışma alanı ayrı satır"'})}`;
    }
    const records = () => tab === "announcements" ? [...db[tab]].sort((a,b) => b.date.localeCompare(a.date)) : db[tab];
    function draw() {
      const isSettings = tab === "settings";
      const canAdd = tab === "products" || tab === "announcements";
      const current = isSettings ? db.settings : records().find(row => row.id === selected) || {};
      const editTitle = isSettings ? labels[tab] : current.name || current.title || (tab === "products" ? "Yeni ürün" : "Yeni duyuru");
      const forms = {products:productForm,announcements:announcementForm,units:unitForm,settings:s => settingsFields.map(([k,l,max,multiline,type]) =>
        field(k,l,s[k],{max,multiline,type})).join("")};
      const featured = db.featured.some(p => p.id === selected);
      const canRemove = canAdd && current.id && (tab !== "products" || !featured);
      root.innerHTML = `<p class="form-note">Kayıtları aynı tarayıcı ve site adresindeki ziyaretçi sayfalarında inceleyebilirsin.</p>
        ${storageReady ? "" : '<p class="alert alert-warning">Bu tarayıcıda yerel dosya depolaması açılamadı. Düzenlemek için siteyi bir web sunucusundan aç.</p>'}
        <div class="admin-tabs" role="group" aria-label="İçerik bölümü">${Object.entries(labels).map(([key,label]) => `<button type="button" class="btn patika-btn secondary" data-tab="${key}" aria-pressed="${key === tab}">${label}</button>`).join("")}</div>
        <div class="${isSettings ? "mt-3" : "admin-layout"}">
          ${isSettings ? "" : `<section class="panel"><h2 class="h4">${labels[tab]}</h2><div class="admin-records">
            ${canAdd ? `<button class="new-record" type="button" data-record="" aria-current="${selected === ""}">${tab === "products" ? "Yeni ürün" : "Yeni duyuru"}</button>` : ""}
            ${records().map(r => `<button type="button" data-record="${html(r.id)}" aria-current="${r.id === selected}">${html(r.name || r.title)}</button>`).join("")}
          </div></section>`}
          <section class="panel"><h2 id="editor-title" class="h4" tabindex="-1">${html(editTitle)}</h2>
            <form id="content-editor" class="form-grid">${forms[tab](current)}<div class="admin-actions">
              <button class="btn patika-btn primary" type="submit"${storageReady ? "" : " disabled"}>Kaydet</button>
              ${canRemove ? `<button class="btn patika-btn secondary" data-delete type="button"${storageReady ? "" : " disabled"}>Kaydı sil</button>` : ""}
            </div>${featured && tab === "products" ? '<span class="form-note">Bu ürün ana sayfa slaytına bağlı olduğu için düzenlenebilir.</span>' : ""}
            <div id="admin-message" aria-live="polite"></div></form>
          </section>
        </div>`;
    }
    function renderMessage(message) {
      $("#admin-message").textContent = message;
      $("#admin-message").className = "inline-feedback";
    }
    function parseProduct(form,data,previous,id) {
      const image = optionalFile(form,"image");
      const scene = optionalFile(form,"scene");
      if (image) verifyImage(image);
      if (scene) verifyImage(scene);
      const specs = read(data,"specs").split(/\r?\n/).filter(line => line.trim()).map(line => {
        const divider = line.indexOf(":");
        return [line.slice(0,divider).trim(),line.slice(divider+1).trim(),divider];
      });
      if (!specs.length || specs.some(([k,v,d]) => !k || !v || d < 1)) throw new Error("Her teknik özelliği Özellik: Değer biçiminde ayrı satıra yaz.");
      const price = Number(data.get("price"));
      const oldPrice = Number(data.get("oldPrice"));
      if (oldPrice && oldPrice <= price) throw new Error("Önceki fiyat güncel fiyattan yüksek olmalı.");
      return {
        id, name:text(data,"name","Ürün adı"), category:data.get("category"), price, oldPrice, stock:Number(data.get("stock")),
        tag:read(data,"tag"), description:text(data,"description","Ürün açıklaması"), alt:text(data,"alt","Alternatif metin"),
        specs:specs.map(([k,v]) => [k,v]), image:image ? blobEntry(image).blob : previous.image,
        scene:scene ? blobEntry(scene).blob : previous.scene
      };
    }
    function parseNotice(form,data,previous,id) {
      const files = data.getAll("keep").map(i => previous.files[Number(i)]);
      const picked = [...form.elements.files.files];
      if (files.length + picked.length > 8) throw new Error("Bir duyuruya en fazla 8 dosya ekleyebilirsin.");
      for (const f of picked) verifyFile(f,file => documentTypes.test(file.name),"PDF, Word veya desteklenen bir görsel dosyası seç.");
      return {
        id,title:text(data,"title","Duyuru başlığı"),date:data.get("date"),label:text(data,"label","Duyuru türü"),
        summary:text(data,"summary","Liste özeti"),body:text(data,"body","Duyuru içeriği"),files:[...files,...picked.map(blobEntry)]
      };
    }
    async function save(event) {
      event.preventDefault();
      if (isBusy || !storageReady) return;
      const form = event.target;
      const data = new FormData(form);
      const currentTab = tab;
      const recordId = selected || (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : String(Date.now()));
      const source = records();
      const previous = currentTab === "settings" ? db.settings : source.find(row => row.id === selected) || {};
      let detail;
      try {
        if (currentTab === "products") detail = parseProduct(form,data,previous,recordId);
        if (currentTab === "announcements") detail = parseNotice(form,data,previous,recordId);
        if (currentTab === "units") detail = {...previous,summary:text(data,"summary","Kısa tanıtım"),content:text(data,"content","Birim açıklaması"),
          bullets:text(data,"bullets","Çalışma alanları").split(/\r?\n/).map(s => s.trim()).filter(Boolean)};
        if (currentTab === "settings") detail = Object.fromEntries(settingsFields.map(([key,label]) => [key,text(data,key,label)]));
        isBusy = true;
        db = await PatikaStore.save(snapshot => {
          if (currentTab === "settings") {
            snapshot.settings = detail;
            return;
          }
          const rows = snapshot[currentTab];
          const index = rows.findIndex(row => row.id === detail.id);
          if (index < 0 && previous.id) throw new Error("Kayıt başka bir sekmede kaldırılmış.");
          if (index < 0) rows.unshift(detail);
          else rows[index] = detail;
        });
        selected = currentTab === "settings" ? "" : detail.id;
        onSave(db);
        draw();
        $("#editor-title").focus();
        renderMessage("Kayıt bu tarayıcıya kaydedildi.");
        announce("Kayıt güncellendi.");
      } catch (error) {
        renderMessage(error.message || "Kayıt başarısız oldu.");
      } finally {
        isBusy = false;
      }
    }
    root.addEventListener("submit",save);
    root.addEventListener("click",async event => {
      const button = event.target.closest("[data-tab],[data-record],[data-delete]");
      if (!button || isBusy) return;
      if (button.hasAttribute("data-tab")) {
        tab = button.dataset.tab;
        selected = tab === "settings" ? "" : records()[0]?.id || "";
      } else if (button.hasAttribute("data-record")) {
        selected = button.dataset.record;
      } else {
        if (!confirm("Seçili yerel kaydı silmek istiyor musun?")) return;
        isBusy = true;
        try {
          db = await PatikaStore.save(snapshot => { snapshot[tab] = snapshot[tab].filter(row => row.id !== selected); });
          selected = records()[0]?.id || "";
          onSave(db);
          announce("Yerel kayıt silindi.");
        } catch (error) {
          renderMessage(error.message || "Kayıt silinemedi.");
          return;
        } finally {
          isBusy = false;
        }
      }
      draw();
      $("#editor-title").focus();
    });
    selected = db.products[0]?.id || "";
    draw();
  }
  window.PatikaAdmin = {mount};
})();
