require("./instrument");
const { openDb } = require("./db");
const { createApp } = require("./app");

// Secret bawaan ada di kode publik, jadi token admin bisa dipalsukan kalau dipakai di produksi.
if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
  console.error("JWT_SECRET belum diisi");
  process.exit(1);
}

const port = process.env.PORT || 3000;
openDb()
  .then((db) => {
    console.log("Database:", db.kind);
    createApp(db).listen(port, () => console.log(`Buka http://localhost:${port}`));
  })
  .catch((e) => {
    console.error("Gagal memulai server:", e);
    process.exit(1);
  });
