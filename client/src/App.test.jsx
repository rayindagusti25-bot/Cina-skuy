import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

// Intl menulis "Rp" dengan spasi khusus, jadi spasi disamakan dulu sebelum dibandingkan.
const teks = (el) => el.textContent.replace(/\s+/g, ' ');
const klik = (name) => fireEvent.click(screen.getByRole('button', { name }));
const isi = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

const bukaDetailDeluxe = () => klik(/^Pesan Deluxe King/);
const isiTanggal = (masuk, keluar) => {
  isi(/Check-in/, masuk);
  isi(/Check-out/, keluar);
};

beforeEach(() => {
  window.scrollTo = vi.fn();
  render(<App />);
});
afterEach(cleanup);

describe('formulir pemesanan di beranda', () => {
  it('menghitung total termasuk pajak 10% saat jumlah malam ditambah', () => {
    const form = screen.getByRole('button', { name: /^Pesan Deluxe King/ }).closest('form');
    expect(teks(form)).toContain('Rp 1.210.000');
    klik('Tambah satu malam');
    expect(teks(form)).toContain('Rp 1.815.000');
  });

  it('tidak bisa kurang dari satu malam', () => {
    klik('Kurangi satu malam');
    expect(screen.getByText('1 malam')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Kurangi satu malam' }).disabled).toBe(true);
  });
});

describe('halaman pemesanan', () => {
  it('menyimpan pesanan yang valid ke riwayat', () => {
    bukaDetailDeluxe();
    isiTanggal('2027-01-10', '2027-01-12');
    klik('Konfirmasi Pesanan');

    expect(screen.getByRole('heading', { name: 'Pesanan Berhasil' })).toBeTruthy();
    klik('Lihat Riwayat Pesanan');
    const isiHalaman = teks(document.body);
    expect(isiHalaman).toMatch(/Deluxe King \(HTL-\d{4}\)/);
    expect(isiHalaman).toContain('2027-01-10 → 2027-01-12 (2 malam)');
    expect(isiHalaman).toContain('Rp 1.210.000');
    expect(isiHalaman).toContain('Menunggu Pembayaran');
  });

  it.each([
    ['sebelum check-in', '2027-01-09'],
    ['sama dengan check-in', '2027-01-10'],
  ])('menolak check-out %s', (_, keluar) => {
    bukaDetailDeluxe();
    isiTanggal('2027-01-10', keluar);

    const tombol = screen.getByRole('button', { name: 'Konfirmasi Pesanan' });
    expect(tombol.disabled).toBe(true);
    fireEvent.submit(tombol.closest('form'));
    expect(screen.queryByRole('heading', { name: 'Pesanan Berhasil' })).toBeNull();
  });
});

describe('login admin', () => {
  it('menolak email atau password yang salah', () => {
    klik('Buka menu');
    klik('Login Admin');
    isi('Email Admin', 'orang@contoh.test');
    isi('Password', 'salah');
    klik('Masuk ke Panel Admin');

    expect(screen.getByText('Email atau password admin salah.')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Kelola Pesanan' })).toBeNull();
  });
});

describe('riwayat', () => {
  it('memberi tahu kalau belum ada pesanan', () => {
    klik('Buka menu');
    klik('Riwayat Pesanan');
    expect(within(document.body).getByText('Belum ada pesanan.')).toBeTruthy();
  });
});
