import { beforeEach, describe, expect, it, vi } from 'vitest';

const kamar = { id: 7, name: 'Deluxe', bed_type: '1 King Bed', bed_size: '180 x 200 cm', price: 550000, image_url: null };
const jawab = (status, body) => vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

let fetchRooms;
beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.contoh.test/');
  ({ fetchRooms } = await import('./api'));
});

describe('fetchRooms', () => {
  it('mengubah data server menjadi data kamar untuk tampilan', async () => {
    const fetch = jawab(200, { data: [{ ...kamar, image_url: 'https://cdn.test/a.jpg' }] });
    vi.stubGlobal('fetch', fetch);

    expect(await fetchRooms()).toEqual([
      { id: 7, name: 'Deluxe', type: 'Deluxe', bed: '1 King Bed', size: '180 x 200 cm', price: 550000, image: 'https://cdn.test/a.jpg' },
    ]);
    expect(fetch.mock.calls[0][0]).toBe('https://api.contoh.test/api/rooms?limit=50');
  });

  it('memakai foto contoh kalau server belum punya foto', async () => {
    vi.stubGlobal('fetch', jawab(200, { data: [kamar] }));
    expect((await fetchRooms())[0].image).toMatch(/^https:\/\//);
  });

  it('menolak jawaban error dari server', async () => {
    vi.stubGlobal('fetch', jawab(500, { error: 'Kesalahan server' }));
    await expect(fetchRooms()).rejects.toThrow('HTTP 500');
  });
});
