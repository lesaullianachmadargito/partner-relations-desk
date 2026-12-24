const D=window.DATA,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const HR=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"],BL=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const tg=s=>new Date(s.slice(0,10)+"T00:00"),tgl=(s,h)=>{const d=tg(s);return(h?HR[d.getDay()]+", ":"")+d.getDate()+" "+BL[d.getMonth()].slice(0,h?99:3)},rb=n=>n.toLocaleString("id-ID"),ps=x=>Math.round(x*100)+"%";
const jm=m=>String(Math.floor(m/60)%24).padStart(2,"0")+"."+String(Math.round(m)%60).padStart(2,"0");
const w2j=w=>jm(w<=180?540+w:600+w); // menit kerja dalam hari ke jam
const beda=(a,b)=>Math.round((tg(b)-tg(a))/864e5);
/* ---------- jam kerja di pembuka ---------- */
const kerja=h=>h%7>=1&&h%7<=5;           // h: 0 = Minggu
function tenggat(h,m){let s=120;for(;;){const L=kerja(h)?[[540,720],[780,1080]]:[];for(const[a,b]of L){const st=Math.max(m,a);if(st<b){if(st+s<=b)return[h,st+s];s-=b-st}}h++;m=0}}
$("#hariIn").innerHTML=[1,2,3,4,5,6,7].map(i=>`<option value="${i}">${HR[i%7]}</option>`).join("");
function buka(){
  const h=+$("#hariIn").value,m=+$("#jamIn").value*15,[eh,em]=tenggat(h,m);$("#jamOut").textContent=jm(m);
  const nh=Math.max(2,eh-h+1),W=innerWidth>760?1190:600,dw=W/nh,X=(d,x)=>(d-h)*dw+x/1440*dw,y=46,t=54;let g="";
  for(let d=h;d<h+nh;d++){g+=`<text x="${X(d,0)+2}" y="26" fill="#fff" font-size="19" font-weight="700">${HR[d%7]}</text><rect x="${X(d,0)}" y="${y}" width="${dw-4}" height="${t}" fill="#0F262F"/>`;
    if(kerja(d))for(const[a,b]of[[540,720],[780,1080]])g+=`<rect x="${X(d,a)}" y="${y}" width="${(b-a)/1440*dw}" height="${t}" fill="#FFD95A"/>`;
    if(kerja(d)&&nh<4)for(const a of[540,1080])if(W>700||nh<3)g+=`<text x="${X(d,a)}" y="${y+t+20}" fill="#C9D8DC" font-size="15" text-anchor="middle">${jm(a)}</text>`;
    for(const[a,b]of kerja(d)?[[540,720],[780,1080]]:[]){const s=Math.max(d*1440+a,h*1440+m),e=Math.min(d*1440+b,eh*1440+em);if(e>s)g+=`<rect x="${X(d,s-d*1440)}" y="${y+t/2-9}" width="${(e-s)/1440*dw}" height="18" fill="#157F5B"/>`}}
  const a=X(h,m),b=X(eh,em);
  g+=`<circle cx="${Math.max(9,a)}" cy="${y+t/2}" r="9" fill="#fff" stroke="#16343F" stroke-width="3"/><path d="M${b} ${y-8}V${y+t+8}" stroke="#fff" stroke-width="4"/>`;
  $("#sumbu").innerHTML=`<svg viewBox="0 0 ${W} 132" role="img" aria-label="Garis waktu dari pesan masuk sampai batas balas">${g}</svg>`;
  const dalam=kerja(h)&&((m>=540&&m<720)||(m>=780&&m<1080));
  $("#hasil").textContent=`Pesan ${HR[h%7]} pukul ${jm(m)} dibalas paling lambat ${eh===h?"hari itu juga":HR[eh%7]} pukul ${jm(em)}.`+(dalam?"":" Pesannya datang di luar jam kerja, jadi menjadi bacaan pertama.");
}
$("#hariIn").value=5;$("#jamIn").value=69;$("#hariIn").onchange=$("#jamIn").oninput=buka;addEventListener("resize",buka);$("#coba").onsubmit=e=>e.preventDefault();buka();
/* ---------- 09.00 antrean ---------- */
const AT=[["Tunggu lengkap","Urut kedatangan, dibalas setelah jawabannya lengkap","a"],["Balas dulu","Sebut siapa yang mengecek dan kapan kabar berikutnya","b"],["Balas dulu, rapat digeser","Rapat mulai 10.30, paling lama 50 menit, ada jeda 10 menit","c"]];
const RK=AT.map(a=>D.ringkas[a[2]]);let hr=6,at=0;
$("#antrean").innerHTML=`<h2>Balasan terlambat karena menunggu jawaban lengkap</h2>
<p>Dalam 7 minggu masuk ${rb(D.log.length)} pesan dari 36 partner. Dengan kebiasaan lama, hanya ${ps(RK[0].persen)} dibalas dalam dua jam kerja. Padahal menjawab pesan memakan ${Math.round(RK[0].sibuk)} dari 480 menit kerja sehari. Dari ${RK[0].telat} balasan yang terlambat, ${ps(RK[0].telat_div/RK[0].telat)} sedang menunggu divisi lain, dan partner tidak diberi tahu.</p>
<div class="aturan">${AT.map((a,i)=>`<div><b>${a[0]}</b><small>${a[1]}</small></div><div class="bar" role="img" aria-label="${ps(RK[i].persen)} dibalas dalam dua jam kerja"><i style="width:${RK[i].persen*100}%"><b>${ps(RK[i].persen)}</b></i></div>`).join("")}</div>
<p class="catat">Persentase pesan yang mendapat balasan pertama dalam 2 jam kerja. Pesan dan waktu tunggu divisi sama untuk ketiga aturan.</p>
<p>Balasan cepat mudah dicurangi dengan kalimat "kami cek dulu". Karena itu ada angka kedua: dari ${RK[2].janji} pesan yang dijanjikan kabar, ${RK[2].janji_ok} (${ps(RK[2].janji_ok/RK[2].janji)}) benar-benar dikabari sebelum waktu yang disebut. Biayanya ${Math.round(RK[2].sibuk-RK[0].sibuk)} menit kerja tambahan per hari.</p>
<div class="papan"><div class="sbr"><h3 id="hrj"></h3><div class="pilih" role="group" aria-label="Aturan kerja">${AT.map((a,i)=>`<button data-at="${i}">${a[0]}</button>`).join("")}</div></div>
<div class="harian" id="harian" role="group" aria-label="Pilih hari"></div><div class="geserx" id="jalur"></div>
<div class="kunci"><span><i style="background:var(--tepat)"></i>dibalas dalam 2 jam kerja</span><span><i style="background:var(--telat)"></i>lewat 2 jam kerja</span><span><i style="background:#C7D3D1"></i>petugas sedang rapat</span></div></div>`;
function antre(){
  const h=D.hari[hr],mx=Math.max(...D.hari.map(x=>x.n));$$("[data-at]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.at===at));
  $("#hrj").textContent=`${tgl(h.d,1)}: ${h.ok[at]} dari ${h.n} pesan tepat waktu`;
  $("#harian").innerHTML=D.hari.map((x,i)=>`<button data-hr="${i}" aria-pressed="${i===hr}" aria-label="${tgl(x.d,1)}, ${x.ok[at]} dari ${x.n} tepat waktu"><i style="height:${(x.n-x.ok[at])/mx*88}px"></i><i style="height:${x.ok[at]/mx*88}px"></i></button>`).join("");
  $$("[data-hr]").forEach(b=>b.onclick=()=>{hr=+b.dataset.hr;antre();$(`[data-hr="${hr}"]`).focus()});
  const P=D.log.filter(m=>Math.floor(m[6]/480)===hr),L=150,W=1000,X=w=>L+Math.min(w,600)/600*(W-L-8),rh=13,T=34,H=T+P.length*rh+8;
  const rp=(at===2?D.rapat.baru:D.rapat.lama)[(new Date(h.d+"T00:00").getDay()+6)%7],o=((new Date(h.d+"T00:00").getDay()+6)%7)*480;let g="";
  for(const[a,b]of rp)g+=`<rect x="${X(a-o)}" y="${T-6}" width="${X(b-o)-X(a-o)}" height="${H-T+6}" fill="#DCE5E3"/>`;
  for(const w of[0,60,120,180,240,300,360,420,480])g+=`<path d="M${X(w)} ${T-6}V${H}" stroke="${w===480?"#13262D":"#CBD6D4"}"/><text x="${X(w)}" y="18" font-size="13" text-anchor="middle" fill="#4A5F67">${w===180?"12|13":w2j(w)}</text>`;
  g+=`<text x="${X(545)}" y="18" font-size="13" text-anchor="middle" fill="#4A5F67">besok</text>`;
  const PD=["Stok dan PO","Laporan","Persetujuan","Tagihan","Retur dan rusak","Harga dan diskon","Akses, dokumen","Keluhan"];P.forEach((m,i)=>{const s=m[6]-hr*480,e=m[7+2*at]-hr*480,ok=e-s<=120,y=T+i*rh+6,c=ok?"#157F5B":"#CF3B27";
    g+=`<g><title>${m[2]}, ${D.jenis[m[3]]}${m[5]?", perlu "+m[5]:""}. Dibalas dalam ${e-s} menit kerja.</title><text x="0" y="${y+4}" font-size="11.5" fill="#13262D">${m[2]} ${PD[m[3]]}</text><path d="M${X(s)} ${y}H${Math.max(X(s)+3,X(e))}" stroke="${c}" stroke-width="6"/>${e>600?`<path d="M${W-9} ${y-5}l7 5l-7 5z" fill="${c}"/>`:""}${ok?"":`<circle cx="${X(e)}" cy="${y}" r="4.5" fill="#fff" stroke="${c}" stroke-width="2.5"/>`}</g>`});
  $("#jalur").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Setiap garis adalah satu pesan, dari masuk sampai balasan pertama">${g}</svg>`;
}
$$("[data-at]").forEach(b=>b.onclick=()=>{at=+b.dataset.at;antre()});antre();
/* ---------- partner ---------- */
const PT=D.part,KW=["aman","mendekat tenggat","lewat tenggat"],UR=[...PT].sort((a,b)=>b.skor-a.skor||a.kelas.localeCompare(b.kelas)||a.id.localeCompare(b.id));let pi=UR[0].id;const pt=()=>PT.find(p=>p.id===pi);
function sebab(p){const q=[],o={push:(t,v=1)=>q.push([t,v])},k=n=>p.kew.find(x=>x.n===n).t;
  if(p.po){const s=beda(D.akhir,p.po.due);if(s<0)o.push(`${p.po.no} belum dikirim, lewat ${-s} hari`,2);else if(p.habis)o.push(`stok cukup ${p.hari} hari, ${p.po.no} baru dikirim ${tgl(p.po.due)}`,2);else if(k("Stok"))o.push(`${p.po.no} harus dikirim ${tgl(p.po.due)}`)}else if(k("Stok"))o.push("stok menipis dan PO belum dibuat");
  if(k("Persetujuan"))o.push(`${p.jml} konten menunggu persetujuan ${p.setuju} hari`,k("Persetujuan"));
  if(k("Akses"))o.push(k("Akses")===2?"akses toko sudah berakhir":`akses toko berakhir ${tgl(p.akses)}`,k("Akses"));
  if(k("Anggaran iklan"))o.push(k("Anggaran iklan")===2?"anggaran iklan sudah habis":`anggaran iklan habis ${tgl(p.iklan)}`,k("Anggaran iklan"));
  if(k("Harga"))o.push("harga berubah tanpa pemberitahuan");if(p.jeda>=p.ritme)o.push(`${p.jeda} hari kerja tanpa kabar`);return q.sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function sapa(p){const s=sebab(p);if(!s.length)return`Halo Kak, semua urusan ${p.kat.toLowerCase()} berjalan sesuai rencana. Stok cukup untuk ${p.hari} hari. Apakah ada yang ingin dibahas sebelum pertemuan berikutnya?`;
  const k=n=>p.kew.find(x=>x.n===n).t,M=[],m={push:(t,v)=>M.push([t,v])};
  if(p.po&&k("Stok"))m.push(beda(D.akhir,p.po.due)<0?`${p.po.no} belum kami terima. Apakah bisa dikirim Senin? Bila belum semua siap, sebagian dulu juga membantu.`:p.habis?`stok tinggal untuk ${p.hari} hari, sedangkan ${p.po.no} baru dikirim ${tgl(p.po.due)}. Apakah ${rb(Math.ceil(p.jual*7/10)*10)} pcs bisa dikirim lebih awal?`:`${p.po.no} dijadwalkan ${tgl(p.po.due)}. Apakah jadwalnya masih sama?`,k("Stok"));
  else if(k("Stok"))m.push(`stok tinggal untuk ${p.hari} hari. Rancangan PO saya kirim siang ini supaya produksi bisa bersiap.`,1);
  if(k("Akses"))m.push(k("Akses")===2?"akses admin toko sudah berakhir, jadi pesanan belum bisa kami proses. Boleh diperpanjang pagi ini? Saya temani lewat telepon.":`akses admin toko berakhir ${tgl(p.akses)}. Boleh diperpanjang hari ini?`,k("Akses")+.5);
  if(k("Persetujuan"))m.push(`ada ${p.jml} konten yang menunggu persetujuan. Cukup balas setuju atau ubah.`,k("Persetujuan"));
  if(k("Anggaran iklan"))m.push(k("Anggaran iklan")===2?"anggaran iklan sudah habis. Tiga pilihan anggarannya saya lampirkan.":`anggaran iklan cukup sampai ${tgl(p.iklan)}. Tiga pilihan untuk berikutnya saya lampirkan.`,k("Anggaran iklan"));
  if(k("Harga"))m.push("kami melihat harga berubah. Apakah ini harga baru untuk semua toko?",1);
  if(!M.length)M.push(["sudah lama kita tidak berkabar. Boleh saya telepon 10 menit hari ini?",0]);const u=M.sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const c=x=>x[0].toUpperCase()+x.slice(1);return`Halo Kak, selamat pagi. ${c(u[0])}${u[1]?" Satu lagi, "+u[1]:""} Saya tunggu kabarnya, dan saya cek lagi pukul 14.00.`}
/* ---------- 10.30 pertemuan ---------- */
let jr="mingguan";const opsi=()=>PT.map(p=>`<option value="${p.id}"${p.id===pi?" selected":""}>${p.id} ${p.kat}</option>`).join("");
$("#pertemuan").innerHTML=`<h2>Pertemuan dimulai dari keputusan, bukan dari laporan</h2><p>Pilih partner. Bahan rapatnya tersusun dari catatan stok, pesanan, dan janji kedua pihak, lalu dikirim sehari sebelumnya supaya waktu rapat dipakai untuk memutuskan.</p>
<div class="sbr"><div class="sbr" style="justify-content:start"><label>Partner <select class="p" id="rp">${opsi()}</select></label><div class="pilih" role="group" aria-label="Jenis pertemuan"><button data-jr="mingguan">Mingguan, 30 menit</button><button data-jr="bulanan">Bulanan, 60 menit</button></div></div><button class="tombol" onclick="print()">Cetak bahan rapat</button></div><article class="lembar" id="lembar"></article>`;
function janji(p){const k=n=>p.kew.find(x=>x.n===n).t,A=[],B=[];
  if(k("Stok")){A.push(p.po?[`Mengirim ${p.po.no}, ${rb(p.po.qty)} pcs`,beda(D.akhir,p.po.due)<0?"Senin, 21 Desember":tgl(p.po.due,1)]:["Menyetujui rancangan PO","Selasa, 22 Desember"]);B.push([p.po?"Menyiapkan jadwal terima dan foto hitungan gudang":"Mengirim rancangan PO untuk 21 hari penjualan","Senin, 21 Desember"])}
  if(k("Persetujuan")){A.push([`Menjawab ${p.jml} konten`,"Selasa, 22 Desember"]);B.push(["Menayangkan konten sehari setelah disetujui","Rabu, 23 Desember"])}
  if(k("Akses")){A.push(["Memperpanjang akses admin toko","Senin, 21 Desember"]);B.push(["Menemani perpanjangan lewat telepon","Senin, 21 Desember"])}
  if(k("Anggaran iklan")){A.push(["Memilih satu dari tiga anggaran iklan","Selasa, 22 Desember"]);B.push(["Mengirim perbandingan tiga anggaran","Senin, 21 Desember"])}
  if(k("Harga")){A.push(["Memberi tahu perubahan harga 3 hari sebelumnya","Mulai minggu ini"]);B.push(["Menyamakan harga di semua toko","Senin, 21 Desember"])}
  if(!A.length){A.push(["Memberi kabar rencana produk baru","Pertemuan berikutnya"]);B.push(["Mengirim laporan stok akhir bulan","Senin, 4 Januari"])}return[A,B]}
function rapat(){
  const p=pt(),ms=D.log.filter(m=>m[2]===pi),i0=D.N-5,mg=ms.filter(m=>m[6]>=i0*480),ok=mg.filter(m=>m[11]-m[6]<=120).length,oz=p.omzet,v=oz.slice(0,6).filter(x=>x!=null),rt=v.length?v.reduce((a,b)=>a+b)/v.length:null,n=oz[6],gk=rt&&n!=null?n/rt-1:null,s=sebab(p),[A,B]=janji(p);
  $$("[data-jr]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.jr===jr));$("#rp").value=pi;
  const kt=(a,b,w)=>`<div class="${w?"awas":""}"><b>${a}</b>${b}</div>`,li=L=>L.map(x=>`<li>${x[0]}<small>${x[1]}</small></li>`).join("");let isi;
  if(jr==="mingguan")isi=`<div class="angka">${kt(p.hari+" hari","cukup stok, "+rb(p.stok)+" pcs",p.habis||p.hari<p.lead+3)}${kt(p.po?tgl(p.po.due):"Belum ada",p.po?p.po.no+", "+rb(p.po.qty)+" pcs":"PO berikutnya",p.po&&beda(D.akhir,p.po.due)<0)}${kt(String(p.tepat).replace(".",",")+"%","pesanan dikirim tepat waktu")}${kt(mg.length?`${ok} dari ${mg.length}`:"Tidak ada",mg.length?"pesan dibalas dalam 2 jam kerja":"pesan minggu ini",mg.length&&ok<mg.length)}</div>
    <div><h3>Urutan pembahasan</h3><ol class="agenda">${(s.length?s:["stok, pesanan, dan konten sesuai rencana"]).map(x=>`<li>${x[0].toUpperCase()+x.slice(1)}</li>`).join("")}<li>Janji minggu lalu: selesai atau belum</li><li>Baca ulang janji baru sebelum rapat ditutup</li></ol></div>`;
  else{const mx=Math.max(...oz.filter(x=>x),rt?rt*1.2:0)*1.08,W=640,h=190,bw=62,X=i=>20+i*88,Y=x=>h-30-x/mx*(h-58);
    const ch=n==null?"":`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Omzet Mei sampai November" style="width:100%;height:auto">${oz.map((x,i)=>x==null?"":`<rect x="${X(i)}" y="${Y(x)}" width="${bw}" height="${h-30-Y(x)}" fill="${i===6?"#157F5B":"#9DB3B2"}"/><text x="${X(i)+bw/2}" y="${Y(x)-6}" text-anchor="middle" font-size="14" font-weight="600">${rb(x)}</text><text x="${X(i)+bw/2}" y="${h-10}" text-anchor="middle" font-size="14" fill="#4A5F67">${D.bln[i]}</text>`).join("")}${rt?`<path d="M10 ${Y(rt*1.2)}H${W-10}" stroke="#CF3B27" stroke-width="2" stroke-dasharray="6 5"/>`:""}</svg><p class="catat">Omzet dalam juta rupiah. Garis putus-putus: 20% di atas rata-rata ${v.length} bulan sebelumnya (${rb(Math.round(rt*1.2))} juta).</p>`;
    const fs=p.umur>=4&&p.umur<=6?`Kerja sama sudah ${p.umur} bulan. Siapkan data produk yang layak pindah dari titip-jual ke beli putus.`:p.umur<=6?`Fase titip-jual, bulan ke-${Math.max(1,p.umur)}. Fokusnya mengenali pola penjualan tiap produk.`:"Fase beli putus. Fokusnya ketepatan kiriman PO dan kecukupan stok.";
    isi=`${n==null?"<p>Partner baru. Laporan bulanan pertama dimulai setelah satu bulan penuh berjualan.</p>":`<div>${ch}</div>`}<div class="angka">${gk==null?kt("Baru","belum ada pembanding"):kt((gk>=0?"naik ":"turun ")+ps(Math.abs(gk)),"dibanding rata-rata sebelumnya",gk<.2)}${kt(p.kirim+" dari 8","PO terakhir dikirim tepat waktu",p.kirim<7)}${kt(String(p.retur).replace(".",",")+"%","pesanan diretur",p.retur>3)}${kt(p.setuju?p.setuju+" hari":"Lancar","persetujuan konten",p.setuju>2)}</div>
    <div><h3>Urutan pembahasan</h3><ol class="agenda"><li>${gk==null?"Rencana bulan pertama: produk, stok awal, dan jadwal konten":gk>=.2?"Produk apa yang mendorong kenaikan, dan apakah stoknya cukup untuk diulang":"Mengapa kenaikan belum mencapai 20%, dilihat dari stok, harga, konten, akses, dan iklan"}</li><li>${fs}</li><li>${p.kirim<7?`${8-p.kirim} kiriman PO terlambat: apa hambatannya dan apa yang bisa kami ubah`:"Rencana PO untuk 21 hari penjualan berikutnya"}</li><li>Tanggal promo bulan depan dan batas persetujuan kontennya</li></ol></div>`}
  $("#lembar").innerHTML=`<header><div><h3>${p.id} ${p.kat}</h3><p>Pertemuan ${jr}, ${jr==="mingguan"?"minggu 21 Desember 2026":"laporan November 2026"}</p></div><p>${p.fase}, kelas ${p.kelas}<br>Kabar terakhir ${tgl(p.kontak)}</p></header>${isi}<div class="janji"><div><h3>Janji partner</h3><ul>${li(A)}</ul></div><div><h3>Janji kami</h3><ul>${li(B)}</ul></div></div><div class="tulis">Catatan rapat</div>`;
}
$("#rp").onchange=e=>{pi=e.target.value;semua()};$$("[data-jr]").forEach(b=>b.onclick=()=>{jr=b.dataset.jr;rapat()});
/* ---------- 13.00 tindak lanjut ---------- */
const HI=UR.slice(0,8),am=PT.filter(p=>p.skor===0).length;
$("#tindak").innerHTML=`<h2>Delapan partner ini dihubungi lebih dulu</h2><p>Omzet partner bergantung pada lima hal yang mereka pegang: stok, persetujuan konten, akses toko, anggaran iklan, dan harga. Saya mengurutkan partner dari yang paling dekat dengan masalah, bukan dari yang paling sering menghubungi.</p>
<div class="dua"><ol class="daftar" id="hi"></ol><div class="papan" id="kartu"></div></div>
<h3>Semua partner per 18 Desember 2026</h3><div class="kisi" id="kisi"></div>
<div class="kunci"><span>Urutan titik: stok, persetujuan, akses, anggaran iklan, harga</span><span class="titik"><i></i>aman</span><span class="titik"><i class="m"></i>mendekat tenggat</span><span class="titik"><i class="l"></i>lewat tenggat</span></div>
<p class="catat">Nilai = bobot (stok dan akses 3, lainnya 2) dikali 1 bila mendekat dan 2 bila lewat tenggat, ditambah 2 bila kabar terakhir melewati ritmenya. Kelas mengikuti omzet: A 5 hari kerja, B 10, C 15. ${am} partner bernilai nol.</p>`;
const ttk=p=>`<span class="titik">${p.kew.map(k=>`<i class="${["","m","l"][k.t]}"></i>`).join("")}</span>`;
function tindak(){const p=pt(),s=sebab(p);
  $("#hi").innerHTML=HI.map(q=>`<li><button data-p="${q.id}" aria-pressed="${q.id===pi}"><b>${q.id}</b><span>${q.kat}<small>${sebab(q).join("; ")}</small></span><b>${q.skor}</b></button></li>`).join("");
  $("#kisi").innerHTML=PT.map(q=>`<button data-p="${q.id}" aria-pressed="${q.id===pi}" aria-label="${q.id} ${q.kat}: ${q.kew.map(k=>k.n+" "+KW[k.t]).join(", ")}">${q.id}${ttk(q)}</button>`).join("");
  $("#kartu").innerHTML=`<div class="sbr"><h3>${p.id} ${p.kat}</h3><span class="catat">${p.fase}, ${p.umur?p.umur+" bulan":"baru mulai"}</span></div><table>${p.kew.map(k=>`<tr><td>${k.n}</td><td class="r"${k.t===2?' style="color:var(--telat);font-weight:700"':""}>${KW[k.t]}</td></tr>`).join("")}</table><div class="chat"><p class="kami"><small>Rancangan pesan pembuka</small>${sapa(p)}</p></div><a href="#pertemuan">Lihat bahan pertemuan ${p.id}</a>`;
  $$("[data-p]").forEach(b=>b.onclick=()=>{pi=b.dataset.p;const w=b.closest("#kisi")?"#kisi":"#hi";semua();$(`${w} [data-p="${pi}"]`)?.focus({preventScroll:true})})}
function semua(){rapat();tindak()}semua();
/* ---------- 16.00 onboarding ---------- */
let oi=D.onb.findIndex(o=>o.kr.includes(5)),om="sp";const LG=D.langkah,WR={Partner:"#16343F","Partner relations":"#157F5B"};
$("#onboarding").innerHTML=`<h2>Minta daftar produk dan harga lebih dulu</h2><p>Bila dokumen diminta satu per satu, partner baru mulai berjualan setelah ${String(D.onbmed[0]).replace(".",",")} hari kerja (median 12 partner). Bila semua diminta di hari yang sama, cukup ${D.onbmed[1]} hari. Pada ${D.kritis[5]} dari 12 partner, tanggal mulai ditentukan oleh daftar produk, karena PO pertama, produksi, dan kiriman stok menunggunya.</p>
<div class="papan"><div class="sbr"><label>Partner baru <select class="p" id="op">${D.onb.map((o,i)=>`<option value="${i}">${o.id} ${o.kat}</option>`).join("")}</select></label><div class="pilih" role="group" aria-label="Cara meminta dokumen"><button data-om="ss">Satu per satu</button><button data-om="sp">Sekaligus</button></div></div><h3 id="oj"></h3><div class="geserx" id="gantt"></div>
<div class="kunci"><span><i style="background:#16343F"></i>dikerjakan partner</span><span><i style="background:#8FA9A8"></i>dikerjakan tim kami</span><span><i style="background:#FFD95A"></i>langkah yang menentukan tanggal mulai</span></div></div>`;
function onb(){const o=D.onb[oi],s=o[om],mx=Math.max(...D.onb.map(x=>x.ts)),L=292,W=1000,X=d=>L+d/mx*(W-L-10),rh=27,T=26,H=T+LG.length*rh;
  $$("[data-om]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.om===om));$("#oj").textContent=`Mulai berjualan di hari kerja ke-${om==="sp"?o.tp:o.ts}`;let g="";
  for(let d=0;d<=mx;d+=5)g+=`<path d="M${X(d)} ${T-6}V${H}" stroke="#DCE5E3"/><text x="${X(d)}" y="14" font-size="13" text-anchor="middle" fill="#4A5F67">${d}</text>`;
  LG.forEach((l,i)=>{const y=T+i*rh,kr=om==="sp"&&o.kr.includes(i);g+=`${kr?`<rect x="0" y="${y}" width="${L-10}" height="${rh-3}" fill="#FFD95A"/>`:""}<text x="6" y="${y+17}" font-size="14"${kr?' font-weight="600"':""}>${l.n}</text><rect x="${X(s[i])}" y="${y+3}" width="${X(s[i]+o.du[i])-X(s[i])-2}" height="${rh-9}" fill="${l.pic==="Partner"?"#16343F":"#8FA9A8"}"><title>${l.n}: ${o.du[i]} hari kerja, ${l.pic}</title></rect>`});
  $("#gantt").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Jadwal 14 langkah onboarding">${g}</svg>`}
$("#op").value=oi;$("#op").onchange=e=>{oi=+e.target.value;onb()};$$("[data-om]").forEach(b=>b.onclick=()=>{om=b.dataset.om;onb()});onb();
/* ---------- 17.00 balasan ---------- */
let bi=0;$("#balasan").innerHTML=`<h2>Balasan pertama menyebut siapa, apa, dan kapan</h2><p>Dua belas situasi yang saya siapkan, masing-masing dengan balasan pertama dan balasan tuntas. Polanya sama: akui pesannya, sebut siapa yang mengecek, lalu beri jam kabar berikutnya.</p><div class="situasi"><ul class="daftar" id="bl"></ul><div class="papan" id="bk" aria-live="polite"></div></div>`;
function balas(){const b=D.balas[bi];$("#bl").innerHTML=D.balas.map((x,i)=>`<li><button data-b="${i}" aria-pressed="${i===bi}">${x.s}</button></li>`).join("");$$("[data-b]").forEach(x=>x.onclick=()=>{bi=+x.dataset.b;balas();$(`[data-b="${bi}"]`).focus({preventScroll:true})});
  $("#bk").innerHTML=`<h3>${b.s}</h3><div class="chat"><p class="mrk"><small>Partner</small>${b.p}</p><p class="kami"><small>Balasan pertama, dalam 2 jam kerja</small>${b.b}</p><p class="kami"><small>Balasan tuntas</small>${b.t}</p></div><table><tr><td>Ditanyakan ke</td><td>${b.d}</td></tr><tr><td>Batas</td><td>${b.n}</td></tr></table>`}balas();
/* ---------- 18.00 pengalaman nyata ---------- */
const NY=[["Ketua Program EcoMaggot Village","Hibah PLN Rp100 juta, Oktober 2025 sampai Mei 2026","Menjaga pemerintah kalurahan dan dua kelompok warga pada satu jadwal selama 7 bulan, dari survei sampai fasilitas diserahkan dan dijalankan warga."],["Narahubung kompetisi rencana bisnis SMA, BEM FTP UGM","2023 sampai 2024","Menjadi satu nomor yang dihubungi sekitar 60 peserta selama 3 bulan: pendaftaran, kelengkapan berkas, pertanyaan, dan hari final."],["Wawancara petani salak, Young Impact Generator","Juli sampai September 2026","Menguji 8 anggapan bersama petani. Empat gugur, dan yang paling dibutuhkan ternyata satu pembeli yang pasti."],["Penanggung jawab 43 kegiatan KKN-PPM UGM","Juni sampai Agustus 2025","Memeriksa berkas 160 penerima bantuan beras dalam satu sesi 4 jam dan mengonfirmasi data yang meragukan kepada ketua RT dan RW."],["Asisten praktikum, Universitas Gadjah Mada","Januari 2024 sampai Juli 2026","Tujuh penugasan. Membuka sesi dengan arahan, menjawab pertanyaan sekitar 95 praktikan per angkatan, dan menyerahkan rekap nilai kepada dosen."],["Kepala Bidang Bisnis dan Kewirausahaan, BEM FTP UGM","2024 sampai 2025","Memantau 7 staf yang masing-masing memegang satu program dan memimpin evaluasi setelah kegiatan."]];
$("#pengalaman").innerHTML=`<h2>Yang benar-benar sudah saya jalankan</h2><p>Bagian lain halaman ini adalah latihan dengan data fiktif. Enam pengalaman berikut nyata, dan dari sanalah cara kerjanya berasal.</p><div class="nyata">${NY.map(n=>`<article><div><h3>${n[0]}</h3><small>${n[1]}</small></div><p>${n[2]}</p></article>`).join("")}</div>`;
const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$("#rel a").forEach(a=>a.setAttribute("aria-current",a.hash==="#"+e.target.id))}),{rootMargin:"-20% 0px -70% 0px"});$$("main>section").forEach(s=>ob.observe(s));
