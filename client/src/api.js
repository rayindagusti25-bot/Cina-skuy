import { ROOMS } from './data/rooms';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

// Server belum menyimpan foto untuk kamar awal, jadi foto contoh dipakai sampai admin mengunggahnya.
const toRoom = (r, i) => ({
  id: r.id,
  name: r.name,
  type: r.name,
  bed: r.bed_type,
  size: r.bed_size,
  price: r.price,
  image: r.image_url || ROOMS[i % ROOMS.length].image,
});

export async function fetchRooms(signal) {
  const res = await fetch(`${API_BASE_URL}/api/rooms?limit=50`, { signal });
  if (!res.ok) throw new Error(`Gagal memuat kamar (HTTP ${res.status})`);
  return (await res.json()).data.map(toRoom);
}
