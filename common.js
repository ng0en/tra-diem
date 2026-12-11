// Dùng chung cho trang sinh viên và giáo viên. KHÔNG sửa các hằng số bên dưới
// (phải khớp với file dữ liệu khởi tạo, nếu không sinh viên sẽ không tra được).
export const ITER = 120000;

// Bỏ dấu, không phân biệt hoa/thường, "oà" = "òa", gộp khoảng trắng
export function normName(s) {
  return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

// Nhận 1/8/2008, 01-08-2008, 01.08.2008 … → "01/08/2008"; sai thì trả về null
export function normDob(s) {
  const p = (s || "").trim().split(/\D+/).filter(Boolean);
  if (p.length !== 3) return null;
  const [d, m, y] = p.map(Number);
  if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1950 && y <= 2030)) return null;
  return String(d).padStart(2, "0") + "/" + String(m).padStart(2, "0") + "/" + y;
}

const enc = new TextEncoder();
async function pbkdf2(secret, salt) {
  const base = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits(
    {name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: ITER}, base, 256));
}
const hex = b => Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

// Từ (họ tên, MSSV, ngày sinh) → mã hồ sơ + khóa giải mã
export async function deriveKeys(name, mssv, dob) {
  const secret = normName(name) + "|" + mssv.trim() + "|" + dob;
  const [idBytes, keyBytes] = await Promise.all([pbkdf2(secret, "hdc38-id-v1"), pbkdf2(secret, "hdc38-key-v1")]);
  const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["decrypt"]);
  return {id: hex(idBytes), key};
}

export async function decrypt(key, ivB64, encB64) {
  const buf = await crypto.subtle.decrypt({name: "AES-GCM", iv: unb64(ivB64)}, key, unb64(encB64));
  return JSON.parse(new TextDecoder().decode(buf));
}

// Quy đổi số lần đóng góp → điểm cộng
export function bonusPoints(count, cfg) {
  if (!cfg || !(cfg.rate > 0)) return null;
  let p = (count || 0) * cfg.rate;
  if (cfg.max > 0) p = Math.min(p, cfg.max);
  return Math.round(p * 100) / 100;
}
export const fmt = x => (x == null ? "–" : String(x).replace(".", ","));

// Điểm quá trình: tổng (điểm thành phần × trọng số) + điểm cộng, tối đa qt.max, làm tròn 0,1 ở bước cuối
export function processScore(diem, qt, bonus) {
  if (!qt || !qt.tp) return null;
  const missing = []; let s = 0;
  for (const [k, w] of Object.entries(qt.tp)) { const v = (diem || {})[k]; if (v == null) missing.push(k); else s += v * w; }
  if (missing.length) return {val: null, missing};
  if (qt.bonus && bonus > 0) s += bonus;
  if (qt.max > 0) s = Math.min(s, qt.max);
  return {val: Math.round(s * 10 + 1e-9) / 10, missing};
}
export const qtFormula = qt => Object.entries(qt.tp).map(([k, w]) => String(w).replace(".", ",") + " × " + k).join(" + ") + (qt.bonus ? " + điểm cộng" : "");
