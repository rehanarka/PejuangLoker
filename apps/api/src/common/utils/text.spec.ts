import { describe, expect, it } from 'vitest';
import {
  duplicateScore,
  jaccardSimilarity,
  parseOptionalDate,
  parseOptionalInt,
  slugify,
  splitList,
} from './text.js';

describe('slugify', () => {
  it('membuat slug yang aman dari judul dan perusahaan', () => {
    expect(slugify('Staf Administrasi — PT Maju Jaya!')).toBe(
      'staf-administrasi-pt-maju-jaya',
    );
  });

  it('menghapus spasi dan karakter di tepi', () => {
    expect(slugify('  Teknologi Informasi  ')).toBe('teknologi-informasi');
  });
});

describe('jaccardSimilarity', () => {
  it('mengembalikan 1 untuk teks yang identik', () => {
    expect(jaccardSimilarity('Staf Administrasi', 'Staf Administrasi')).toBe(1);
  });

  it('mengembalikan 0 untuk teks tanpa token yang sama', () => {
    expect(jaccardSimilarity('Akuntan', 'Sopir')).toBe(0);
  });
});

describe('duplicateScore', () => {
  it('memberi skor tinggi untuk lowongan yang sama', () => {
    const score = duplicateScore(
      { title: 'Staf Administrasi', companyName: 'PT Maju', city: 'Jakarta' },
      { title: 'Staf Administrasi', companyName: 'PT Maju', city: 'Jakarta' },
    );
    expect(score).toBe(1);
  });

  it('memberi skor lebih rendah jika perusahaan dan kota berbeda', () => {
    const score = duplicateScore(
      { title: 'Staf Administrasi', companyName: 'PT Maju', city: 'Jakarta' },
      { title: 'Staf Administrasi', companyName: 'CV Lain', city: 'Bandung' },
    );
    expect(score).toBeLessThan(0.72);
  });
});

describe('parseOptionalInt', () => {
  it('mengembalikan undefined untuk kosong', () => {
    expect(parseOptionalInt('')).toBeUndefined();
    expect(parseOptionalInt(undefined)).toBeUndefined();
  });

  it('mengurai angka dengan pemisah ribuan', () => {
    expect(parseOptionalInt('3.500.000')).toBe(3500000);
    expect(parseOptionalInt(2500000)).toBe(2500000);
  });

  it('menolak nilai yang bukan angka', () => {
    expect(parseOptionalInt('abc')).toBeUndefined();
    expect(parseOptionalInt('-')).toBeUndefined();
  });
});

describe('parseOptionalDate', () => {
  it('mengurai tanggal ISO', () => {
    const date = parseOptionalDate('2026-11-12');
    expect(date?.getUTCFullYear()).toBe(2026);
    expect(date?.getUTCMonth()).toBe(10);
    expect(date?.getUTCDate()).toBe(12);
  });

  it('mengembalikan undefined untuk tanggal tidak valid', () => {
    expect(parseOptionalDate('bukan tanggal')).toBeUndefined();
  });
});

describe('splitList', () => {
  it('memisahkan daftar dengan baris baru, pipa, atau titik koma', () => {
    expect(splitList('Excel | Administrasi\nKomunikasi; Teliti')).toEqual([
      'Excel',
      'Administrasi',
      'Komunikasi',
      'Teliti',
    ]);
  });

  it('mengembalikan array kosong untuk nilai kosong', () => {
    expect(splitList('')).toEqual([]);
    expect(splitList(null)).toEqual([]);
  });
});
