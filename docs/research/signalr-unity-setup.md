# SignalR Unity Client — Setup (SOCIAL-2b)

> **Status:** backend Hub SIAP & live (2026-11-27). Bagian ini = **langkah yang perlu kamu jalankan** untuk
> menyalakan realtime di klien Unity. Kenapa manual: Unity tak native NuGet, dan kode client yang mereferensi
> tipe SignalR takkan compile tanpa DLL-nya — jadi tak bisa di-commit buta. REST-polling tetap jalan sbg fallback.

## Backend (sudah jadi)
- Endpoint Hub: **`/hub`** (di `PhotonBackend.Api`, `NexusHub.cs`). Auth JWT via **query** `?access_token=<token>`
  (WebSocket tak bisa header Authorization).
- Grup: `lobby` (semua), `user:<playerId>` (whisper/undangan/room), `squad:<squadId>` (chat squad).
- Event ke klien:
  - **`chat`** (payload = ChatMessage: id, channel, senderId, senderName, scopeId, body, sentAt). Push saat `POST /chat/send`.
  - **`room`** (T-08, 2026-12-07) — payload `{ room: <obj|null> }`, **shape identik `GET /me/room`** (roomId, mode,
    capacity, status, roomCode, leaderId, **isLeader per-penerima**, members[]). Di-push ke grup `user:<id>` **tiap
    anggota** pada setiap mutasi room (Create/Join/Ready/Leave/Kick/Start/Cancel di `RoomEndpoints`). Anggota yang
    **keluar/di-kick/room ditutup** → `{ room: null }`. **Terverifikasi** 7/7 dgn SignalR client nyata (2 akun).
- REST GET tetap ada (riwayat chat & `/me/room` sbg fallback/initial-load).

## Langkah klien Unity
> **STATUS 2026-12-07 (T-08/T-10): SUDAH DIIMPLEMENTASI untuk Room.** DLL terpasang via **NuGetForUnity (OpenUPM)**
> → `Microsoft.AspNetCore.SignalR.Client 8.0.34` (restore-on-load dari `Assets/packages.config`; `Assets/Packages`
> di-gitignore). `NexusBackend.StartRealtimeAsync()` connect ke `/hub`, event **`room`** → `OnRoomPush` (lihat
> `NexusLobbyController.Room`), polling turun jadi fallback 15s. `link.xml` cegah strip IL2CPP. **Chat realtime**
> (`On("chat")`) tinggal wire handler — infra hub klien sudah siap. Langkah di bawah = referensi/riwayat.

### 1. Impor DLL SignalR .NET client
Pilih salah satu:
- **NuGetForUnity** (disarankan): pasang package `NuGetForUnity`, lalu install `Microsoft.AspNetCore.SignalR.Client`
  (menarik dependensi: `Microsoft.AspNetCore.Http.Connections.Client`, `System.Threading.Channels`,
  `Microsoft.Extensions.*`, `System.Text.Encodings.Web`, dll).
- **Manual**: unduh DLL di atas (target netstandard2.1) → taruh di `Assets/Plugins/SignalR/`. Pastikan versi cocok
  (mis. 8.0.x, sejajar backend). Hapus DLL yang duplikat dgn yang sudah ada di Unity.

### 2. Klien hub (contoh)
`NexusHubClient.cs` (MonoBehaviour atau dipanggil dari NexusGame):
```csharp
using Microsoft.AspNetCore.SignalR.Client;
var hub = new HubConnectionBuilder()
    .WithUrl(baseUrl + "/hub?access_token=" + token)   // token = NexusBackend JWT
    .WithAutomaticReconnect()
    .Build();
hub.On<NexusBackend.ChatMsgRow>("chat", msg => mainThread.Enqueue(() => RouteChat(msg)));
await hub.StartAsync();
// saat masuk squad: await hub.InvokeAsync("JoinSquad", squadId);
```
> Callback SignalR datang di thread non-UI → **marshal ke main thread** sebelum sentuh UI Toolkit
> (mis. antrean + dump di Update, atau `UnityMainThreadDispatcher`).

### 3. Hook ke UI yang sudah ada
`RouteChat(msg)` → berdasarkan `msg.channel`:
- `lobby` → `AppendChat` (NexusLobbyController.Chat).
- `whisper` → `AppendDm` bila overlay DM dgn lawan itu terbuka.
- `squad` → `AppendSquadChat`.
Lalu **kurangi/padamkan polling** (ChatTick/DmTick/SquadTick) jadi fallback saja (mis. interval besar) karena push sudah realtime.

#### Event `room` (T-08) — ganti polling `/me/room`
```csharp
// payload shape == GET /me/room ({ room: {...}|null }). Parse ulang pakai MyRoomWrap yg sudah ada.
hub.On<string>("room", raw => mainThread.Enqueue(() => {
    var room = JsonUtility.FromJson<NexusBackend.MyRoomWrap>(raw)?.room;      // null-safe spt GetMyRoomAsync
    if (room != null && string.IsNullOrEmpty(room.roomId)) room = null;        // guard JsonUtility {"room":null}
    _lobby.OnRoomPush(room);   // set _room + RenderRoom (atau EndRoom bila null)
}));
```
> SignalR biasanya mengirim objek; bila klien menerima sbg tipe-kuat, daftarkan `On<RoomPushWrap>` alih-alih `On<string>`.
> Di `NexusLobbyController.Room`: tambah `OnRoomPush(room)` = set `_room`, bila null → `EndRoom`, selain itu `RenderRoom`.
> Lalu **turunkan `PollRoom`** jadi fallback (mis. tiap 15–20 s, bukan ~2 s) karena push sudah realtime.

### 4. Presence & undangan (opsional lanjutan)
Backend bisa ditambah push `presence`/`invite` ke grup `user:<id>` (belum di-wire; sekarang presence pakai `/me/ping`).
Bila mau, tambahkan `hub.Clients.Group("user:"+friendId).SendAsync("presence", ...)` di endpoint ping/invite.

### 5. IL2CPP / build
Tambah `link.xml` agar tipe SignalR tak di-strip saat IL2CPP. Tes di build nyata (bukan hanya editor).

## Verifikasi (butuh playtest-mu)
2 klien login berbeda → kirim lobby chat / whisper / squad chat → pesan **muncul instan** di klien lain tanpa tunggu poll.
Bila gagal connect: cek token di query, CORS/WebSocket di reverse proxy (Caddy) mengizinkan `/hub` upgrade.

Terkait: `docs/36-realtime-decision.md` (K-11), `docs/research/social-system-plan.md`, backend `NexusHub.cs`/`ChatEndpoints.cs`.
