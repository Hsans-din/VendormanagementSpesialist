/* STARLITE demo: lapisan data fiktif.
   Aplikasi memakai kode tampilan aslinya, tetapi semua permintaan ke Google Sheets, Apps Script dan Supabase
   dijawab di sini dengan data karangan. Tidak ada koneksi ke server nyata dan tidak ada data perusahaan. */
(function () {
  'use strict';
  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  var seed = 20261212;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function pad(n, l) { return String(n).padStart(l || 2, '0'); }
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function dstr(d) { return pad(d.getDate()) + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); }
  function dago(n) { var d = new Date(2026, 11, 12); d.setDate(d.getDate() - n); return d; }

  /* ---------- nama karangan ---------- */
  var A = ['Nusa', 'Cipta', 'Karya', 'Mitra', 'Adhi', 'Tirta', 'Surya', 'Bintang', 'Wira', 'Sinar', 'Rajawali', 'Garuda', 'Prima', 'Tunas', 'Harapan', 'Lintas', 'Arta', 'Dharma', 'Kencana', 'Mega', 'Pelita', 'Samudera', 'Gema', 'Citra', 'Bumi', 'Duta', 'Satria', 'Tiara', 'Wahana', 'Anugerah'];
  var B = ['Konektivitas', 'Jaringan', 'Telematika', 'Infra', 'Fiber', 'Optik', 'Data', 'Kabel', 'Teknik', 'Digital', 'Serat', 'Komunikasi'];
  var C = ['Abadi', 'Mandiri', 'Nusantara', 'Persada', 'Lestari', 'Utama', 'Sejahtera', 'Prima', 'Jaya', 'Perkasa'];
  var NAMA = []; var seen = {};
  while (NAMA.length < 150) { var n = (rnd() > 0.2 ? 'PT ' : 'CV ') + pick(A) + ' ' + pick(B) + ' ' + pick(C); if (!seen[n]) { seen[n] = 1; NAMA.push(n); } }
  var PIC = ['Sinta', 'Raka', 'Dimas', 'Laras', 'Bagas', 'Maya', 'Fajar', 'Ayu'];
  var DIR = ['Budi Santoso', 'Siti Aminah', 'Agus Pratama', 'Dewi Lestari', 'Eko Wibowo', 'Rina Kurnia', 'Hendra Gunawan', 'Wahyu Nugroho', 'Yuni Astuti', 'Bambang Hartono'];
  var REG = ['JABAR', 'JABODEBEK - BANTEN', 'JATENG', 'JATIM'];
  var KOTA = { 'JABAR': ['Bandung', 'Cirebon', 'Bogor', 'Bekasi'], 'JABODEBEK - BANTEN': ['Jakarta Selatan', 'Tangerang', 'Depok', 'Jakarta Timur'], 'JATENG': ['Semarang', 'Solo', 'Magelang', 'Tegal'], 'JATIM': ['Surabaya', 'Malang', 'Kediri', 'Sidoarjo'] };
  var STN = { 'JABAR': ['CIREBON', 'BOJONG', 'CISAUA', 'LEMBANG', 'SUKASARI', 'DAGO'], 'JABODEBEK - BANTEN': ['LENTENG AGUNG', 'PESING', 'TAMBUN', 'CIPUTAT', 'SAWANGAN', 'KEBAYORAN'], 'JATENG': ['MAOS', 'CIPARI', 'UNGARAN', 'SALATIGA', 'BANYUMAS'], 'JATIM': ['WARU', 'RUNGKUT', 'KLAKAH', 'LAWANG', 'GRESIK'] };

  /* ---------- sheet: Info Perseroan ---------- */
  var perseroan = [['Nama Singkat', 'Nama Perusahaan', 'Jenis', 'Alamat', 'Direksi', 'No HP', 'Email', 'Info', 'Status']];
  NAMA.forEach(function (nm, i) {
    var r = REG[i % 4], kota = pick(KOTA[r]), miss = rnd() < 0.18;
    var short = nm.replace(/^(PT|CV) /, '').toUpperCase();
    var jenis = (i % 9 === 0) ? 'Big Mitra' : 'Local Mitra';
    var st = rnd() < 0.82 ? 'Aktif' : 'Tidak Aktif';
    perseroan.push([short, nm, miss ? '' : jenis, miss ? '' : 'Jl. Contoh No. ' + ri(1, 99) + ', ' + kota, miss && rnd() < 0.5 ? '' : pick(DIR), miss ? '' : '08' + ri(11, 99) + '-' + ri(1000, 9999) + '-' + ri(1000, 9999), 'kontak' + i + '@contoh-mitra.example', i % 11 === 0 ? 'Tier 1' : (i % 13 === 0 ? 'Inner City' : ''), st]);
  });
  /* ---------- sheet: Data Mitra Takeover ---------- */
  var tk = [(function () { var h = []; for (var i = 0; i < 37; i++) h.push('Kolom ' + i); h[0] = 'No PO'; h[1] = 'No BAP'; h[2] = 'Stasiun'; return h; })()];
  var tkLinks = {};
  var SPKN = 0;
  for (var i = 0; i < 130; i++) {
    var r = REG[i % 4], stn = pick(STN[r]), row = new Array(37).fill('');
    var po = 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5);
    var before = pick(NAMA), after = pick(NAMA);
    var bucket = rnd();
    var k, l, m, sto = '';
    if (bucket < 0.55) { k = 'Done'; l = 'Done'; m = 'Done'; }
    else if (bucket < 0.88) { k = rnd() < 0.7 ? 'Done' : 'On Progress'; l = rnd() < 0.5 ? 'Done' : 'On Progress'; m = rnd() < 0.3 ? 'Done' : 'Belum'; }
    else if (bucket < 0.92) { k = 'Belum'; l = 'Belum'; m = 'Belum'; }
    else if (bucket < 0.97) { k = 'Done'; l = 'Done'; m = 'Hold'; }
    else { k = 'Belum'; l = 'Belum'; m = 'Belum'; sto = 'Need Mitra Pengganti'; }
    var tglSpk = dago(ri(3, 380));
    var hpPo = [128, 150, 187, 256, 384, 512][ri(0, 5)], hpAct = rnd() < 0.8 ? hpPo : ri(80, hpPo);
    row[0] = po; row[1] = (i + 13) + '/BAP-PO/' + stn.slice(0, 3) + '/2025'; row[2] = stn; row[4] = before; row[5] = after; row[6] = r; row[7] = pick(PIC);
    row[9] = sto; row[10] = k; row[11] = l; row[12] = m;
    row[13] = rnd() < 0.3 ? pick(['Waiting Recon material', 'Done dengan problem', 'Material belum di-handover', 'Koordinasi dengan coresite']) : '';
    row[15] = k === 'Done' ? 'BA CANCEL' : ''; row[16] = 'SPK/' + (600 + i) + '/PRJ/STARLITE/XII/2025'; row[17] = dstr(tglSpk);
    row[18] = k === 'Done' ? 'BAP PO' : ''; row[19] = l === 'Done' ? 'BASTM' : '';
    row[25] = hpPo; row[26] = hpAct; row[27] = rnd() < 0.8 ? hpAct : ri(0, hpAct); row[31] = ri(8, 60) * 1000000; row[32] = ri(10, 160) * 1000000; row[33] = ri(0, 20) * 1000000; row[34] = ri(0, 30) * 1000000; row[35] = rnd() < 0.2 ? ri(1, 5) * 1000000 : '';
    row[36] = rnd() < 0.5 ? 'Aktif' : '';
    tk.push(row);
    var lr = tk.length;
    tkLinks[lr] = ['', '', '', '', ''];
    if (k === 'Done') tkLinks[lr][0] = 'https://drive.google.com/file/d/DEMO' + lr + '/view';
    tkLinks[lr][1] = 'https://drive.google.com/file/d/DEMOSPK' + lr + '/view';
    if (k === 'Done') tkLinks[lr][3] = 'https://drive.google.com/file/d/DEMOBAP' + lr + '/view';
    if (l === 'Done') tkLinks[lr][4] = 'https://drive.google.com/file/d/DEMOBST' + lr + '/view';
  }
  /* ---------- sheet: SP ---------- */
  var sp = [['SP1', 'SP2', 'SP3', 'PO', 'Mitra', 'Site', 'Region', 'PIC', 'HR', 'Sales', 'Dasar SP', 'Release', 'Overdue', 'Remark', 'Email']];
  for (var j = 0; j < 55; j++) {
    var rg = REG[j % 4], lv = rnd() < 0.55 ? 1 : (rnd() < 0.6 ? 2 : 3), rel = dago(ri(5, 200));
    var no = function (n) { return 'SP' + n + '/' + pad(ri(1, 99)) + '/VM/IJE/2026'; };
    var closed = rnd() < 0.25;
    sp.push([no(1), lv >= 2 ? no(2) : '', lv >= 3 ? no(3) : '', 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5), pick(NAMA), pick(STN[rg]), rg, pick(PIC), '', '', pick(['Progres di bawah target', 'Kualitas pekerjaan tidak sesuai standar', 'Keterlambatan penyelesaian', 'Dokumen tidak lengkap']), dstr(rel), closed ? 'Close' : String(ri(1, 60)), closed ? 'Close - perbaikan diterima' : '', 'kontak@contoh-mitra.example']);
  }
  /* ---------- sheet: TRACKER SPK VM (header baris 2) ---------- */
  var spk = [['TRACKER SPK VM'], (function () { var h = []; for (var i = 0; i < 19; i++) h.push('Kolom ' + i); return h; })()];
  var spkLinks = {};
  for (var q = 0; q < 160; q++) {
    var rg2 = REG[q % 4], row2 = new Array(19).fill('');
    row2[1] = 'SPK/' + (100 + q) + '/PRJ/STARLITE/' + pick(['VIII', 'IX', 'X', 'XI', 'XII']) + '/2026'; row2[3] = pick(['FTTH Reguler', 'FTTH Inner City', 'Tier 1']); row2[4] = pick(['SPK Take Over', 'SPK Pengganti', 'SPK Managed Services']);
    row2[5] = pick(NAMA); row2[6] = rg2; row2[7] = pick(STN[rg2]); row2[9] = pick(NAMA); row2[10] = 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5); row2[15] = dstr(dago(ri(1, 300))); row2[17] = rnd() < 0.85 ? 'SPK' : ''; row2[18] = '';
    spk.push(row2); if (row2[17]) spkLinks[spk.length] = new Array(5).fill(''), spkLinks[spk.length][0] = 'https://drive.google.com/file/d/DEMOK' + q + '/view';
  }
  /* ---------- sheet: PO CANCELED ---------- */
  var pc = [['PO CANCELED'], (function () { var h = []; for (var i = 0; i < 17; i++) h.push('Kolom ' + i); return h; })()];
  var pcLinks = {};
  for (var c = 0; c < 45; c++) {
    var rg3 = REG[c % 4], row3 = new Array(17).fill('');
    var hp = [128, 150, 256, 384][ri(0, 3)];
    row3[4] = pick(NAMA); row3[5] = rg3; row3[6] = pick(STN[rg3]); row3[7] = 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5); row3[9] = hp; row3[11] = ri(0, hp); row3[12] = ri(0, 60); row3[13] = pick(['Wanprestasi mitra', 'Lokasi tidak layak', 'Pengajuan mitra', 'Perubahan desain']);
    row3[14] = 'BA-CNL/' + (c + 1) + '/VM/2026'; row3[15] = rnd() < 0.8 ? 'BA CANCEL' : ''; row3[16] = dstr(dago(ri(2, 250)));
    pc.push(row3);
  }
  /* tata letak sheet asli dipetakan aplikasi ke indeks internal; di sini dibalik */
  var A2S = { 0: 0, 1: 1, 2: 2, 4: 3, 5: 4, 6: 5, 7: 6, 10: 7, 11: 8, 12: 9, 13: 10, 14: 11, 15: 12, 16: 13, 18: 14, 19: 15, 25: 16, 26: 17, 27: 18, 31: 19, 32: 20, 33: 21, 34: 22, 35: 23, 37: 25, 38: 26, 39: 31, 40: 24, 41: 27, 42: 28, 43: 29, 44: 30, 45: 34, 46: 33, 47: 32 };
  for (var ti = 1; ti < tk.length; ti++) { var src = tk[ti], dst = new Array(37).fill(''); Object.keys(A2S).forEach(function (a) { if (a < src.length) dst[A2S[a]] = src[a]; }); tk[ti] = dst; }
  if (/probe/.test(location.search)) { tk[1] = tk[1].map(function (_, i) { return 'c' + i; }); }
  var SHEETS = { 'Data Mitra Takeover': tk, 'Info Perseroan': perseroan, 'SP': sp, 'TRACKER SPK VM': spk, 'PO CANCELED': pc };
  var LINKS = { 'Data Mitra Takeover': tkLinks, 'TRACKER SPK VM': spkLinks, 'PO CANCELED': pcLinks };
  function colIdx(c) { var n = 0; for (var i = 0; i < c.length; i++) n = n * 26 + c.charCodeAt(i) - 64; return n - 1; }
  function J(o, status) { return Promise.resolve(new Response(JSON.stringify(o), { status: status || 200, headers: { 'Content-Type': 'application/json' } })); }

  function sheetsApi(url) {
    var u = new URL(url), q = u.searchParams;
    var fields = q.get('fields') || '';
    if (/sheets\.properties/.test(fields)) {
      return J({ sheets: Object.keys(SHEETS).map(function (t) { return { properties: { title: t, gridProperties: { rowCount: SHEETS[t].length + 50, columnCount: 40 } } }; }) });
    }
    if (/values:batchGet/.test(u.pathname)) {
      var out = [];
      q.getAll('ranges').forEach(function (rg) {
        var m = rg.match(/^'?(.*?)'?!([A-Z]+)(\d+):([A-Z]+)(\d*)$/); if (!m) { out.push({ values: [] }); return; }
        var t = m[1].replace(/''/g, "'"), data = SHEETS[t] || [], c1 = colIdx(m[2]), c2 = colIdx(m[4]), r1 = +m[3], r2 = m[5] ? +m[5] : 1e9;
        var vals = []; for (var r = r1; r <= Math.min(r2, data.length); r++) { var row = data[r - 1]; vals.push(row.slice(c1, c2 + 1).map(function (v) { return v === null || v === undefined ? '' : v; })); }
        out.push({ range: rg, majorDimension: 'ROWS', values: vals });
      });
      return J({ valueRanges: out });
    }
    if (q.get('includeGridData')) {
      var rg = q.get('ranges') || '', m2 = rg.match(/^'?(.*?)'?!([A-Z]+)(\d+):([A-Z]+)(\d*)$/), t2 = m2 ? m2[1].replace(/''/g, "'") : '', lk = LINKS[t2] || {}, r1b = m2 ? +m2[3] : 2, r2b = m2 ? Math.min(m2[5] ? +m2[5] : 1e9, (SHEETS[t2] || []).length) : 0, rows = [];
      for (var r = r1b; r <= r2b; r++) rows.push({ values: (lk[r] || ['', '', '', '', '']).map(function (h) { return h ? { hyperlink: h } : {}; }) });
      return J({ sheets: [{ data: [{ startRow: r1b - 1, rowData: rows }] }] });
    }
    return J({ values: [] });
  }

  /* ---------- Apps Script (aksi) ---------- */
  var ME = { id: 'u1', role: 'owner', name: 'Hasanudin', username: 'demo.owner', perms: {}, token: 'demo-token', tokenExp: Date.now() + 864e5 * 30, mustChange: false };
  var JAB = ['Direktur', 'Head of Operations', 'Finance Manager', 'Legal Counsel', 'Vendor Management Lead', 'Procurement Manager'];
  var PEOPLE = DIR.slice(0, 8).map(function (n, i) { return { id: 'P' + (i + 1), name: n, jabatan: JAB[i % JAB.length], email: 'penandatangan' + (i + 1) + '@contoh.example', hasPin: i % 3 !== 0 }; });
  var DOCN = ['SPK Managed Services', 'PKS Managed Services', 'Berita Acara Pekerjaan', 'Addendum Kontrak', 'Surat Kuasa', 'BA Netoff', 'BAST Material', 'PKS Penunjukan', 'BA Refund'];
  var SIGNDOCS = []; for (var di = 0; di < 18; di++) {
    var st = di < 5 ? 'proses' : (di < 16 ? 'selesai' : 'dibatalkan'), nS = ri(2, 3), signers = [];
    for (var si = 0; si < nS; si++) { var pp = PEOPLE[(di + si) % PEOPLE.length]; var done = st === 'selesai' || (st === 'proses' && si < ri(0, nS - 1)); signers.push({ name: pp.name, jabatan: pp.jabatan, email: pp.email, status: done ? 'selesai' : 'menunggu', hasPin: true, viewedAt: done ? dago(di + 1).toISOString() : '', signedAt: done ? dago(di).toISOString() : '' }); }
    SIGNDOCS.push({ id: 'DOC-' + pad(di + 1, 4), name: DOCN[di % DOCN.length] + ' - ' + pick(NAMA), status: st, createdBy: pick(['Hasanudin', 'Operator Contoh']), createdAt: dago(di * 3 + 1).toISOString(), doneAt: st === 'selesai' ? dago(di * 3).toISOString() : '', signers: signers, originalUrl: 'https://drive.google.com/file/d/DEMODOC' + di + '/view', finalUrl: st === 'selesai' ? 'https://drive.google.com/file/d/DEMOFINAL' + di + '/view' : '', integrations: [] });
  }
  var cursor = 1;
  var STORE = { logs: [], users: [ME, { id: 'u2', role: 'operator', name: 'Operator Contoh', username: 'operator.demo', active: true, createdAt: '2026-11-01T08:00:00Z', lastLogin: '2026-12-11T09:10:00Z' }, { id: 'u3', role: 'viewer', name: 'Viewer Contoh', username: 'viewer.demo', active: true, createdAt: '2026-11-05T08:00:00Z', lastLogin: '2026-12-10T10:00:00Z' }] };
  STORE.users[0].active = true; STORE.users[0].createdAt = '2026-02-02T08:00:00Z'; STORE.users[0].lastLogin = new Date().toISOString();

  /* ---------- Perjanjian / FU / Voucher / Refund / Reimbursement ---------- */
  var PJST = ['Draft Dibuat', 'Review Draft', 'Done Email To Mitra', 'Feedback Mitra', 'Done Email To Admin', 'NO PKS Rilis', 'Done Sign IJE', 'Email To Mitra & Sign', 'Done'];
  var PJ = [];
  perseroan.slice(1, 61).forEach(function (pr, i) {
    var v = new Array(33).fill(''); v[0] = pr[1]; v[1] = pr[4]; v[2] = pr[5]; v[3] = pr[6]; v[4] = pr[3]; v[5] = pr[4]; v[17] = pick(PIC); v[18] = 'Direktur'; v[25] = pick(STN['JABAR']); v[26] = 'Bandung'; v[28] = pick(['Lengkap', 'Lengkap', 'Belum lengkap']);
    var base = ri(0, 8);
    [['SPK_MS', 11, 15, 20, 23, 'SPK'], ['PKS_MS', 10, 16, 21, 24, 'PKS'], ['PKS_PJ', 12, 17, 22, 25, 'PKS']].forEach(function (j, k) {
      var stIdx = Math.max(0, Math.min(8, base + ri(-2, 1) - (k === 2 ? 1 : 0))); if (rnd() < 0.12) return;
      v[j[1] - 1] = PJST[stIdx]; v[j[2] - 1] = 'https://docs.google.com/document/d/DEMO' + i + k + '/edit'; v[j[3] - 1] = dstr(dago(ri(2, 200))); v[j[4] - 1] = ri(1, 300) + '/' + j[5] + '-' + ['MS', 'PJ'][k === 2 ? 1 : 0] + '/IJE/XI/2026';
    });
    PJ.push({ id: 'PJ' + (i + 2), row: i + 2, v: v, emails: [pr[6]] });
  });
  var FILES = [{ id: 'F1', name: 'Lampiran contoh 1.pdf', size: 184320 }, { id: 'F2', name: 'Lampiran contoh 2.pdf', size: 256000 }];
  function mkList(n, doneRate) {
    var out = []; perseroan.slice(1, n + 1).forEach(function (pr, i) {
      var done = rnd() < doneRate; out.push({ row: i + 2, no: i + 1, mitra: pr[1], nama: pr[1], pic: pick(PIC), reg: REG[i % 4], emails: rnd() < 0.9 ? [pr[6]] : [], files: rnd() < 0.8 ? ['F' + ri(1, 2)] : [], status: done ? pick(['Done', 'Done Rev']) : pick(['', 'Belum', 'Proses']), remark: '' });
    }); return out;
  }
  var RMB = []; var RLBL = { diajukan: 'Diajukan', dikembalikan: 'Dikembalikan', siap_bayar: 'Siap bayar', dibayar: 'Dibayar', ditolak: 'Ditolak', batal: 'Batal' };
  ['dibayar', 'dibayar', 'siap_bayar', 'diajukan', 'diajukan', 'dikembalikan', 'ditolak', 'dibayar', 'siap_bayar', 'diajukan', 'dibayar', 'batal'].forEach(function (st, i) {
    RMB.push({ id: 'RMB-' + pad(i + 1, 4), nama: pick(PIC) + ' ' + pick(['Pratama', 'Wijaya', 'Putri', 'Santoso']), divisi: 'Vendor Management', cats: pick(['Transport', 'Akomodasi', 'Material lapangan', 'Konsumsi']), keperluan: 'Kunjungan lapangan ' + pick(STN['JATENG']), at: dago(i * 4 + 1).toISOString(), status: st, label: RLBL[st], total: ri(2, 40) * 50000, po: '', links: [], hist: [], data: {}, dup: false, late: false, usdOpen: false });
  });
  function dmy(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  var HB = [['PO HC', 'Stasiun', 'Mitra', 'Tgl Rilis', '', 'HC', '', 'Nominal', '', 'Tgl Bayar', '', 'HP PO', '', 'Remark', 'Attachment BA']];
  for (var hi = 0; hi < 24; hi++) { var rg4 = REG[hi % 4], hc = ri(20, 200); var r4 = new Array(15).fill(''); r4[0] = 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5); r4[1] = pick(STN[rg4]); r4[2] = pick(NAMA); r4[3] = dmy(dago(ri(20, 300))); r4[5] = hc; r4[7] = hc * 450000; r4[9] = rnd() < 0.6 ? dmy(dago(ri(1, 20))) : ''; r4[11] = [128, 256, 384][ri(0, 2)]; r4[13] = ''; r4[14] = rnd() < 0.7 ? 'BA CLOSE' : ''; HB.push(r4); }
  var RF = [['PO', 'Surat', 'Mitra', 'Stasiun', 'Region', 'PIC', 'PRF', 'Invoice', '', '', '', 'Nett', 'PO Item', '', 'Status', 'Remark', 'Bukti Refund', 'Bukti Buy dari IJE', 'Notif']];
  for (var fi = 0; fi < 30; fi++) { var rg5 = REG[fi % 4], r5 = new Array(19).fill(''); r5[0] = 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5); r5[1] = 'BA-RFD/' + (fi + 1) + '/VM/2026'; r5[2] = pick(NAMA); r5[3] = pick(STN[rg5]); r5[4] = rg5; r5[5] = pick(PIC); r5[6] = 'PRF-' + ri(100, 999); r5[7] = 'INV-' + ri(1000, 9999); r5[11] = ri(2, 90) * 1000000; r5[12] = ri(1, 12) + ' item'; r5[14] = pick(['Done Refund', 'Done Netoff', 'Proses', 'Menunggu']); r5[15] = ''; r5[16] = rnd() < 0.6 ? 'Bukti' : ''; r5[17] = rnd() < 0.3 ? 'Bukti' : ''; RF.push(r5); }
  SHEETS.hcbank = HB; SHEETS.refund = RF;
  var AKSI = [['Login', ''], ['Generate BAP PO', 'BAP PO'], ['Generate BASTM', 'BASTM'], ['Kirim email ke mitra', 'Email massal'], ['Ubah data mitra', 'Info Perseroan'], ['Buat dokumen signing', 'Signing Document'], ['Verifikasi migrasi IKR', 'Migrasi IKR'], ['Unggah SPK', 'SPK & PO'], ['Sync data', 'Dashboard'], ['Setujui registrasi mitra', 'Registrasi'], ['Generate SP', 'Monitoring SP'], ['Proses refund', 'Refund & Netoff']];
  for (var li = 0; li < 90; li++) { var ac = pick(AKSI), us = pick(STORE.users); STORE.logs.push({ time: new Date(dago(Math.floor(li / 6)).getTime() - ri(0, 40000000)).toISOString(), username: us.username, name: us.name, role: us.role, aksi: ac[0], ref: ac[1] ? ac[1] + ' ' + pick(NAMA) : '', file: '' }); }
  STORE.logs.sort(function (a, b) { return b.time < a.time ? -1 : 1; });
  var unknown = {};
  var H = {
    login: function () { return Object.assign({ ok: true }, ME); },
    me: function () { return Object.assign({ ok: true }, ME, { devices: [], sb: null }); },
    logout: function () { return { ok: true }; },
    ping: function () { return { ok: true }; },
    'changes.since': function () { return { ok: true, cursor: cursor, changes: [], reset: false }; },
    'users.list': function () { return { ok: true, users: STORE.users, rolePerms: { operator: {}, viewer: {} } }; },
    'logs.list': function () { return { ok: true, logs: STORE.logs, total: STORE.logs.length }; },
    'surat.list': function () { return { ok: true, rows: [], items: [], types: [] }; },
    'sheet.read': function (r) {
      var t = { hcbank: 'hcbank', refund: 'refund', takeover: 'Data Mitra Takeover', perseroan: 'Info Perseroan', sp: 'SP', spk: 'TRACKER SPK VM', pocancel: 'PO CANCELED' }[r.sheet];
      var rows = SHEETS[t] || [], lk = LINKS[t] || {}, links = rows.map(function (_, i) { return lk[i + 1] || []; });
      return { ok: true, rows: rows, links: links, stale: false };
    },
    'ps.list': function () { var d = SHEETS['Info Perseroan']; return { ok: true, rows: d.slice(1).map(function (v, i) { return { row: i + 2, v: v }; }), total: d.length - 1 }; },
    'sp.list': function () { var d = SHEETS['SP']; return { ok: true, rows: d.slice(1).map(function (v, i) { return { row: i + 2, v: v }; }), total: d.length - 1, letters: [] }; },
    'sign.list': function () { return { ok: true, docs: SIGNDOCS, people: PEOPLE }; },
    'sess.settings': function () { return { ok: true }; }
  };
  H['pj.list'] = function () { return { ok: true, items: PJ, headers: [], cfg: { tpl: {} }, quota: null, at: Date.now() }; };
  var FUL = mkList(60, 0.4), VCL = mkList(50, 0.5);
  H['fu.list'] = function () { return { ok: true, items: FUL, files: FILES, folder: 'https://drive.google.com/drive/folders/DEMO', cfg: {}, quota: null, isiDefault: '', subjDefault: '', isiRevDefault: '', subjRevDefault: '', linkRevDefault: '' }; };
  H['vc.list'] = function () { return { ok: true, items: VCL, files: FILES, folder: 'https://drive.google.com/drive/folders/DEMO', cfg: {}, quota: null, isiDefault: '', subjDefault: '' }; };
  H['rmb.list'] = function () { return { ok: true, items: RMB, formUrl: '', limit: 0, owner: true }; };
  H['rmb.badge'] = function () { return { ok: true, n: RMB.filter(function (x) { return x.status === 'diajukan'; }).length }; };
  var MIG = []; for (var mi = 0; mi < 28; mi++) {
    var mrg = REG[mi % 4], ts = dago(ri(0, 60)), vv = pick(['Not Yet', 'Done Submission', 'Done', 'Done', 'Revisi', 'No Need']), po0 = tk[1 + (mi % 120)];
    MIG.push({ row: mi + 2, ts: pad(ts.getDate()) + '/' + pad(ts.getMonth() + 1) + '/' + ts.getFullYear() + ' ' + pad(ri(8, 17)) + ':' + pad(ri(0, 59)), mitra: pick(NAMA), before: pick(NAMA), after: pick(NAMA), po: 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5), stasiun: pick(STN[mrg]), hp: [128, 256, 384][ri(0, 2)], lama: 'ikr-lama-' + ri(100, 999), baru: 'ikr-baru-' + ri(100, 999), ikrBaru: 'ikr-baru-' + ri(100, 999), ba: rnd() < 0.7 ? 'https://drive.google.com/file/d/DEMOMIG' + mi + '/view' : '', verif: vv, it: vv === 'Done' ? 'Done' : '', no: mi + 1, noSpk: 'SPK/' + (700 + mi) + '/PRJ/STARLITE/XII/2026', spk: '', sales: pick(PIC), kml: '', prev: '', txt: '' });
  }
  H['mig.list'] = function () { return { ok: true, rows: MIG, chk: {}, settings: {}, formKey: true, synced: true, v: 1 }; };
  H['mg.list'] = function () { return { ok: true, rows: MIG, chk: {}, settings: {}, formKey: true, synced: true, v: 1 }; };
  var DEMOPDF = 'JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA0ODcgPj4Kc3RyZWFtCkJUIC9GMSAyMCBUZiA2MCA3NjAgVGQgKFBFUkpBTkpJQU4gS0VSSkEgU0FNQSAtIENPTlRPSCkgVGogRVQKQlQgL0YxIDEyIFRmIDYwIDcyMCBUZCAoRG9rdW1lbiBmaWt0aWYgdW50dWsgZGVtbyBlLXNpZ25pbmcgU1RBUkxJVEUuKSBUaiBFVApCVCAvRjEgMTIgVGYgNjAgNzAwIFRkIChQYXJhIHBpaGFrOiBQVCBDb250b2ggTWl0cmEgTnVzYW50YXJhIGRhbiBQVCBDb250b2ggT3BlcmF0b3IuKSBUaiBFVApCVCAvRjEgMTIgVGYgNjAgNjgwIFRkIChQYXNhbCAxIC0gUnVhbmcgbGluZ2t1cCBwZWtlcmphYW4gKGlzaSBrYXJhbmdhbikuKSBUaiBFVApCVCAvRjEgMTIgVGYgNjAgNjYwIFRkIChQYXNhbCAyIC0gSmFuZ2thIHdha3R1IGRhbiBwZW1iYXlhcmFuIChpc2kga2FyYW5nYW4pLikgVGogRVQKQlQgL0YxIDExIFRmIDgwIDE1MCBUZCAoUGloYWsgUGVydGFtYSkgVGogRVQKQlQgL0YxIDExIFRmIDM4MCAxNTAgVGQgKFBpaGFrIEtlZHVhKSBUaiBFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhID4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyNDEgMDAwMDAgbiAKMDAwMDAwMDc3OCAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDYgL1Jvb3QgMSAwIFIgPj4Kc3RhcnR4cmVmCjg0OAolJUVPRgo=';
  H['sign.get'] = function (r) {
    var d = SIGNDOCS.filter(function (x) { return x.status === 'proses'; })[0] || SIGNDOCS[0];
    var signers = d.signers.map(function (x, i) { return { id: 'S' + (i + 1), name: x.name, jabatan: x.jabatan, status: x.status, signedAt: x.signedAt, hasPin: true }; });
    var doc = { id: d.id, name: d.name, createdBy: d.createdBy, createdAt: d.createdAt, note: 'Mohon ditandatangani. (Dokumen fiktif untuk demo)', signers: signers, fields: signers.map(function (x, i) { return { id: 'F' + (i + 1), signer: x.id, page: 1, x: 0.14 + i * 0.5, y: 0.72, w: 0.3, h: 0.07 }; }) };
    if (!r.signer) return { ok: true, pick: true, doc: doc };
    var me = signers.filter(function (x) { return x.id === r.signer; })[0] || signers[0];
    return { ok: true, doc: doc, me: me, pdf: DEMOPDF, fileId: 'demo-file', sigs: {}, isFinal: false };
  };
  H['sign.submit'] = function () { return { ok: true }; };
  H['bg.names'] = function () { return { ok: true, items: perseroan.slice(1, 40).map(function (x, i) { return { name: x[1], row: i + 2, pin: false }; }) }; };
  H['bg.wajib'] = function () { return { ok: true, items: [{ k: 'dirut', label: 'Direktur Utama', ic: '\uD83D\uDC54' }, { k: 'ops', label: 'Manager Operasional', ic: '\uD83D\uDEE0\uFE0F' }, { k: 'fin', label: 'Finance', ic: '\uD83D\uDCB0' }] }; };
  H['bg.v.set'] = H['bg.fp.set'] = function () { return { ok: true }; };
  H['bg.open'] = function () { return { ok: true, info: { nama: 'PT Contoh Mitra' }, mail: 'k***@contoh-mitra.example' }; };
  H['bg.submit'] = H['bg.setemail'] = function () { return { ok: true, mask: 'k***@contoh-mitra.example', no: 1 }; };
  H['mig.check'] = function () { return { ok: true }; };
  H['mig.submit'] = function (r) { return { ok: true, it: Object.assign({ row: 99, ts: '12/12/2026 14:00', verif: 'Not Yet' }, (r && r.data) || {}), row: 99 }; };
  H['reg.pub.submit'] = H['reg.pub.complete'] = function () { return { ok: true, id: 'REG-0099', r: 'demo', link: '', errors: {} }; };
  H['rmb.pub.cfg'] = function () { return { ok: true, cats: [], limit: 0 }; };
  H['rmb.pub.submit'] = function () { return { ok: true, id: 'RMB-0099' }; };
  H['em.list'] = function () { return { ok: true, items: perseroan.slice(1).map(function (x, i) { return { row: i + 2, nama: x[1], short: x[0], direksi: x[4], emails: x[6] ? [x[6]] : [], status: x[8], tags: x[7] ? [x[7]] : [] }; }), cfg: {}, tags: ['Tier 1', 'Inner City'], tokens: ['{nama}', '{direksi}'], subjDefault: '', isiDefault: '', quota: null }; };
  var DOCCAT = ['BAP PO', 'BASTM', 'SPK Take Over', 'BA Cancel', 'SP', 'PKS MS']; var DOCF = [];
  for (var dfi = 0; dfi < 160; dfi++) { var dc = DOCCAT[dfi % 6]; DOCF.push(['DEMOID' + dfi, dc + ' - ' + pick(NAMA) + ' - ' + pad(ri(1, 200), 3) + '.pdf', 'application/pdf', dago(ri(1, 300)).toISOString(), ri(80, 900) * 1024, dc, dc]); }
  H['docs.index'] = function () { return { ok: true, files: DOCF, at: Date.now() }; };
  /* tracker: CSV terbit fiktif (kolom A,B,H,I,J,L,R,AF,BS,DD,DF) */
  var TRKCSV = (function () {
    function col(n) { return n; } var rows = [], w = 110;
    function blank() { return new Array(w).fill(''); }
    rows.push(blank()); rows.push(blank()); var h = blank(); h[11] = 'No PO Pembangunan'; rows.push(h);
    for (var i = 0; i < 140; i++) { var r = blank(), rg = REG[i % 4]; r[0] = pick(NAMA); r[1] = pick(NAMA); r[7] = pick(['FTTH Reguler', 'FTTH Inner City', 'Tier 1']); r[8] = rg; r[9] = pick(STN[rg]); r[11] = 'PO.2025.' + pad(ri(1, 12)) + '.' + pad(ri(1, 9999), 5); r[17] = pick(['Done', 'Done', 'On Progress', 'Belum', 'Hold']); var dn = rnd() < 0.5 ? ri(1, 40) * 1000000 : 0, hpv = [128, 256, 384][ri(0, 2)], pc = pick(PIC), ad = pick(PIC); r[31] = r[32] = dn; r[51] = r[70] = hpv; r[62] = r[107] = pc; r[63] = r[109] = ad; rows.push(r); }
    return rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
  })();
  function actionApi(body) {
    var req = {}; try { req = JSON.parse(body || '{}'); } catch (e) { }
    var f = H[req.action], res;
    if (f) res = f(req); else { unknown[req.action] = (unknown[req.action] || 0) + 1; res = { ok: true, rows: [], items: [], list: [], users: [], logs: [], docs: [], data: [], count: 0, total: 0, badge: 0 }; }
    window.__unknownActions = unknown;
    return J(res);
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/sheets\.googleapis\.com/.test(url)) return sheetsApi(url);
    if (/demo\.invalid/.test(url)) return actionApi(init && init.body);
    if (/docs\.google\.com\/spreadsheets\/d\/e\//.test(url)) return /[?&]range=/.test(url) ? Promise.resolve(new Response('', { status: 400 })) : Promise.resolve(new Response(TRKCSV, { status: 200, headers: { 'Content-Type': 'text/csv' } }));
    if (/googleapis\.com\/drive|supabase|script\.google/.test(url)) return J({ files: [], ok: true });
    return realFetch ? realFetch(input, init) : Promise.reject(new Error('offline'));
  };
  document.addEventListener('DOMContentLoaded', function () {
    try { var u = document.getElementById('login-username'), pw = document.getElementById('login-password'); if (u) u.value = 'demo.owner'; if (pw) pw.value = 'demo1234';
      var hint = [].slice.call(document.querySelectorAll('p,div,span')).filter(function (e) { return e.children.length === 0 && /silakan hubungi Vendor Management/.test(e.textContent); })[0];
      if (hint) hint.textContent = 'Mode demo: klik Masuk. Semua data di aplikasi ini fiktif dan tidak terhubung ke server.'; } catch (e) { }
    var st = document.createElement('style'); st.textContent = '#st-new{display:none!important}'; document.head.appendChild(st);
    var undone = function (a) { return a.filter(function (x) { return !/^done/i.test(x.status); }).length; };
    var fillBadges = function () { try { [['sidebar-perjanjian-badge', PJ.length], ['sidebar-fumitra-badge', undone(FUL)], ['sidebar-voucher-badge', undone(VCL)]].forEach(function (b) { var el = document.getElementById(b[0]); if (el && (el.textContent.trim() === '0' || el.textContent.trim() === '')) el.textContent = b[1]; }); } catch (e) { } };
    setInterval(fillBadges, 1500);
    var tag = document.createElement('div'); var hs = document.createElement('style'); hs.textContent = '@media (min-width:768px) and (max-width:1240px){#desk-top #sync-status-text{display:none!important}#desk-top .tb-sync>:not(i){display:none!important}}'; document.head.appendChild(hs);
    var hp = window.innerWidth < 700; tag.textContent = hp ? 'Demo · data fiktif' : 'Demo · data fiktif · tanpa backend'; tag.style.cssText = 'position:fixed;right:10px;' + (hp ? 'top:8px' : 'bottom:8px') + ';z-index:99999;background:#111a3d;color:#cfd6ff;padding:4px 10px;border-radius:999px;font:11px system-ui;opacity:.9;pointer-events:none'; if (hp) tag.style.cssText = 'position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:99999;background:#111a3d;color:#fff;padding:0 10px;border-radius:0 0 7px 7px;font:600 9px/12px system-ui;white-space:nowrap;pointer-events:none'; tag.id = 'demo-tag'; document.body.appendChild(tag);
  });
  window.__SLDEMO = { SHEETS: SHEETS, H: H, STORE: STORE, ME: ME };
})();
