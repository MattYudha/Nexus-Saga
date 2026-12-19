# 06 — Kamera Arena & Avatar di Arena (2026-10-24)

## 1. Kamera: koreksi keputusan sebelumnya
Keputusan "2.5D side-view (seperti LostSaga)" **keliru**: LostSaga bukan side-view murni. Karakter bergerak bebas di bidang X/Z, bisa lompat (Y), dan kamera tetap menyamping-atas.

| | Side-view murni (Brawlhalla/Elsword) | Free-roam 3D, kamera tetap (LostSaga) |
|---|---|---|
| Sumbu gerak | X + Y | X + Z + Y |
| Mengitari musuh yang guard | ❌ | ✅ |
| Knockback ke drop zone / jurang | Hanya kiri-kanan | Ke segala arah |
| Gear jatuh & dipungut | Terbatas | ✅ |
| Hitbox | Kotak 2D | Volume 3D (box/capsule) |
| Netcode | Paling ringan | Sedikit lebih berat; masih wajar untuk 5v5 server-authoritative |

**Usulan:** arena **3D free-roam dengan kamera quarter-view tetap** (tidak bisa diputar player). Alasannya: identitas LostSaga (mengitari guard, drop zone, gear rontok) ada di sumbu Z. Kamera tetap menjaga keterbacaan dan memudahkan kontrol keyboard.

Konsekuensi: Ikemen GO (2D) tetap dipakai sebagai referensi **format data state & HitDef**, bukan referensi ruang/fisika.

### 1.1 Default kamera OBSERVED (REA io3dengine — `rea-2026-12-07-temuan` §2)
Nilai berikut **OBSERVED** dari `ioTargetLookAtCameraController` (LostSaga `io3dengine.dll`). **Ini referensi perilaku, BUKAN angka siap pakai** — koreksi 2026-12-19 (T-12):

> ⚠️ **Satuan berbeda.** Angka jarak/tinggi io3dengine memakai **satuan engine LostSaga (≈ sentimeter)**; Nexus (Quantum/Unity) memakai **meter** (`HitRange` 2, pushbox 1.5, kamera statis lama di (0, 12, −11) ≈ 16 m). Memakai 400/1000 mentah = kamera menempel di kepala hero. Yang dibawa ke Nexus adalah **rasio & perilaku** (min:rest:max ≈ 0.25 : 1 : 2.5, dead-zone, pola spring, occlusion pull-in), lalu **dikalibrasi ulang dalam meter** — lihat tabel Nexus di bawah dan `13 §9`.
>
> ⚠️ **Rotasi pemain TIDAK dipakai.** Keputusan §1 = kamera quarter-view **tetap** (tak bisa diputar). Baris yaw/pitch/sensitivitas/`rotateSpeed`/batas pitch hanya relevan bagi kamera orbit LostSaga → dicatat sebagai arsip, **tidak** diimplementasikan.

| Parameter (io3dengine, OBSERVED) | Nilai asli | Dipakai Nexus? |
|---|---|---|
| Jarak kamera (rest / min / max / current) | 400 / 100 / 1000 / 400 (≈cm) | **Rasio** saja → dikalibrasi meter |
| Tinggi (`height`) | 1000 (≈cm) | Tidak langsung (pitch Nexus tetap 45°) |
| Dead-zone snap | 1.0 (≈1 cm) | **Ya** → 0.01 m |
| Spring jarak (k / d) | 2.5 / 0.25 | **Ya, sebagai laju** (per detik) |
| Spring posisi+rotasi (k / d) | 5.0 / 0.25 | **Ya, sebagai laju follow** (per detik) |
| `rotateSpeed` / sensitivitas yaw·pitch / batas pitch ±70° | 4.0 / 0.1·0.07 / ±70° | **Tidak** (kamera tetap) |
| `moveSpeed` | 50 (`SetSpeed`, U2 terjawab) | Tidak (follow memakai laju spring) |

**Kamera arena Nexus (PROPOSED, meter — diimplementasikan T-13 di `NexusView`):**

| Parameter | Nilai | Asal |
|---|---|---|
| Pitch tetap / yaw tetap | **45° / 0°** | framing kamera statis lama (0,12,−11) yang sudah teruji |
| Jarak rest / min / max | **16 / 8 / 24 m** | rest = framing lama; min/max PROPOSED (zoom/occlusion) |
| Laju follow posisi | **5.0 /dtk** | k spring posisi OBSERVED, dipakai sbg laju eksponensial `1−e^(−k·dt)` (frame-rate independent) |
| Laju jarak | **2.5 /dtk** | k spring jarak OBSERVED |
| Dead-zone | **0.01 m** | 1.0 unit engine ≈ 1 cm |
| Target | hero lokal; fallback pusat arena (0,0,0) | PROPOSED |

Kenapa laju eksponensial, bukan rumus engine `(f·K + (prev−cur)·D)·dt` persis: rumus Euler eksplisit itu bergantung frame-rate (dt variabel); bentuk `1−e^(−k·dt)` memberi kurva serupa tetapi stabil di 30/60/144 fps. Kamera tetap layer presentasi (float, dt client) — tidak menyentuh sim.

