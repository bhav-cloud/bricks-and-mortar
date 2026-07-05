/* Lightweight local "database" for this prototype — persists estimates and
   orders in the browser via localStorage so the /dashboard page can show
   captured leads without needing a backend yet. */

const STORAGE_KEYS = {
  estimates: "bam_estimates",
  orders: "bam_orders",
};

function saveRecord(key, record) {
  const list = JSON.parse(localStorage.getItem(key) || "[]");
  list.unshift({ id: Date.now().toString(36).toUpperCase(), createdAt: new Date().toISOString(), ...record });
  localStorage.setItem(key, JSON.stringify(list));
  return list[0].id;
}

function getRecords(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function clearRecords(key) {
  localStorage.removeItem(key);
}
