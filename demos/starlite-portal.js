/* STARLITE demo — sisi mitra & penanda tangan (tanpa akun, tanpa jaringan). Data fiktif. */
(function () {
  const D = window.SL, A = window.SLAPP;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const { esc, pill, toast, logAct, TODAY } = A;
  const P = $('#portal');
  const ST = { page: 'home', doc: null, step: 1, who: null, sig: null, done: null };
  const POSISI = [['Direktur / Direktur Utama', true], ['Penanggung jawab operasional', true], ['Koordinator lapangan', false], ['Admin / dokumen', true], ['Finance / penagihan', false], ['Pimpinan teknisi', false]];
  const DOKREG = ['Akta pendirian & perubahan terakhir', 'SK Kemenkumham', 'NIB / izin usaha', 'NPWP perusahaan', 'KTP direksi', 'Company profile / portofolio pekerjaan'];
  const row = (l, c, req) => `<div class="fld"><label>${l}${req ? ' <span class="req">*</span>' : ''}</label>${c}</div>`;
  const inp = (id, v = '', ph = '', t = 'text') => `<input id="${id}" type="${t}" value="${esc(v)}" placeholder="${esc(ph)}">`;
  const opt = (a, sel) => a.map((x) => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const mitraSel = (id, sel) => `<select id="${id}">${D.mitra.slice(0, 40).map((m) => `<option value="${m.id}" ${m.id === sel ? 'selected' : ''}>${esc(m.nama)}</option>`).join('')}</select>`;
  const val = (id) => ($('#' + id, P) || {}).value || '';

  function shell(title, sub, body) {
    P.innerHTML = `<div class="pw"><div class="pb"><div><b>STARLITE · Portal Mitra</b><div style="font-size:12px;color:var(--mut)">Halaman ini dibuka mitra lewat tautan khusus. Tidak perlu akun atau login.</div></div><div><button class="btn" data-go="home">Beranda</button> <button class="btn p" data-go="exit">Kembali ke aplikasi internal</button></div></div><div class="pc"><h2>${title}</h2><div style="color:var(--mut);margin-bottom:14px">${sub}</div>${body}</div><div style="text-align:center;font-size:12px;color:var(--mut)">Demo · data fiktif · formulir tidak dikirim ke mana pun</div></div>`;
    P.scrollTop = 0;
  }

  /* ---------- Beranda ---------- */
  function home() {
    P.innerHTML = `<div class="pw"><div class="pb"><div><b>STARLITE · Portal Mitra</b><div style="font-size:12px;color:var(--mut)">Tampilan yang dilihat mitra dan penanda tangan eksternal. Tidak perlu akun.</div></div><button class="btn p" data-go="exit">Kembali ke aplikasi internal</button></div>
    <div class="note">Setiap kartu di bawah mewakili satu tautan yang dikirim tim Vendor Management. Hasil isian muncul di aplikasi internal: tab <b>Registrasi mitra baru</b>, <b>Migrasi IKR</b>, <b>Info Perseroan</b>, dan <b>Signing Document</b>.</div>
    <div class="hm">
      <button data-go="sign"><b>✍️ Tanda Tangan Dokumen</b><span>Buka tautan dari email, periksa dokumen, masukkan ID & PIN, bubuhkan tanda tangan.</span></button>
      <button data-go="reg"><b>🆕 Registrasi Mitra Baru</b><span>Calon mitra mengisi data perusahaan, direksi, dan dokumen legal.</span></button>
      <button data-go="mig"><b>🔀 Form Migrasi Akun IKR & Create Stasiun</b><span>Mitra mengajukan migrasi akun atau pembuatan stasiun baru.</span></button>
      <button data-go="bag"><b>🧩 Form Bagan Organisasi</b><span>Mitra mengisi posisi wajib pada bagan organisasi.</span></button>
      <button data-go="lengkap"><b>📝 Lengkapi Data Perseroan</b><span>Undangan untuk melengkapi alamat, kontak, dan email resmi.</span></button>
      <button data-go="email"><b>📧 Ajuan Ubah Email</b><span>Mitra meminta perubahan email kontak, diverifikasi admin.</span></button>
      <button data-go="fmt"><b>📎 Pengajuan & Format</b><span>Tautan form dan unduhan format dokumen (.docx).</span></button>
    </div></div>`;
  }

  /* ---------- Penanda tangan ---------- */
  function signList() {
    const open = D.signing.filter((d) => d.status !== 'Selesai');
    const mails = open.flatMap((d) => d.signers.map((s, i) => ({ d, s, i }))).filter((x) => x.s.s !== 'Selesai');
    shell('Tanda Tangan Dokumen', 'Contoh email undangan yang diterima penanda tangan. Penanda tangan cukup membuka tautan.', mails.length ? mails.map((x) => `<div class="mail"><div style="font-size:12px;color:var(--mut)">Dari: Vendor Management IJE · Kepada: ${esc(x.s.n)}</div><b>Mohon tanda tangan: ${esc(x.d.nama)}</b><div style="margin:6px 0">Dokumen <b>${x.d.id}</b> menunggu tanda tangan Anda. Buka tautan di bawah, tanpa perlu membuat akun.</div><button class="btn p" data-open="${x.d.id}|${x.i}">Buka tautan tanda tangan</button></div>`).join('') : '<div class="note">Tidak ada dokumen yang menunggu. Buat dokumen baru di menu Signing Document pada aplikasi internal.</div>');
  }
  function docPaper(d) {
    return `<div class="paper"><h4>${esc(d.nama.replace(/\.pdf$/i, '').toUpperCase())}</h4><div style="text-align:center;margin-bottom:10px">Nomor dokumen: ${d.id}</div><p>Dokumen ini adalah contoh. Isi pasal, lampiran, dan harga ditampilkan pada dokumen asli. Halaman 1 dari 3.</p><table style="width:100%"><tr>${d.signers.map((s) => `<td style="text-align:center;border:0">${esc(s.n)}<br><br>${s.s === 'Selesai' ? '<span class="sig" style="border-style:solid;color:#14a870">✓ Telah ditandatangani</span>' : '<span class="sig">Kotak tanda tangan</span>'}<br><br>(…………………)</td>`).join('')}</tr></table></div>`;
  }
  function signFlow() {
    const d = D.signing.find((x) => x.id === ST.doc), i = ST.who;
    const steps = ['1 · Periksa dokumen', '2 · Verifikasi ID & PIN', '3 · Tanda tangan', '4 · Selesai'];
    const stp = `<div class="stp">${steps.map((t, k) => `<span class="${ST.step === k + 1 ? 'on' : ''}">${t}</span>`).join('')}</div>`;
    let body = '';
    if (ST.step === 1) body = `${stp}<div class="g"><div>${docPaper(d)}</div><div><dl class="kv"><dt>Dokumen</dt><dd>${esc(d.nama)}</dd><dt>ID</dt><dd>${d.id}</dd><dt>Pengirim</dt><dd>Vendor Management IJE</dd><dt>Anda sebagai</dt><dd>${esc(d.signers[i].n)}</dd></dl><h3 style="margin:12px 0 6px">Status penanda tangan</h3>${d.signers.map((s) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-top:1px solid var(--line)"><span>${esc(s.n)}</span>${pill(s.s === 'Selesai' ? 'Sudah TTD' : 'Menunggu', s.s === 'Selesai' ? 'ok' : 'wn')}</div>`).join('')}<div class="row" style="margin-top:14px"><button class="btn p" data-st="2">Lanjut tanda tangan</button><button class="btn" data-st="rev">Minta revisi</button></div></div></div>`;
    if (ST.step === 2) body = `${stp}<div class="note">Untuk keamanan, penanda tangan memasukkan ID dan PIN yang dikirim tim Vendor Management. Pada demo, ID dan PIN contoh sudah terisi.</div><div style="max-width:380px">${row('ID penanda tangan', inp('pid', D.signers[Math.min(i, D.signers.length - 1)].id), '', 'text')}${row('PIN', inp('ppin', '1234', '', 'password'))}<div class="row"><button class="btn" data-st="1">Kembali</button><button class="btn p" data-st="3">Verifikasi</button></div></div>`;
    if (ST.step === 3) body = `${stp}<div class="g"><div>${docPaper(d)}</div><div><h3>Tanda tangan Anda</h3><div class="tab2"><button class="btn on" data-sm="draw">Gambar</button><button class="btn" data-sm="type">Ketik nama</button><button class="btn" data-sm="up">Unggah gambar</button></div><div id="smode"></div><label style="display:block;margin:10px 0"><input type="checkbox" id="agree"> Saya menyatakan telah membaca dokumen dan menyetujui isinya.</label><div class="row"><button class="btn" data-st="2">Kembali</button><button class="btn p" data-st="4">Tanda tangani dokumen</button></div></div></div>`;
    if (ST.step === 4) body = `${stp}<div class="note" style="border-style:solid;border-color:var(--ok)"><b>Dokumen berhasil ditandatangani.</b><br>Waktu: ${TODAY} · ID bukti: ${ST.done}<br>Salinan PDF bertanda tangan dikirim ke email Anda setelah semua pihak selesai.</div>${docPaper(d)}<div class="row" style="margin-top:12px"><button class="btn" data-go="sign">Kembali ke daftar</button><button class="btn" data-fake>Unduh salinan (demo)</button></div>`;
    shell('Tanda Tangan Dokumen', esc(d.nama), body);
    if (ST.step === 3) sigMode('draw');
  }
  function sigMode(m) {
    $$('[data-sm]', P).forEach((b) => b.classList.toggle('p', b.dataset.sm === m));
    const c = $('#smode', P);
    if (m === 'draw') {
      c.innerHTML = `<canvas id="spad" width="440" height="150" style="border:2px dashed var(--pri);border-radius:10px;background:#fff;max-width:100%;touch-action:none"></canvas><div><button class="btn s" id="sclr">Hapus</button></div>`;
      const cv = $('#spad', P), x = cv.getContext('2d'); x.lineWidth = 2.2; x.lineCap = 'round'; x.strokeStyle = '#1b2236'; let dn = false; ST.sig = null;
      const pos = (e) => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * (cv.width / r.width), (t.clientY - r.top) * (cv.height / r.height)]; };
      const st = (e) => { dn = true; x.beginPath(); x.moveTo(...pos(e)); e.preventDefault(); }, mv = (e) => { if (dn) { x.lineTo(...pos(e)); x.stroke(); ST.sig = 'draw'; e.preventDefault(); } }, en = () => (dn = false);
      cv.addEventListener('mousedown', st); cv.addEventListener('mousemove', mv); window.addEventListener('mouseup', en); cv.addEventListener('touchstart', st); cv.addEventListener('touchmove', mv); cv.addEventListener('touchend', en);
      $('#sclr', P).onclick = () => { x.clearRect(0, 0, cv.width, cv.height); ST.sig = null; };
    } else if (m === 'type') {
      c.innerHTML = `${row('Ketik nama Anda', inp('tname', '', 'Nama lengkap'))}<div id="tprev" style="font:italic 34px 'Brush Script MT',cursive;padding:10px;border:2px dashed var(--pri);border-radius:10px;background:#fff;color:#1b2236;min-height:60px"></div>`;
      $('#tname', P).oninput = (e) => { $('#tprev', P).textContent = e.target.value; ST.sig = e.target.value ? 'type' : null; };
    } else c.innerHTML = `<div class="drop">Pilih gambar tanda tangan (PNG/JPG)<br><input type="file" accept="image/*" id="sup"></div>`, ($('#sup', P).onchange = (e) => (ST.sig = e.target.files[0] ? 'up' : null));
  }

  /* ---------- Registrasi mitra baru ---------- */
  function reg() {
    shell('Registrasi Mitra Baru', 'Isi data perusahaan dengan lengkap. Tim Vendor Management akan memeriksa dokumen sebelum Anda terdaftar sebagai mitra.', `<div class="g">
      ${row('Nama perusahaan', inp('r1', '', 'PT / CV …'), 1)}${row('Bentuk badan usaha', `<select id="r2">${opt(['PT', 'CV', 'Koperasi', 'Perorangan'])}</select>`, 1)}
      ${row('Jenis kerja sama', `<select id="r3">${opt(['Konstruksi FO', 'Managed Services', 'Penjualan & IKR'])}</select>`, 1)}${row('Wilayah kerja', `<select id="r4">${opt(D.REGIONS)}</select>`, 1)}
      ${row('Kota / kabupaten', inp('r5'), 1)}${row('Alamat lengkap', inp('r6'), 1)}
      ${row('Nama direksi', inp('r7'), 1)}${row('Jabatan', inp('r8', 'Direktur'))}
      ${row('No HP / WhatsApp', inp('r9', '', '08xx…'), 1)}${row('Email resmi perusahaan', inp('r10', '', 'nama@perusahaan.id', 'email'), 1)}
      ${row('Jumlah teknisi', inp('r11', '', '', 'number'))}${row('Pengalaman pekerjaan FTTH (tahun)', inp('r12', '', '', 'number'))}</div>
      <h3 style="margin:8px 0">Dokumen legal</h3><div class="g">${DOKREG.map((x, i) => row(x, `<input type="file" data-dok="${i}">`)).join('')}</div>
      ${row('Catatan', '<textarea id="r13" rows="3" placeholder="Contoh: pernah mengerjakan proyek apa, wilayah yang dikuasai"></textarea>')}
      <label><input type="checkbox" id="r14"> Saya menyatakan data di atas benar.</label><br><br><div id="rerr" style="color:#e0483e;margin-bottom:8px"></div><button class="btn p" data-submit="reg">Kirim registrasi</button>`);
  }
  function mig() {
    shell('Form Pengajuan Migrasi Akun IKR & Create Stasiun', 'Gunakan form ini untuk memindahkan akun IKR atau membuat stasiun baru.', `<div class="g">
      ${row('Mitra', mitraSel('m1'), 1)}${row('Jenis pengajuan', `<select id="m2">${opt(['Migrasi akun IKR', 'Create stasiun'])}</select>`, 1)}
      ${row('Kode stasiun', inp('m3', '', 'STN-…'), 1)}${row('No PO terkait', inp('m4', '', 'PO-26-…'))}
      ${row('Akun lama (username)', inp('m5'))}${row('Akun tujuan (username)', inp('m6'))}
      ${row('Nama PIC mitra', inp('m7'), 1)}${row('Email PIC', inp('m8', '', '', 'email'), 1)}</div>
      ${row('Alasan / keterangan', '<textarea id="m9" rows="3"></textarea>')}${row('Lampiran (BA, surat kuasa)', '<div class="drop"><input type="file" multiple></div>')}
      <div id="rerr" style="color:#e0483e;margin-bottom:8px"></div><button class="btn p" data-submit="mig">Kirim pengajuan</button>`);
  }
  function bag() {
    const m0 = D.mitra[1];
    shell('Form Bagan Organisasi', 'Isi posisi wajib (bertanda *) agar kontak operasional mitra tercatat. Posisi wajib diatur admin di Info Perseroan.', `${row('Mitra', mitraSel('b0', m0.id), 1)}<div class="tw"><table><thead><tr><th>Posisi</th><th>Nama</th><th>No HP</th><th>Email</th></tr></thead><tbody>${POSISI.map((p, i) => `<tr><td>${p[0]}${p[1] ? ' <span class="req">*</span>' : ''}</td><td>${inp('bn' + i)}</td><td>${inp('bh' + i)}</td><td>${inp('be' + i, '', '', 'email')}</td></tr>`).join('')}</tbody></table></div><div id="btree" class="note" style="margin-top:12px"><b>Pratinjau bagan</b><br>Belum ada posisi terisi.</div><div id="rerr" style="color:#e0483e;margin:8px 0"></div><button class="btn p" data-submit="bag">Simpan bagan</button>`);
    $$('input', P).forEach((n) => (n.oninput = bagTree));
  }
  function bagTree() {
    const filled = POSISI.map((p, i) => [p[0], val('bn' + i)]).filter((x) => x[1]);
    $('#btree', P).innerHTML = '<b>Pratinjau bagan</b><ul class="tree" style="margin-top:8px">' + (filled.length ? filled.map((x, k) => `<li style="margin-left:${Math.min(k, 3) * 16}px">👤 <b>${esc(x[1])}</b> — ${esc(x[0])}</li>`).join('') : '<li>Belum ada posisi terisi.</li>') + '</ul>';
  }
  function lengkap() {
    const m = D.mitra.find((x) => !x.lengkap) || D.mitra[0];
    shell('Lengkapi Data Perseroan', 'Undangan dari Vendor Management: mohon lengkapi data yang masih kosong.', `${row('Mitra', mitraSel('l0', m.id), 1)}<div class="g">${row('Alamat lengkap', inp('l1'), 1)}${row('No HP direksi', inp('l2'), 1)}${row('Email resmi', inp('l3', '', '', 'email'), 1)}${row('Nama direksi', inp('l4', m.direksi), 1)}</div><div id="rerr" style="color:#e0483e;margin-bottom:8px"></div><button class="btn p" data-submit="lengkap">Simpan data</button>`);
  }
  function emailChg() {
    shell('Ajuan Ubah Email', 'Perubahan email diverifikasi admin sebelum Info Perseroan diperbarui, supaya dokumen dan tautan tanda tangan tidak salah alamat.', `<div class="g">${row('Mitra', mitraSel('e0'), 1)}${row('Email baru', inp('e1', '', '', 'email'), 1)}${row('Nama pengaju', inp('e2'), 1)}${row('Alasan', inp('e3'))}</div>${row('Surat pernyataan', '<div class="drop"><input type="file"></div>')}<div id="rerr" style="color:#e0483e;margin-bottom:8px"></div><button class="btn p" data-submit="email">Kirim ajuan</button>`);
  }
  function fmt() {
    shell('Pengajuan & Format', 'Tautan form dan format dokumen yang dapat diunduh mitra.', `<div class="hm">${[['Form Registrasi Mitra Baru', 'reg'], ['Form Migrasi Akun IKR & Create Stasiun', 'mig'], ['Form Bagan Organisasi', 'bag'], ['Form Lengkapi Data Perseroan', 'lengkap']].map((x) => `<button data-go="${x[1]}"><b>${x[0]}</b><span>Buka formulir</span></button>`).join('')}${['Format Pengajuan SP & Take Over (.docx)', 'Format BA Serah Terima Material (.docx)', 'Format Surat Kuasa (.docx)', 'Format Pernyataan Email Resmi (.docx)'].map((x) => `<button data-fake><b>${x}</b><span>Unduh (demo)</span></button>`).join('')}</div>`);
  }

  function done(msg, extra) {
    shell('Terkirim', '', `<div class="note" style="border-style:solid;border-color:var(--ok)"><b>${msg}</b><br>${extra || ''}</div><button class="btn p" data-go="home">Kembali ke beranda</button>`);
  }
  function submit(k) {
    const err = (t) => { $('#rerr', P).textContent = t; };
    if (k === 'reg') {
      if (!val('r1') || !val('r5') || !val('r7') || !val('r9') || !val('r10')) return err('Lengkapi kolom bertanda * terlebih dahulu.');
      if (!$('#r14', P).checked) return err('Centang pernyataan kebenaran data.');
      const n = D.registrasi ? D.registrasi.length : 0; D.registrasi = D.registrasi || [];
      const id = 'REG-' + String(Math.max(3, ...D.registrasi.map((r) => +r.id.slice(4))) + 1).padStart(4, '0');
      D.registrasi.unshift({ id, nama: val('r2') + ' ' + val('r1').replace(/^(PT|CV)\s+/i, ''), jenis: val('r3'), kota: val('r5'), region: val('r4'), direksi: val('r7'), alamat: val('r6'), hp: val('r9'), email: val('r10'), tgl: TODAY, dok: $$('[data-dok]', P).filter((f) => f.files.length).length });
      logAct('data', 'Registrasi mitra baru ' + id + ' (dari portal mitra)'); done('Registrasi diterima.', `Nomor registrasi <b>${id}</b>. Tim Vendor Management akan memeriksa dokumen dan menghubungi Anda lewat email.`);
    }
    if (k === 'mig') {
      if (!val('m3') || !val('m7') || !val('m8')) return err('Kode stasiun, nama PIC, dan email PIC wajib diisi.');
      const m = D.mitra.find((x) => x.id === val('m1')); const id = 'MIG-' + String(D.migrasi.length + 1).padStart(4, '0');
      D.migrasi.unshift({ id, mitra: m.nama, stasiun: val('m3'), tipe: val('m2'), tgl: TODAY, status: 'Diajukan' });
      logAct('data', 'Pengajuan ' + val('m2') + ' ' + id + ' (dari portal mitra)'); done('Pengajuan diterima.', `Nomor <b>${id}</b>, status <b>Diajukan</b>. Tim IT memproses, lalu status migrasi akun pada PO ikut diperbarui.`);
    }
    if (k === 'bag') {
      const miss = POSISI.filter((p, i) => p[1] && !val('bn' + i)); if (miss.length) return err('Posisi wajib belum diisi: ' + miss.map((p) => p[0]).join(', '));
      const m = D.mitra.find((x) => x.id === val('b0')); m.bagan = true; m.baganData = POSISI.map((p, i) => [p[0], val('bn' + i)]).filter((x) => x[1]);
      logAct('data', 'Bagan organisasi diisi · ' + m.nama + ' (dari portal mitra)'); done('Bagan organisasi tersimpan.', `${esc(m.nama)} kini berstatus <b>Sudah isi bagan</b> di Info Perseroan.`);
    }
    if (k === 'lengkap') {
      if (!val('l1') || !val('l2') || !val('l3')) return err('Alamat, No HP, dan email wajib diisi.');
      const m = D.mitra.find((x) => x.id === val('l0')); Object.assign(m, { alamat: val('l1'), hp: val('l2'), email: val('l3'), direksi: val('l4') || m.direksi, lengkap: true });
      logAct('data', 'Data perseroan dilengkapi · ' + m.nama + ' (dari portal mitra)'); done('Data tersimpan.', `${esc(m.nama)} kini berstatus <b>Data Lengkap</b>.`);
    }
    if (k === 'email') {
      if (!val('e1') || !val('e2')) return err('Email baru dan nama pengaju wajib diisi.');
      logAct('data', 'Ajuan ubah email (dari portal mitra)'); done('Ajuan diterima.', 'Admin akan memverifikasi sebelum email diperbarui.');
    }
  }

  const PAGES = { home, sign: signList, reg, mig, bag, lengkap, email: emailChg, fmt };
  function go(p) { ST.page = p; (PAGES[p] || home)(); }
  P.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]'); if (g) { if (g.dataset.go === 'exit') return (P.hidden = true); return go(g.dataset.go); }
    const o = e.target.closest('[data-open]'); if (o) { const [id, i] = o.dataset.open.split('|'); ST.doc = id; ST.who = +i; ST.step = 1; ST.sig = null; return signFlow(); }
    const s = e.target.closest('[data-st]'); if (s) {
      const v = s.dataset.st;
      if (v === 'rev') return toast('Permintaan revisi dikirim ke pengirim (simulasi)');
      if (v === '3' && ST.step === 2 && (!val('pid') || !val('ppin'))) return toast('ID dan PIN wajib diisi');
      if (v === '4') { if (!ST.sig) return toast('Bubuhkan tanda tangan terlebih dahulu'); if (!$('#agree', P).checked) return toast('Centang pernyataan persetujuan'); const d = D.signing.find((x) => x.id === ST.doc); d.signers[ST.who].s = 'Selesai'; if (d.signers.every((q) => q.s === 'Selesai')) d.status = 'Selesai'; ST.done = 'SIG-' + Math.random().toString(36).slice(2, 8).toUpperCase(); logAct('doc', 'Tanda tangan ' + d.id + ' (penanda tangan eksternal)'); }
      ST.step = +v; return signFlow();
    }
    const sm = e.target.closest('[data-sm]'); if (sm) return sigMode(sm.dataset.sm);
    const sb = e.target.closest('[data-submit]'); if (sb) return submit(sb.dataset.submit);
    if (e.target.closest('[data-fake]')) toast('Demo: tidak ada file yang diunduh');
  });
  function open(p) { P.hidden = false; go(p || 'home'); }
  $('#hPortal').onclick = () => open('home');
  const lg = $('#portalLink'); if (lg) lg.onclick = (e) => { e.preventDefault(); open('home'); };
  window.SLPORTAL = { open };
})();
