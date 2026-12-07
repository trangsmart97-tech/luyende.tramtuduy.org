/* Lộ trình Trạm Tư Duy (bản F, 07/12/2026: cô góp ý thanh dọc cũ "chưa rõ, chưa có ích"). Đi cùng lo-trinh.css.
   Ba kiểu, cùng một hàm:
     TramLoTrinh.ve(phanTu, { kieu: "tuan", ngay: [{ thu: "T2", ngay: "14/12", homNay: true, qua: false, ghi: "Tự học",
                                muc: [{ nhan: "Anh 1", phu: "19:45", logo: "hinh/mon-anh.webp", trangThai: "xong|dang|mo|khoa", href: "#..." }] }] })
        → "Tuần này": bảy ngày, mỗi ngày là phiếu của buổi học hôm đó. Bạn biết hôm nay làm gì, mai làm gì.
     TramLoTrinh.ve(phanTu, { kieu: "khoa", giaiDoan: [{ ten: "Xây nền", muc: [{ ky: "1", nhan: "Tuần 1", phu: "8/8 phiếu",
                                trangThai: "xong|nay|cho", hinh: "tron|thoi|nghi", href: "#..." }] }] })
        → "Hành trình 18 tuần": ba giai đoạn, năm Mốc (hình thoi), kỳ nghỉ Tết; chấm sáng là tuần bạn đang ở.
     TramLoTrinh.ve(phanTu, { kieu: "o", muc: [{ ky: "1", nhan: "Câu 1", trangThai: "xong|nay|xem|cho", nhom: "Trắc nghiệm" }] })
        → từng câu trong phòng làm bài (dành cho tang3.html, thi.html; chưa gắn).
   khiChon(id): bấm một mục có href "#id" thì gọi hàm này thay vì nhảy thẳng.
   Không hiện đúng sai, không so với bạn khác: trạng thái chỉ là đã làm / đang làm / đang mở / chưa tới. */
(function () {
  "use strict";
  function tao(the, lop, chu) { var e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; }
  var TEN = { xong: "đã xong", nay: "đang ở đây", xem: "cần xem lại", cho: "chưa tới", dang: "đang làm dở", mo: "đang mở", khoa: "chưa tới giờ" };
  function nutHoacNhan(m, lop) { var n = tao(m.href ? "a" : "span", lop); if (m.href) n.href = m.href; return n; }

  function veTuan(goc, cau) {
    var ds = goc.appendChild(tao("ol", "lt-ngay"));
    (cau.ngay || []).forEach(function (d) {
      var li = ds.appendChild(tao("li", d.homNay ? "lt-hom-nay" : d.qua ? "lt-qua" : ""));
      if (d.homNay) li.setAttribute("aria-current", "date");
      var dau = li.appendChild(tao("div", "lt-dau"));
      dau.appendChild(tao("b", null, d.thu)); dau.appendChild(tao("span", null, d.homNay ? "Hôm nay" : d.ngay));
      (d.muc || []).forEach(function (m) {
        var n = li.appendChild(nutHoacNhan(m, "lt-phieu lt-" + (m.trangThai || "khoa")));
        n.setAttribute("aria-label", (m.nhanDu || m.nhan) + ", " + TEN[m.trangThai || "khoa"]);
        if (m.logo) { var i = n.appendChild(tao("img")); i.src = m.logo; i.alt = ""; i.width = i.height = 64; }
        var c = n.appendChild(tao("span", "lt-chu")); c.appendChild(tao("span", null, m.nhan));
        if (m.phu) c.appendChild(tao("small", null, m.phu));
        if (m.trangThai === "xong") n.appendChild(tao("span", "lt-dau-xong", "✓")).setAttribute("aria-hidden", "true");
      });
      if (d.ghi) li.appendChild(tao("span", "lt-ghi", d.ghi));
    });
  }

  function veKhoa(goc, cau) {
    (cau.giaiDoan || []).forEach(function (g) {
      var hang = goc.appendChild(tao("div", "lt-gd"));
      hang.appendChild(tao("span", "lt-gd-ten", g.ten));
      var ds = hang.appendChild(tao("ol", "lt-duong"));
      g.muc.forEach(function (m) {
        var li = ds.appendChild(tao("li", "lt-" + (m.trangThai || "cho") + " lt-hinh-" + (m.hinh || "tron")));
        if (m.hinh === "nghi") { li.appendChild(tao("span", "lt-nghi", m.nhan)); return; }
        var n = li.appendChild(nutHoacNhan(m, "lt-diem"));
        n.title = m.nhan + (m.phu ? " · " + m.phu : "");
        n.setAttribute("aria-label", n.title + ", " + TEN[m.trangThai || "cho"]);
        n.appendChild(tao("span", "lt-hat")).appendChild(tao("span", null, m.ky || ""));
        if (m.trangThai === "nay") { n.setAttribute("aria-current", "step"); li.appendChild(tao("span", "lt-o-day", "Bạn ở đây")); }
      });
    });
  }

  function veO(goc, cau) {
    var ds = null, nhom, nut = [];
    (cau.muc || []).forEach(function (m, i) {
      if (!ds || m.nhom !== nhom) { nhom = m.nhom; if (m.nhom) goc.appendChild(tao("div", "lt-nhom", m.nhom)); ds = goc.appendChild(tao("ol", "lt-ds")); }
      var li = ds.appendChild(tao("li", "lt-" + (m.trangThai || "cho")));
      var n = li.appendChild(tao("button", "lt-muc", m.ky || String(i + 1))); n.type = "button";
      n.setAttribute("aria-label", (m.nhan || "Câu " + (i + 1)) + ", " + TEN[m.trangThai || "cho"]);
      if (m.trangThai === "nay") n.setAttribute("aria-current", "step");
      n.addEventListener("click", function () { if (cau.khiChon) cau.khiChon(i, m); });
      nut.push(n);
    });
    if (cau.chuGiai !== false) { var g = goc.appendChild(tao("div", "lt-giai")); ["▣ đã làm", "◻ đang làm", "▁ cần xem lại"].forEach(function (t) { g.appendChild(tao("span", null, t)); }); }
    return { doi: function (i, tt) { if (!nut[i]) return; (cau.muc[i] || {}).trangThai = tt; nut[i].parentNode.className = "lt-" + tt;
      if (tt === "nay") nut[i].setAttribute("aria-current", "step"); else nut[i].removeAttribute("aria-current"); } };
  }

  function ve(goc, cau) {
    var kieu = { tuan: "tuan", khoa: "khoa" }[cau.kieu] || "o";
    goc.classList.add("lt", "lt-" + kieu); if (cau.sang) goc.classList.add("lt-sang");
    goc.textContent = "";
    if (cau.tieuDe) goc.appendChild(tao("h3", "lt-tieu", cau.tieuDe));
    var kq = kieu === "tuan" ? veTuan(goc, cau) : kieu === "khoa" ? veKhoa(goc, cau) : veO(goc, cau);
    if (cau.khiChon && kieu !== "o") goc.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href^='#']"); if (!a || !goc.contains(a)) return;
      e.preventDefault(); cau.khiChon(a.getAttribute("href").slice(1));
    });
    return kq || {};
  }
  window.TramLoTrinh = { ve: ve };
})();
