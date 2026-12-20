// Mục Cốt lõi của trang Bài của bạn (cô Trang 20/12): một thanh 18 tuần, mỗi tuần gom năm môn vào một cột.
// Chọn một tuần thì năm bài của tuần ấy hiện ngay bên dưới. Nội dung và giờ mở giữ nguyên theo QĐ-103, QĐ-112.
// TramCotLoi.ve(phanTu, { deThi, nay, soTuan, xem, mau, moHet, lienKet }) · TramCotLoi.theGon(opt) trả thẻ ngắn cho nửa trái.
window.TramCotLoi = (function () {
  "use strict";
  var LICH = window.LICH_KHUNG || { tuan: [], khac: [] };
  var NGAY = 864e5, THU = ["Chủ nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];
  // Thứ tự môn theo QĐ-113; số câu theo QĐ-112.
  var MON = [
    { k: "toan", ten: "Toán", ngan: "Toán", logo: "toan", cau: 10, cuoiTuan: true },
    { k: "tieng-anh", ten: "Tiếng Anh", ngan: "Anh", logo: "anh", cau: 10 },
    { k: "tieng-viet", ten: "Tiếng Việt", ngan: "Việt", logo: "viet", cau: 10 },
    { k: "khoa-hoc", ten: "Khoa học", ngan: "Khoa", logo: "khoa", cau: 5, cuoiTuan: true },
    { k: "ls-dl", ten: "Lịch sử và Địa lý", ngan: "Sử Địa", logo: "su", cau: 5 }
  ];
  function h(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hai(n) { return (n < 10 ? "0" : "") + n; }
  function ms(s) { return new Date(s).getTime(); }
  function dm(t) { var d = new Date(t); return hai(d.getDate()) + "/" + hai(d.getMonth() + 1); }
  function gio(t) { var d = new Date(t); return d.getHours() + ":" + hai(d.getMinutes()); }
  function moLuc(t) { return gio(t) + " " + THU[new Date(t).getDay()] + " " + dm(t); }
  function khung(t) { return LICH.tuan.filter(function (w) { return w.tuan === t; })[0] || {}; }
  function thuHai(t) { return ms(khung(t).thuHai + "T00:00:00+07:00"); }
  function giaiDoan(t) { return String(khung(t).giaiDoan || "").replace(/^\d+\.\s*/, ""); }
  // Giờ mở dự kiến cho tuần máy chủ chưa trả về; khi bài đã có thì luôn dùng giờ thật của bài.
  function moDuKien(t, m) {
    if (t === 1) return ms("2026-12-20T19:45:00+07:00");
    if (m.cuoiTuan) return thuHai(t) + 6 * NGAY + 19.75 * 36e5;
    var k = (LICH.khac || []).filter(function (x) { return x.ten === "Cốt lõi" && x.tuan === t; })[0];
    return k ? ms(k.mo) : thuHai(t) + 4 * NGAY + 8 * 36e5;
  }
  function gom(o) {
    var ds = (o.deThi || []).filter(function (x) { return x.loai === "tu_kiem"; }), tuan = [];
    for (var t = 1; t <= 18; t++) {
      var cua = ds.filter(function (x) { return +x.tuan === t; }), bai = MON.map(function (m) {
        var x = cua.filter(function (y) { return new RegExp("-" + m.k + "$").test(y.ma); })[0];
        return { tuan: t, mon: m, x: x, mo: x ? x.mo : moDuKien(t, m) };
      });
      // Bài Cốt lõi kiểu cũ (một bài chung, chưa tách môn) vẫn có chỗ, không bị mất.
      var chung = cua.filter(function (y) { return !bai.some(function (b) { return b.x === y; }); })
        .map(function (y) { return { tuan: t, mon: { ten: y.tieuDe || "Cốt lõi chung", ngan: "Cốt lõi", logo: "" }, x: y, mo: y.mo }; });
      bai = chung.length && !bai.some(function (b) { return b.x; }) ? chung : bai.concat(chung);
      bai.forEach(function (b) { b.tt = b.x && b.x.daNop ? "xong" : b.mo > o.nay ? "khoa" : b.x ? "mo" : "chua"; });
      tuan.push({ tuan: t, bai: bai, xong: bai.filter(function (b) { return b.tt === "xong"; }).length, daMo: bai.some(function (b) { return b.x && b.mo <= o.nay; }) });
    }
    return tuan;
  }
  function tuanMacDinh(o, ds) {
    var m = /^#(?:de-)?cot-loi-tuan-(\d+)/.exec(location.hash);
    if (m && ds[m[1] - 1]) return +m[1];
    if (o.xem !== o.soTuan && o.xem <= 18) return o.xem;
    // Đầu tuần, khi bài tuần này chưa mở: hiện tuần vừa mở gần nhất, vì đó là bài bạn đang cần làm.
    var t = Math.min(o.soTuan, 18) || 1, k = t;
    while (k > 1 && !ds[k - 1].daMo) k--;
    return ds[k - 1].daMo ? k : t;
  }
  function anhLogo(m) { return m.logo ? '<img class="cl-logo" src="hinh/mon-' + m.logo + '.webp" alt="" width="44" height="44" loading="lazy">' : '<span class="cl-logo"></span>'; }
  function coDiem(x) { return x && x.lanDau != null && x.toiDa; }
  function so(n) { return String(n).replace(".", ","); }
  function trangThai(b) {
    if (b.tt === "khoa") return '<span class="cl-tt">Mở ' + h(moLuc(b.mo)) + "</span>";
    if (b.tt === "chua") return '<span class="cl-tt">Cô chưa đăng bài này</span>';
    if (b.tt === "mo") return '<span class="cl-tt mo">' + (b.x.dangLam ? "Bạn đang làm dở, bài đã lưu" : "Đang mở, bạn chưa làm") + "</span>";
    if (!coDiem(b.x)) return '<span class="cl-tt xong">✓ Đã làm</span>';
    var moi = b.x.moiNhat != null && (b.x.soLan || 1) > 1;
    return '<span class="cl-tt xong">✓ Lần đầu đúng <b>' + so(b.x.lanDau) + " trên " + so(b.x.toiDa) + " câu</b>" + (moi ? " → lần mới nhất <b>" + so(b.x.moiNhat) + " trên " + so(b.x.toiDa) + "</b>" : "") + "</span>";
  }
  function bang(o, w) {
    var t = w.tuan, t2 = thuHai(t), hen = t2 + 9 * NGAY, con = w.bai.length - w.xong;
    var loi = !con ? "Bạn đã làm đủ " + w.bai.length + " bài. Muốn chắc hơn, bạn chọn Làm lại ở bài nào cũng được."
      : w.bai.every(function (b) { return b.tt === "khoa"; }) ? "Tuần này chưa mở bài. Giờ mở của từng môn ở ngay bên dưới."
      : o.nay < hen ? "Bạn nên làm xong trước tối thứ Ba " + dm(t2 + 8 * NGAY) + ". Sau đó bài vẫn mở."
      : "Còn " + con + " bài bạn chưa làm. Bài vẫn mở, bạn làm lúc nào cũng được.";
    return '<div class="cl-bang-dau"><div><h3 class="serif" id="cot-loi-tuan-' + t + '">Cốt lõi tuần ' + t + '</h3><span class="cl-ngay">' + dm(t2) + " – " + dm(t2 + 6 * NGAY) + (t === o.soTuan ? " · tuần này" : "") + "</span></div>" +
      '<span class="cl-dem"><b>' + w.xong + " trên " + w.bai.length + "</b> bài đã làm</span></div><p>" + h(loi) + "</p><ul>" +
      w.bai.map(function (b) {
        var lam = b.x && (b.mo <= o.nay || o.moHet) && !o.mau, chu = !b.x ? "" : b.tt === "xong" ? "Làm lại" : b.x.dangLam ? "Làm tiếp" : "Làm bài";
        return '<li class="cl-bai ' + b.tt + '"' + (b.x ? ' id="de-' + h(b.x.ma) + '"' : "") + ">" + anhLogo(b.mon) + '<div class="cl-giua"><b>' + h(b.mon.ten) + (b.mon.cau ? ' <span class="cl-cau">' + b.mon.cau + " câu</span>" : "") + "</b>" + trangThai(b) + "</div>" +
          (lam ? '<a class="nut nho-nut' + (b.tt === "mo" ? " chinh" : "") + '" href="' + h(o.lienKet(b.x.ma)) + '" aria-label="' + h(chu + ": " + b.mon.ten + ", Cốt lõi tuần " + t) + '">' + chu + "</a>" : "") + "</li>";
      }).join("") + "</ul>";
  }
  function cot(o, w, chon) {
    var goi = "Tuần " + w.tuan + ", " + (w.daMo ? w.xong + " trên " + w.bai.length + " bài đã làm" + (w.xong < w.bai.length ? ". " + w.bai.filter(function (b) { return b.tt !== "xong"; }).map(function (b) { return b.mon.ten + (b.tt === "mo" ? " chưa làm" : " chưa mở"); }).join(", ") : "") : "chưa mở");
    return '<li><button type="button" class="cl-tuan' + (w.xong === w.bai.length ? " du" : "") + (w.tuan === o.soTuan ? " nay" : "") + (w.daMo ? "" : " xa") + '" data-cl="' + w.tuan + '" aria-pressed="' + (w.tuan === chon) + '" aria-controls="cl-bang" aria-label="' + h(goi) + '" title="' + h(goi) + '">' +
      '<span class="cl-so">' + w.tuan + '</span><span class="cl-vach" aria-hidden="true">' + w.bai.map(function (b) { return '<i class="' + b.tt + '"></i>'; }).join("") + "</span></button></li>";
  }
  function conLai(ds, chon) {
    var ls = []; ds.forEach(function (w) { if (w.tuan !== chon) w.bai.forEach(function (b) { if (b.tt === "mo") ls.push(b); }); });
    if (!ls.length) return "";
    var theo = {}; ls.forEach(function (b) { (theo[b.tuan] = theo[b.tuan] || []).push(b.mon.ten); });
    var ks = Object.keys(theo), gon = ks.slice(0, 3);
    return '<div class="cl-con"><span>Tuần khác còn bài chưa làm:</span>' + gon.map(function (k) { return '<button type="button" data-cl="' + k + '"><b>Tuần ' + k + "</b> · " + (theo[k].length > 2 ? theo[k].length + " bài" : h(theo[k].join(", "))) + "</button>"; }).join("") +
      (ks.length > 3 ? "<span>và " + (ks.length - 3) + " tuần nữa, xem vạch viền vàng trên thanh.</span>" : "") + "</div>";
  }
  function ve(phan, o) {
    if (!phan) return;
    var ds = gom(o), chon = tuanMacDinh(o, ds), mo = 0, xong = 0;
    ds.forEach(function (w) { w.bai.forEach(function (b) { if (b.tt === "mo" || b.tt === "xong") mo++; if (b.tt === "xong") xong++; }); });
    function veLai() {
      var chang = [], truoc = "";
      ds.forEach(function (w) { var g = giaiDoan(w.tuan); if (g !== truoc) { chang.push({ ten: g, ds: [] }); truoc = g; } chang[chang.length - 1].ds.push(w); });
      phan.innerHTML = '<div class="muc-dau"><div><h2 class="serif muc" id="cl-h">Cốt lõi 18 tuần</h2><p>Mỗi tuần năm bài nhỏ, 40 câu, gom điều quan trọng nhất của tuần. Bạn chọn một tuần trên thanh để mở năm bài của tuần ấy.</p></div>' +
        (mo ? '<span class="cl-tong"><b>' + xong + " trên " + mo + "</b> bài đã mở, bạn đã làm</span>" : "") + "</div>" +
        '<div class="cl-khung"><div class="cl-thanh"><div class="cl-ten" aria-hidden="true">' + MON.map(function (m) { return "<span>" + m.ngan + "</span>"; }).join("") + "</div>" +
        chang.map(function (c) { return '<div class="cl-chang" style="--n:' + c.ds.length + '"><span class="cl-gd">' + h(c.ten) + '<span class="cl-khoang"> · tuần ' + c.ds[0].tuan + "–" + c.ds[c.ds.length - 1].tuan + "</span></span><ol>" + c.ds.map(function (w) { return cot(o, w, chon); }).join("") + "</ol></div>"; }).join("") + "</div>" +
        '<div class="cl-chu"><span><i class="xong"></i>đã làm</span><span><i class="mo"></i>đang mở, chưa làm</span><span><i class="khoa"></i>chưa tới giờ mở</span><span class="cl-thu-tu">Vạch từ trên xuống: Toán, Anh, Việt, Khoa, Sử Địa</span></div>' +
        '<div class="cl-bang" id="cl-bang" aria-live="polite">' + bang(o, ds[chon - 1]) + "</div>" + conLai(ds, chon) + "</div>";
    }
    veLai();
    phan.onclick = function (e) {
      var n = e.target.closest && e.target.closest("[data-cl]"); if (!n) return;
      chon = +n.getAttribute("data-cl"); veLai();
      var b = phan.querySelector('.cl-tuan[data-cl="' + chon + '"]'); if (b) b.focus({ preventScroll: true });
    };
  }
  // Thẻ ngắn ở nửa trái: một thẻ cho cả tuần này, nút đi thẳng tới bài kế tiếp chưa làm.
  function theGon(o) {
    if (o.mau || o.soTuan > 18) return "";
    var w = gom(o)[o.soTuan - 1]; if (!w) return "";
    var ke = w.bai.filter(function (b) { return b.tt === "mo"; }), cho = w.bai.filter(function (b) { return b.x && b.tt === "khoa"; }).sort(function (a, b) { return a.mo - b.mo; });
    if (!ke.length && !(cho.length && cho[0].mo - o.nay < 3 * NGAY)) return "";
    var loi = (w.xong ? w.xong + " trên " + w.bai.length + " bài đã làm. " : w.bai.length + " bài nhỏ. ") + (ke.length ? "Bài kế tiếp: " + ke[0].mon.ten + (ke[0].mon.cau ? ", " + ke[0].mon.cau + " câu." : ".") : "Mở " + moLuc(cho[0].mo) + ".");
    return '<section class="thi-gan cl-the"><div class="giua"><span class="nhan">Tự học cuối tuần</span><h2 class="serif">Cốt lõi tuần ' + w.tuan + '</h2><span class="cl-vach ngang" aria-hidden="true">' + w.bai.map(function (b) { return '<i class="' + b.tt + '"></i>'; }).join("") + "</span><p>" + h(loi) + "</p></div>" +
      (ke.length ? '<a class="nut chinh" href="' + h(o.lienKet(ke[0].x.ma)) + '">Làm ' + h(ke[0].mon.ten) + '</a>' : "") + '<a class="cl-xem" href="#cot-loi">' + (w.bai.length > 1 ? "Xem cả năm môn" : "Xem bài của tuần") + '</a></section>';
  }
  return { ve: ve, theGon: theGon };
})();
