# Room / Party Multi-Pemain — Skema & Rencana (SOCIAL-4 revisi)

> **Status:** RENCANA (2026-12-01) atas permintaan user: invite sadar-online, **ruang 5 orang**, ready-check,
> find-match + **cancel bisa semua pemain**, keluar room. Temuan: `NexusPartyConfig` sendiri mencatat *"matchmaking
> backend masih 1v1; ukuran >1 baru VISUAL"* → room multi-manusia **belum pernah dibangun**. Ini rencananya.

## Temuan kondisi sekarang (hasil "cek lagi")
- `party-screen` (NexusLobbyController) = **front-end solo** ke matchmaking: MULAI → cari lawan; cancel/back hanya saat searching, **satu pemain**.
- Slot tim (Battle=3, FactionWar/NexusCup=5 di `NexusPartyConfig`) = **visual saja**; tak diisi pemain nyata.
- Invite (`/party/invite`) **tak cek online** → **(SUDAH DIPERBAIKI 2026-12-01: tolak invite ke offline)**.
- Photon room = `MaxPlayers=2` (spike) + Quantum `PlayerCount` 2/3/10 — **belum ada sesi 5-manusia nyata**.

## Skema DATA (backend)
```
Room {
  id, leaderId, mode (battle/factionwar/nexuscup), capacity (3/5),
  status : enum { Gathering, Searching, InMatch, Closed },
  roomCode : string,            // room Photon saat start (semua member join ini)
  createdAt
}
RoomMember { id, roomId, playerId (UNIK: 1 pemain = 1 room), ready (bool), joinedAt }
```

## ENDPOINT (REST + push SignalR grup `room:<id>`)
- `POST /rooms {mode}` → buat (leader, auto-join, ready=false). 1 room/pemain.
- `GET /me/room` → room + members (nama/online/ready/leader).
- `POST /rooms/invite {toId}` → undang teman **ONLINE** ke room-ku (reuse PlayInvite + roomId; penerima accept → join).
- `POST /rooms/{id}/join` → gabung (bila belum penuh & tak di room lain).
- `POST /rooms/ready {ready}` → toggle ready-ku.
- `POST /rooms/leave` → keluar; **leader keluar → transfer ke tertua / Close bila sendiri**.
- `POST /rooms/start` → **leader** mulai find-match (syarat: semua member ready). status→Searching, set roomCode.
- `POST /rooms/cancel` → **SEMUA member** boleh batalkan. status→Gathering.
- Room chat = reuse channel `party`/`squad`-style (scopeId=roomId).
- Realtime: push `room` (update state) ke grup `room:<id>` tiap aksi; **polling fallback** (seperti friend/chat).

## FLOW (UI = party-screen yang sudah ada, didorong state room)
1. MAIN → buat/lihat room (mode). Leader undang teman online (list teman di panel `party-invite`).
2. Slot diisi **member nyata** (nama/avatar/online/ready). Tiap pemain tekan **SIAP**.
3. Semua SIAP → **leader** tombol **FIND MATCH** aktif → status Searching.
4. Searching: **tombol BATAL untuk semua** → kembali Gathering. **KELUAR ROOM** kapan saja.
5. Match ketemu → semua member `UiJoinRoom(roomCode)` (Photon room sama).

## Ketergantungan BESAR (kenapa bertahap + butuh playtest)
- **Photon 5-pemain**: `MaxPlayers`/`PlayerCount` + sesi Quantum 5-manusia + **pembagian tim** → perubahan sim/matchmaking (bukan hanya meta). Ini NX-27 (Battle 3v3) / team-mode nyata.
- **Realtime**: ready/join/cancel idealnya **push SignalR** (hub sudah ada; client butuh DLL) — polling bisa jadi MVP tapi terasa lambat utk ready-check.
- **Tes live multi-klien**: alur ini tak bisa diverifikasi offline.

## RENCANA BERTAHAP
- **R-1 ✅ SELESAI (2026-12-01):** backend Room state + endpoint (buat/join/ready/leave/start/cancel + online-invite) + tes. Start hanya set status+roomCode (belum sentuh Photon). `RoomEndpoints.cs`; migration `AddRooms` (applied); backend **145 hijau**; `/me/invites` +roomCode. Commit `74c6724`.
- **R-2 ✅ SELESAI (2026-12-01):** klien wire team-layout ke state room (slot nyata/avatar/online/SIAP, FIND MATCH leader, BATAL-semua, KELUAR, panel UNDANG teman online) via polling `/me/room` 2dtk. Undangan mode="room" → JoinRoom + buka Ruang Tim. `NexusLobbyController.Room.cs`; compile 0 err; E2E **9/9 hijau**. Commit `a4fbe3e`.
- **R-3 (Photon, butuh user):** sesi Quantum N-manusia + pembagian tim (= NX-27). Butuh perubahan sim + tes live. FIND MATCH kini hanya set status+roomCode; di sinilah semua member `UiJoinRoom(roomCode)`.
- **R-4:** realtime SignalR Room (ganti polling) — butuh DLL client.

Terkait: `docs/research/social-system-plan.md`, `docs/29-party-lobby-plan.md`, `docs/16`, `NexusPartyConfig.cs`, `NexusGame` matchmaking.
