# Prompt Generate Logo Tier (Gemini / image model) — Nexus Saga

6 tier (makin tinggi makin ngeri + aura makin dahsyat). **Nama file WAJIB** (sudah di-wire di kode/USS):\
\
`photon-backend/game/Assets/NexusUI/Sprites/emblem_<key>.png`\
\
Keys: `rookie, contender, rival, gladiator, conqueror, nexuslegend`.\
\
Drop PNG ke folder itu → otomatis muncul di Profil/Lobby/Ladder (tanpa ubah kode).

## Aturan output (WAJIB, biar konsisten & bisa dipakai UI)

* **Transparent background (PNG, alpha)**, 1:1 square (mis. 1024×1024), emblem di tengah, padding merata, emblem mengisi ~80% frame.

* **TANPA teks/huruf/angka/watermark**, tanpa latar scene.

* Satu **seri/family** yang konsisten: siluet dasar sama (crest/perisai bersayap), kerumitan + material + aura naik tiap tier.

* Gaya: **game rank emblem**, tampak depan, simetris, vector-meets-3D UI, siluet tegas, rim-light, tepi bersih.

* Palet dunia: **navy gelap + cyan + emas**, aksen neon (dunia urban cyber-street).

* Generate **satu tier per prompt** (konsistensi lebih baik). Kalau model dukung referensi, pakai hasil Rookie sebagai acuan bentuk, lalu naikkan tiap tier.

## BASE PROMPT (tempel di SETIAP tier, lalu tambahkan blok tier)

```javascript
Game rank emblem icon for a futuristic urban cyber-street brawler called "Nexus Saga".
A single centered crest/badge, front view, symmetrical, bold readable silhouette, clean
vector-meets-3D game-UI style, rim lighting, deep navy + cyan + gold palette with neon accents.
Transparent background (PNG with alpha), 1:1 square, generous even padding, emblem fills ~80% of frame.
NO text, NO letters, NO numbers, NO watermark, no background scene. Part of a consistent emblem series.
Crisp edges, high detail, works both as a tiny UI icon and a large showcase.
```

## PER-TIER (tambahkan setelah BASE)

### 1) emblem_rookie.png — Rookie (tier 1/6, pemula)

```javascript
TIER 1 of 6, the humble beginner rank. Simple weathered BRONZE crest, a single small chevron
or one modest wing, minimal ornament, soft dim glow. Calm, humble, low power. Aura: none to very faint.
```

### 2) emblem_contender.png — Contender (2/6)

```javascript
TIER 2 of 6. Polished IRON/STEEL crest, dual chevrons, one small cyan gem at center, thin cool
cyan edge-glow. A bit more ornate than bronze, still grounded. Aura: faint thin mist.
```

### 3) emblem_rival.png — Rival (3/6)

```javascript
TIER 3 of 6. SILVER crest with glowing blue energy veins, angular spread wings, a bright core gem,
sharper spikes, confident and battle-ready. Aura: flowing blue energy wisps around the emblem.
```

### 4) emblem_gladiator.png — Gladiator (4/6)

```javascript
TIER 4 of 6. Fierce GOLD crest, large spread wings, crossed-blades motif, burning orange-gold energy,
battle-worn and imposing, heroic menace. Aura: radiant golden flames licking the edges.
```

### 5) emblem_conqueror.png — Conqueror (5/6)

```javascript
TIER 5 of 6. Menacing PLATINUM + CRIMSON crest, massive jagged wings and horns, a cracked energy
core leaking red-violet power, intimidating and dangerous. Aura: violent crimson-violet energy storm
with floating broken shards. Clearly fearsome.
```

### 6) emblem_nexuslegend.png — Nexus Legend (6/6, puncak)

```javascript
TIER 6 of 6, the ULTIMATE god-tier rank. Terrifying cosmic BLACK-GOLD crest, overwhelming divine-yet-
demonic wings and horns, reality-cracking rifts of white-gold energy, a molten glowing core, awe-inspiring
and dreadful. Aura: colossal swirling cosmic energy, arcs of lightning, glowing runes, fractured space
around the emblem. Maximum menace, power and grandeur.
```

## (Opsional) AURA TERPISAH untuk bingkai avatar (`prof-aura`)

Kalau mau aura di belakang avatar profil terpisah dari logo, generate 6 PNG aura transparan (lingkaran/oval energi,\
\
tanpa emblem) dengan eskalasi sama: rookie=nyaris tak ada → nexuslegend=badai kosmik. Simpan mis. `aura_<key>.png`\
\
(belum di-wire; bilang kalau mau, nanti kutambah kelas USS + logika faksi/tier).

## Setelah dapat gambar

1. Taruh 6 file di `Assets/NexusUI/Sprites/` dengan nama `emblem_<key>.png` persis.

2. Bilang ke Claude → aku refresh + pastikan import (sRGB/alpha) benar + cek muncul di Profil/Ladder.
