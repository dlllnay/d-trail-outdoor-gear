/* A single IndexedDB record keeps edited content and attachments together. */
(() => {
  const database = new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open("patika-kamp", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("content");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Depolama açılmadı."));
    } catch (error) {
      reject(error);
    }
  });
  const editChannel = typeof BroadcastChannel === "function" ? new BroadcastChannel("patika-content") : null;
  function currentContent(saved) {
    if (!saved) return structuredClone(window.PATIKA);
    const defaults = window.PATIKA.settings;
    const settings = saved.settings;
    if (settings.name === "Patika Kamp") settings.name = defaults.name;
    if (settings.email === "musteri@patikakamp.example") settings.email = defaults.email;
    if (settings.about === defaults.about.replace("D. Trail, ", "Patika Kamp, ")) settings.about = defaults.about;
    return saved;
  }
  window.PatikaStore = {
    async get() {
      const db = await database;
      return new Promise((resolve, reject) => {
        const request = db.transaction("content").objectStore("content").get("current");
        request.onsuccess = () => resolve(currentContent(request.result));
        request.onerror = () => reject(request.error);
      });
    },
    async save(change) {
      const db = await database;
      return new Promise((resolve, reject) => {
        const tx = db.transaction("content", "readwrite");
        const store = tx.objectStore("content");
        const request = store.get("current");
        let current;
        let failure;
        request.onsuccess = () => {
          try {
            current = currentContent(request.result);
            change(current);
            store.put(current, "current");
          } catch (error) {
            failure = error;
            tx.abort();
          }
        };
        tx.oncomplete = () => {
          editChannel?.postMessage("updated");
          resolve(current);
        };
        tx.onabort = () => reject(failure ?? tx.error ?? new Error("Kayıt iptal edildi."));
      });
    },
    subscribe(callback) {
      editChannel?.addEventListener("message", callback);
    },
  };
})();