Alur `UpdatePos` engine asli (ARSIP referensi, satuan ≈cm, termasuk rotasi yang tak dipakai Nexus — ditulis ulang clean-room, pola perilaku bukan salinan kode):
```
lookAt = targetPos (+ kompensasi tinggi 1000)
dist   = springDamp(k=5.0, d=0.5, cur=dist, rest=400); clamp(100,1000); if |dist-400|<1 → 400
yaw   -= inYaw   * 4.0 * 0.1 ;  pitch -= inPitch * 4.0 * 0.07 ;  pitch = clamp(±70)
target = lookAt + rotate(back, yaw, pitch) * dist
camPos = springDamp(k=5.0, d=0.25, cur=camPos, target); camPos = lookAt + normalize(camPos-lookAt)*dist
occlusion: ray camPos→lookAt vs sphere(lookAt, dist) → pull-in ke titik kontak
```

**Aturan wajib (desain Nexus):** kamera = **presentasi murni** — pakai `dt` client, **tak boleh** memengaruhi hitbox/sim/determinisme. Sediakan **3 spring terpisah** (jarak / posisi / rotasi) + occlusion pull-in. **PROPOSED tambahan:** screen-shake & hit-zoom sebagai offset/FOV *additive* di layer kamera (engine asli tak punya `Shake`), diskalakan dari "berat" hit. **U2 terjawab** (sesi 2): `moveSpeed=50` = move speed via `SetSpeed` — tidak dipakai Nexus (follow memakai laju spring).

## 2. Avatar vs Gear di arena
**Usulan: Opsi B dengan aturan siluet.**

| Lapisan | Contoh | Bisa rontok? | Sumber |
|---|---|---|---|
| Tubuh avatar | Wajah, rambut, warna kulit | Tidak | Wardrobe |
| Kostum avatar | Baju, celana, sepatu | **Tidak pernah** | Wardrobe (Gold/MiCash) |
| Gear tempur | Senjata, armor, helm, jubah/trinket | **Ya** (kombo/hit tertentu) | Hero/Gear set |
| Skin gear | Warna, material, efek partikel gear | Ikut gear | Toko (MiCash) |

Aturan:
- Pemain selalu terlihat dengan kostumnya, termasuk saat seluruh gear rontok. Kostum tetap tampil sebagai "pamer gaya".
- **Skin gear tidak boleh mengubah siluet**: bentuk dasar dan ukuran per hero tetap standar, sehingga musuh selalu bisa membaca hero dan gear apa yang dipakai.
- Gear yang jatuh di lantai diberi outline warna tim + ikon di HUD.
- Mekanik pungut gear musuh: **perlu diverifikasi** saat membedah client LostSaga. Bila dipakai, gear pungutan tampil dalam versi default (tanpa skin pemilik).

### 2.1 Jiggle rambut/kain — CLIENT-ONLY (2026-12-07, REA `io3dengine` `rea-2026-12-07-temuan` §1)
OBSERVED dari `ioSkeleton` rope: integrator dipanggil per-rope dengan **substep tetap `1/60 s`** (`n = max(1, floor(dt_ms / 16.6667))`); rantai dibangun dari **hierarki bone nyata** (jarak node = jarak bone); partikel = **`btSphereShape`** (radius dari param); gravitasi dari `param[0]` sebagai `(0,-v,0)`.

```
// jiggle update — CLIENT-ONLY, view-layer. JANGAN tulis state sim/combat.
n = clamp(max(1, floor(dt_ms / 16.6667)), 1, 4)   // clamp 4 agar frame-drop tak meledak (PROPOSED)
for i in 1..n: integrateRope(step = 1/60, gravity = param0, chainConstraint, sphereCollision)
syncBonePose()
```

Skema parameter (`13 §5` blok hero; makna `param[2..4]` **INFERRED → PROPOSED**):
```jsonc
"jiggle": {
  "gravity": 9.8,   // param0 OBSERVED = gravitasi (0,-v,0); 9.8 = PROPOSED default
  "radius":  1.0,   // param1 OBSERVED = radius sphere (default engine 1.0)
  "coefA":   0.5,   // param2 OBSERVED clamp[0,1]; makna INFERRED (damping/limit)
  "coefB":   0.5,   // param3 OBSERVED clamp[0,1]; makna INFERRED
  "solver":  0.5,   // param4 OBSERVED default 0.5; stiffness/limit INFERRED
  "colliders": []   // handoff config rantai (INFERRED isi)
}
```

**Wajib:** jiggle hoodie/rambut/trinket **tidak boleh** menulis state combat; collision pakai **sphere vs pushbox/OBB** fixed-point **di layer render** (bukan sim). Tuning lewat data, bukan kode. Lihat VFX view-layer sejenis di `21 §5.1`. Terbuka: **U1** makna `param[2..4]`.

## 3. Gold sink (pelengkap ekonomi)
Selain sewa dan rent-to-own: tiket masuk Relic, pembelian hero, ganti nama, dye/ganti warna kostum, furnitur Squad HQ, biaya daftar turnamen komunitas. Tidak ada biaya perbaikan gear, karena terasa menghukum pemain.

## 4. MVP: 2 hero
| Hero | Arketipe | State yang diuji |
|---|---|---|
| Melee Grappler | Jarak dekat, grab, lempar | Dash, Guard, Hitstun, Bound (grab), Down, Get-up i-frame, Gear rontok |
| Ranged Zoner | Proyektil, kontrol area | Airborne (launcher), Faint/Stun, Frozen, proyektil vs guard |
| Keduanya | — | Idle, Run, Jump, Gear swap, drop zone |
