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
Nilai berikut **OBSERVED** dari `ioTargetLookAtCameraController` (LostSaga `io3dengine.dll`) — aman dipakai sebagai **default awal** kamera quarter-view Nexus. Spesifikasi datanya (JSON) di `13 §9`. Tandai **OBSERVED** (bukan PROPOSED) karena berasal dari artefak, bukan tebakan desain.

| Parameter | Nilai | Catatan |
|---|---|---|
| Jarak kamera (rest / min / max / current) | **400 / 100 / 1000 / 400** | `snapThreshold` 1.0 → bila `|dist−400|<1`, snap ke 400 |
| Tinggi (`height`) | **1000** | offset lookAt |
| Spring jarak (k / d) | **2.5 / 0.25** | efektif 2K=5.0, 2D=0.5 |
| Spring posisi+rotasi (k / d) | **5.0 / 0.25** | satu spring untuk camPos |
| `rotateSpeed` | **4.0** | pengali input rotasi |
| Sensitivitas (yaw / pitch) | **0.1 / 0.07** | `yaw -= in*rotSpeed*0.1`; `pitch -= in*rotSpeed*0.07` |
| Batas pitch | **±70°** | clamp |
| `moveSpeed` | 50 | OBSERVED nilai; **peran INFERRED → PROPOSED** |

Alur `UpdatePos` (ditulis ulang, clean-room — pola perilaku, bukan salinan kode):
```
lookAt = targetPos (+ kompensasi tinggi 1000)
dist   = springDamp(k=5.0, d=0.5, cur=dist, rest=400); clamp(100,1000); if |dist-400|<1 → 400
yaw   -= inYaw   * 4.0 * 0.1 ;  pitch -= inPitch * 4.0 * 0.07 ;  pitch = clamp(±70)
target = lookAt + rotate(back, yaw, pitch) * dist
camPos = springDamp(k=5.0, d=0.25, cur=camPos, target); camPos = lookAt + normalize(camPos-lookAt)*dist
occlusion: ray camPos→lookAt vs sphere(lookAt, dist) → pull-in ke titik kontak
```

**Aturan wajib (desain Nexus):** kamera = **presentasi murni** — pakai `dt` client, **tak boleh** memengaruhi hitbox/sim/determinisme. Sediakan **3 spring terpisah** (jarak / posisi / rotasi) + occlusion pull-in. **PROPOSED tambahan:** screen-shake & hit-zoom sebagai offset/FOV *additive* di layer kamera (engine asli tak punya `Shake`), diskalakan dari "berat" hit. Terbuka: **U2** `moveSpeed=50` peran belum pasti (lihat `rea-2026-12-07-upgrade-data` §9).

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
