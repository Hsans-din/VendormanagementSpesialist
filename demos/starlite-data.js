/* STARLITE demo — data FIKTIF (dibangkitkan acak tetap). Tidak ada data perusahaan, mitra, atau pelanggan asli. */
(function () {
  let seed = 20261212;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  const wpick = (pairs) => { let t = pairs.reduce((s, p) => s + p[1], 0), r = rnd() * t; for (const [v, w] of pairs) { if ((r -= w) <= 0) return v; } return pairs[0][0]; };

  const REGIONS = ['Jabodetabek', 'Jawa Barat', 'Jawa Tengah & DIY', 'Jawa Timur'];
  const RCODE = { 'Jabodetabek': 'JKT', 'Jawa Barat': 'JBR', 'Jawa Tengah & DIY': 'JTG', 'Jawa Timur': 'JTM' };
  const CITY = { 'Jabodetabek': ['Bekasi', 'Depok', 'Tangerang', 'Bogor', 'Jakarta Timur'], 'Jawa Barat': ['Bandung', 'Cirebon', 'Karawang', 'Sukabumi'], 'Jawa Tengah & DIY': ['Semarang', 'Solo', 'Yogyakarta', 'Tegal'], 'Jawa Timur': ['Surabaya', 'Malang', 'Sidoarjo', 'Kediri'] };
  const W1 = ['Cakra', 'Bintang', 'Sinar', 'Lintas', 'Arunika', 'Garuda', 'Mega', 'Tirta', 'Samudra', 'Wira', 'Nusa', 'Kencana', 'Dharma', 'Cipta', 'Tunas', 'Surya', 'Adhi', 'Pelita', 'Rajawali', 'Candra'];
  const W2 = ['Jaringan', 'Optik', 'Fiber', 'Serat', 'Telematika', 'Kabel', 'Konektivitas', 'Data', 'Teknik', 'Infra'];
  const W3 = ['Nusantara', 'Mandiri', 'Utama', 'Prima', 'Abadi', 'Lestari', 'Persada', 'Sejahtera'];
  const FN = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hendra', 'Indah', 'Joko', 'Kartika', 'Lukman', 'Maya', 'Naufal', 'Oki', 'Putri', 'Rangga', 'Sari', 'Taufik', 'Umar', 'Vina', 'Wahyu', 'Yusuf', 'Zahra'];
  const LN = ['Saputra', 'Wijaya', 'Pratama', 'Hidayat', 'Nugraha', 'Kusuma', 'Santoso', 'Rahman', 'Utami', 'Setiawan', 'Firmansyah', 'Lestari'];
  const PICS = ['Raka', 'Sinta', 'Dimas', 'Laras', 'Bagas'];
  const ADMINS = ['Admin IJE 1', 'Admin IJE 2', 'Admin IJE 3'];
  const MONTHS = ['Jul 2026', 'Agu 2026', 'Sep 2026', 'Okt 2026', 'Nov 2026', 'Des 2026'];

  const mitra = [];
  const used = new Set();
  while (mitra.length < 54) {
    const nm = `${wpick([['PT', 8], ['CV', 2]])} ${pick(W1)} ${pick(W2)} ${pick(W3)}`;
    if (used.has(nm)) continue; used.add(nm);
    const region = pick(REGIONS), city = pick(CITY[region]);
    const kel = wpick([['none', 50], ['t1', 20], ['inner', 20], ['both', 10]]);
    const lengkap = rnd() > 0.2;
    mitra.push({
      id: 'M' + pad(mitra.length + 1), nama: nm, region, kota: city,
      direksi: `${pick(FN)} ${pick(LN)}`, hp: lengkap ? `0812-${ri(1000, 9999)}-${ri(1000, 9999)}` : '',
      email: lengkap ? `kontak${mitra.length + 1}@contoh-mitra.test` : '', alamat: lengkap ? `Jl. Contoh No. ${ri(1, 99)}, ${city}` : '',
      kelompok: kel, aktif: rnd() > 0.15, bagan: rnd() > 0.3, label: kel === 't1' || kel === 'both' ? 'Tier 1' : (rnd() > 0.7 ? 'Prioritas' : ''),
      jenis: wpick([['Konstruksi FO', 5], ['Managed Services', 4], ['Penjualan & IKR', 3]]),
      lengkap, poAfter: 0, poBefore: 0, sp: 0
    });
  }

  const STATUS = [['selesai', 34], ['proses', 26], ['belum', 14], ['need', 6], ['hold', 5], ['close', 9], ['cancel', 6]];
  const po = [];
  for (let i = 0; i < 132; i++) {
    const region = wpick([[REGIONS[0], 35], [REGIONS[1], 28], [REGIONS[2], 20], [REGIONS[3], 17]]);
    const st = wpick(STATUS);
    const pool = mitra.filter(m => m.region === region);
    const after = pick(pool), before = pick(mitra.filter(m => m.id !== after.id));
    const hpPO = ri(80, 420), hpAct = Math.max(0, hpPO - (rnd() > 0.75 ? ri(5, 60) : 0));
    const noSpk = st === 'belum' && rnd() > 0.5 ? '' : `SPK/${pad(ri(1, 999))}/IJE/${ri(8, 12)}/2026`;
    const done = st === 'selesai' || st === 'close';
    const tgl = new Date(2026, ri(6, 11), ri(1, 28));
    po.push({
      po: `PO-26-${pad(i + 1, 4)}`, bap: `BAP/${pad(ri(1, 400))}/${RCODE[region]}/2026`, stasiun: `STN-${RCODE[region]}-${pad(ri(1, 90))}`, region,
      after: after.nama, before: before.nama, pic: pick(PICS), spk: noSpk, tglSpk: noSpk ? tgl.toISOString().slice(0, 10) : '', status: st,
      remark: pick(['Menunggu verifikasi material', 'Koordinasi dengan coresite', 'Rekonsiliasi BOQ berjalan', 'Migrasi akun dijadwalkan', 'Menunggu tanda tangan', '']),
      doc: { bap: done || rnd() > 0.4, bastm: done || rnd() > 0.5, ba: st === 'cancel' ? rnd() > 0.3 : true, bam: done || rnd() > 0.6 },
      hpPO, hpAct, hc: ri(20, Math.max(21, hpAct)), migrasi: done || rnd() > 0.55, material: done || rnd() > 0.45, pending: !done && rnd() > 0.85,
      dp: ri(8, 60) * 1000000, dpPaid: done || rnd() > 0.3, bast: ri(20, 140) * 1000000, retensi: ri(2, 14) * 1000000, hcAmt: rnd() > 0.7 ? ri(10, 90) * 1000000 : 0, donasi: rnd() > 0.9 ? ri(1, 5) * 1000000 : 0,
      adminIje: pick(ADMINS), profile: rnd() > 0.1
    });
    after.poAfter++; before.poBefore++;
  }

  const SPK_TIPE = ['SPK Take Over', 'SPK Pengganti', 'SPK Managed Services', 'SPK IKR'];
  const spk = po.filter(p => p.spk).map((p, i) => ({
    no: p.spk, tipe: pick(SPK_TIPE), mitra: p.after, sebelumnya: p.before, stasiun: p.stasiun, region: p.region, project: pick(['FTTH Reguler', 'FTTH Inner City', 'Tier 1']),
    mailing: pick(MONTHS), doc: p.status !== 'belum' || rnd() > 0.5, po: p.po, tgl: p.tglSpk
  }));

  const sp = [];
  po.filter(p => p.status !== 'selesai' && rnd() > 0.55).forEach((p, i) => {
    const lvl = wpick([[1, 50], [2, 30], [3, 20]]), cl = rnd() > 0.78;
    const rel = new Date(2026, ri(8, 11), ri(1, 25));
    const od = Math.max(0, Math.round((new Date(2026, 11, 12) - rel) / 86400000) - ri(0, 14));
    sp.push({ no: `SP${lvl}/${pad(i + 1)}/IJE/2026`, po: p.po, mitra: p.before, site: p.stasiun, region: p.region, level: cl ? 'close' : lvl, overdue: cl ? 0 : od, release: rel.toISOString().slice(0, 10), pic: p.pic, dasar: pick(['Progres di bawah target', 'Respons melewati SLA', 'Material tidak sesuai BOQ', 'Dokumen laporan terlambat']), remark: cl ? 'Perbaikan diterima' : pick(['Menunggu respons mitra', 'Eskalasi ke manajemen', '']) });
    const m = mitra.find(x => x.nama === p.before); if (m) m.sp++;
  });

  const poCancel = po.filter(p => p.status === 'cancel' || (p.status === 'need' && rnd() > 0.4)).map((p, i) => ({
    po: p.po, ba: `BA-CNL/${pad(i + 1)}/2026`, doc: p.doc.ba, mitra: p.before, stasiun: p.stasiun, region: p.region, hpPO: p.hpPO, hpAct: p.hpAct, hc: p.hc,
    klas: pick(['Wanprestasi mitra', 'Lokasi tidak layak', 'Pengajuan mitra', 'Perubahan desain']), integrasi: p.status === 'cancel' ? 'Terhubung ke Take Over' : 'Belum terhubung', mailing: pick(MONTHS)
  }));

  const refund = [];
  mitra.filter(m => m.poBefore > 0).slice(0, 24).forEach((m, i) => {
    const jenis = wpick([['Refund DP', 5], ['Netoff', 4], ['HC', 2]]);
    const kew = ri(25, 900) * 1000000, pct = pick([0, 0.25, 0.5, 0.8, 0.95, 1]);
    refund.push({ id: `RF-${pad(i + 1)}`, mitra: m.nama, jenis, kewajiban: kew, diterima: Math.round(kew * pct), status: pct === 1 ? 'Lunas' : pct === 0 ? 'Belum' : 'Sebagian', ba: pct > 0 ? `BA-REK/${pad(i + 1)}/2026` : '', tgl: `2026-${pad(ri(8, 12), 2)}-${pad(ri(1, 28), 2)}`, catatan: jenis === 'Netoff' ? 'Dipotong dari tagihan berjalan' : 'Transfer ke rekening IJE' });
  });

  const reimb = [];
  for (let i = 0; i < 14; i++) reimb.push({ id: `RB-${pad(i + 1)}`, tgl: `2026-${pad(ri(9, 12), 2)}-${pad(ri(1, 28), 2)}`, pihak: pick(PICS), uraian: pick(['Transport audit lapangan', 'Biaya penarikan ONT', 'Biaya cetak dokumen', 'Akomodasi koordinasi region', 'Material pengganti darurat']), nilai: ri(1, 40) * 50000, status: pick(['Diajukan', 'Disetujui', 'Dibayar', 'Dibayar']) });

  const WF = ['Draft Dibuat', 'Review Draft', 'Done Email To Mitra', 'Feedback Mitra', 'Done Email To Admin', 'NO PKS Rilis', 'Done Sign IJE', 'Email To Mitra & Sign', 'Done'];
  const perjanjian = [];
  mitra.slice(0, 40).forEach((m, i) => {
    const jenis = pick(['PKS MS', 'PKS PJ', 'SPK MS', 'SPK MS']);
    const st = pick(WF);
    perjanjian.push({ id: `PJ-${pad(i + 1)}`, mitra: m.nama, jenis, status: st, nomor: ['NO PKS Rilis', 'Done Sign IJE', 'Email To Mitra & Sign', 'Done'].includes(st) ? `${jenis.replace(' ', '-')}/${pad(i + 1)}/IJE/2026` : '', sd: pick(['Belum Diminta', 'Diminta', 'Lengkap']), link: rnd() > 0.35, kel: m.kelompok, due: `2026-12-${pad(ri(1, 30), 2)}`, overdue: rnd() > 0.82, revisi: st === 'Feedback Mitra' && rnd() > 0.5, aksi: pick(['IJE', 'Mitra', 'Admin']) });
  });

  const fu = mitra.slice(0, 30).map((m, i) => ({ mitra: m.nama, pic: pick(PICS), regional: m.region, email: m.email || '', lampiran: rnd() > 0.2, status: rnd() > 0.5 ? 'done' : 'belum' }));
  const voucher = mitra.slice(5, 35).map((m) => ({ mitra: m.nama, email: m.email || '', lampiran: rnd() > 0.2, status: rnd() > 0.55 ? 'done' : 'belum' }));
  const tracker = po.slice(0, 80).map(p => ({ stasiun: p.stasiun, po: p.po, mitra: p.after, pic: p.pic, admin: p.adminIje, region: p.region, status: p.status, hp: p.hpAct }));

  const surat = [];
  for (let i = 0; i < 16; i++) surat.push({ no: `${pad(ri(1, 300))}/VM-IJE/${pick(['XI', 'XII'])}/2026`, tentang: pick(['Pemberitahuan take over PO', 'Permintaan data mitra', 'Undangan rekonsiliasi', 'Penyampaian SP', 'Konfirmasi migrasi akun']), tgl: `2026-${pad(ri(10, 12), 2)}-${pad(ri(1, 28), 2)}`, tujuan: pick(mitra).nama });

  const migrasi = [];
  for (let i = 0; i < 18; i++) { const p = pick(po); migrasi.push({ id: `MG-${pad(i + 1)}`, mitra: p.after, stasiun: p.stasiun, tipe: pick(['Migrasi akun IKR', 'Create stasiun']), status: pick(['Diajukan', 'Diproses IT', 'Selesai', 'Selesai']), tgl: `2026-${pad(ri(10, 12), 2)}-${pad(ri(1, 28), 2)}` }); }

  const signing = [
    { id: 'DOC-0412', nama: 'SPK Pengganti - contoh A.pdf', status: 'Menunggu', signers: [{ n: 'Direktur Utama IJE', s: 'Selesai' }, { n: 'Direktur Mitra', s: 'Menunggu' }] },
    { id: 'DOC-0411', nama: 'BA Cancel PO - contoh B.pdf', status: 'Selesai', signers: [{ n: 'Vendor Management', s: 'Selesai' }, { n: 'Direktur Mitra', s: 'Selesai' }] },
    { id: 'DOC-0409', nama: 'PKS MS - contoh C.pdf', status: 'Draft', signers: [{ n: 'Direktur Utama IJE', s: 'Menunggu' }, { n: 'Direktur Mitra', s: 'Menunggu' }] }
  ];
  const signers = [{ id: 'SG-01', nama: 'Direktur Utama IJE (contoh)', pin: '••••' }, { id: 'SG-02', nama: 'Vendor Management (contoh)', pin: '••••' }, { id: 'SG-03', nama: 'Direktur Mitra (contoh)', pin: '••••' }];

  const arsip = [
    { kat: 'BAP PO', ico: '📄', n: po.filter(p => p.doc.bap).length }, { kat: 'BA Serah Terima Material (BASTM)', ico: '📦', n: po.filter(p => p.doc.bastm).length },
    { kat: 'SPK Take Over', ico: '📑', n: spk.filter(s => s.doc).length }, { kat: 'BA Cancel IKR & MS', ico: '🚫', n: poCancel.filter(c => c.doc).length },
    { kat: 'Dokumen SP-1/2/3', ico: '⚠️', n: sp.length }, { kat: 'Rincian PO', ico: '🧾', n: po.length }
  ];

  const roles = {
    viewer: { label: 'Viewer — pemantau', menu: ['dash', 'takeover', 'info', 'tracker', 'spk', 'sp', 'arsip', 'search'] },
    operator: { label: 'Operator — admin operasional', menu: ['dash', 'takeover', 'ikr', 'info', 'perjanjian', 'fu', 'voucher', 'email', 'spk', 'tracker', 'cancel', 'refund', 'reimb', 'arsip', 'signing', 'generate', 'search', 'sp'] },
    owner: { label: 'Akun Utama — akses penuh', menu: ['dash', 'takeover', 'ikr', 'info', 'perjanjian', 'fu', 'voucher', 'email', 'spk', 'tracker', 'cancel', 'refund', 'reimb', 'arsip', 'signing', 'generate', 'search', 'sp', 'user'] }
  };
  const users = [{ nama: 'Pengguna Demo', user: 'demo.owner', role: 'owner', login: 'Hari ini' }, { nama: 'Operator Contoh', user: 'operator.a', role: 'operator', login: 'Kemarin' }, { nama: 'Pemantau Contoh', user: 'viewer.a', role: 'viewer', login: '3 hari lalu' }];
  const log = [];
  const acts = [['auth', 'Login berhasil'], ['data', 'Edit data PO'], ['doc', 'Generate BAP PO'], ['doc', 'Upload BASTM bertanda tangan'], ['akun', 'Ubah hak akses role'], ['exp', 'Export CSV Data Mitra Takeover'], ['data', 'Tambah data SP']];
  for (let i = 0; i < 28; i++) { const a = pick(acts); log.push({ t: `2026-12-${pad(ri(1, 12), 2)} ${pad(ri(7, 18), 2)}:${pad(ri(0, 59), 2)}`, u: pick(users).user, k: a[0], d: a[1] + (a[0] === 'doc' || a[0] === 'data' ? ' · ' + pick(po).po : '') }); }

  window.SL = { REGIONS, MONTHS, PICS, mitra, po, spk, sp, poCancel, refund, reimb, perjanjian, WF, fu, voucher, tracker, surat, migrasi, signing, signers, arsip, roles, users, log };
})();
