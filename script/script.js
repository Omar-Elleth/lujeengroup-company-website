/* =========================================================
   الخطوة 5: التفاعل. كل جزء مستقل وبيشتغل لو العنصر موجود بس.
   ========================================================= */
document.documentElement.classList.add("js");

const WHATSAPP = "966515111111"; // رقم واتساب الشركة
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const header = document.querySelector(".site-header");

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 50);
});

/* 2) عدّاد الأرقام: يعدّ مرة واحدة لما القسم يظهر */
(function counters() {
  const nums = document.querySelectorAll(".stat__num[data-count]");
  if (!nums.length || reduceMotion || !("IntersectionObserver" in window))
    return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        const el = entry.target;
        const target = Number(el.dataset.count);
        const prefix = el.textContent.trim().startsWith("+") ? "+" : "";
        const start = performance.now();
        const duration = 1400;
        (function tick(now) {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = prefix + Math.round(target * eased);
          if (t < 1) requestAnimationFrame(tick);
        })(start);
      });
    },
    { threshold: 0.6 }
  );
  nums.forEach((n) => io.observe(n));
})();

/* معرض صور "من نحن": يقلب تلقائياً كل 3 ثواني */
(function aboutGallery() {
  const gallery = document.querySelector("#about .about-gallery");
  if (!gallery) return;

  const slides = gallery.querySelectorAll(".about-stage img");
  const thumbs = gallery.querySelectorAll(".about-thumbs button");
  if (!slides.length) return;
  let index = 0;
  let timer;

  function show(n) {
    index = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === index));
    thumbs.forEach((t, i) =>
      i === index
        ? t.setAttribute("aria-current", "true")
        : t.removeAttribute("aria-current")
    );
  }

  function play() {
    clearInterval(timer);
    timer = setInterval(() => show(index + 1), 3000);
  }

  thumbs.forEach((t, i) =>
    t.addEventListener("click", () => {
      show(i);
      play();
    })
  );

  play();
})();

/* 3) تمييز القسم الحالي في القائمة */
(function activeNav() {
  const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  if (!links.length || !("IntersectionObserver" in window)) return;
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.removeAttribute("aria-current"));
        map.get(entry.target.id)?.setAttribute("aria-current", "true");
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  map.forEach((_, id) => {
    const sec = document.getElementById(id);
    if (sec) io.observe(sec);
  });
})();

/* 4) الفيديو التعريفي: زر تشغيل مخصص */
(function promoVideo() {
  const video = document.getElementById("promo");
  const btn = document.querySelector(".video-play");
  if (!video || !btn) return;
  video.controls = false;
  btn.hidden = false;
  btn.addEventListener("click", () => {
    video.controls = true;
    btn.hidden = true;
    video.play().catch(() => {
      video.controls = true;
    });
  });
  video.addEventListener("ended", () => {
    video.controls = false;
    btn.hidden = false;
    video.load(); // يرجع لصورة الغلاف
  });
})();

/* 5) معرض الصور: الضغط يفتح الصورة كبيرة */
(function lightbox() {
  const dialog = document.querySelector(".lightbox");
  const buttons = document.querySelectorAll(".gallery__btn");
  if (!dialog || !buttons.length || typeof dialog.showModal !== "function")
    return;
  const img = dialog.querySelector("img");
  const cap = dialog.querySelector(".lightbox__cap");
  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const thumb = btn.querySelector("img");
      img.src = btn.dataset.full;
      img.alt = thumb.alt;
      cap.textContent = btn.querySelector("figcaption").textContent;
      dialog.showModal();
    })
  );
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
})();

/* 6) تبويبات المنصة الحكومية (بلدي / مدينتي) */
(function platformTabs() {
  const wrap = document.querySelector("[data-platform-tabs]");
  if (!wrap) return;
  const tabs = [...wrap.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) =>
    document.getElementById(t.getAttribute("aria-controls"))
  );

  function select(index) {
    tabs.forEach((t, i) => {
      t.setAttribute("aria-selected", String(i === index));
      t.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
  wrap.querySelector('[role="tablist"]').addEventListener("keydown", (e) => {
    const cur = tabs.findIndex(
      (t) => t.getAttribute("aria-selected") === "true"
    );
    const next =
      e.key === "ArrowLeft" ? cur + 1 : e.key === "ArrowRight" ? cur - 1 : null;
    if (next === null) return;
    const i = (next + tabs.length) % tabs.length;
    select(i);
    tabs[i].focus();
  });
  select(0);
})();

/* 7) معرض الحاويات بالتابين */
(function containersGallery() {
  const root = document.getElementById("media");
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll(".cg-panel")];

  tabs.forEach((tab, t) =>
    tab.addEventListener("click", () => {
      tabs.forEach((b, i) => b.setAttribute("aria-selected", String(i === t)));
      panels.forEach((p, i) => (p.hidden = i !== t));
    })
  );

  panels.forEach((panel) => {
    const stage = panel.querySelector(".cg-stage");
    const slides = [...stage.querySelectorAll("img")];
    const count = stage.querySelector(".cg-count");
    let index = 0;
    let startX = 0;

    const thumbs = slides.map((img, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", img.alt);
      const small = img.cloneNode();
      small.alt = "";
      btn.append(small);
      btn.addEventListener("click", () => show(i));
      panel.querySelector(".cg-thumbs").append(btn);
      return btn;
    });

    function show(n) {
      index = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === index));
      thumbs.forEach((b, i) =>
        i === index
          ? b.setAttribute("aria-current", "true")
          : b.removeAttribute("aria-current")
      );
      count.textContent = `${index + 1} / ${slides.length}`;
    }

    stage
      .querySelector(".cg-prev")
      .addEventListener("click", () => show(index - 1));
    stage
      .querySelector(".cg-next")
      .addEventListener("click", () => show(index + 1));
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(index + 1);
      if (e.key === "ArrowRight") show(index - 1);
    });
    stage.addEventListener(
      "touchstart",
      (e) => (startX = e.touches[0].clientX),
      { passive: true }
    );
    stage.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(index + (dx > 0 ? 1 : -1));
    });

    show(0);
  });
})();

/* ============================================================
      قسم الملاحظات — الصق هذا الكود في آخر main.js
      مغلّف داخل دالة، فلا يتعارض مع أي متغيّر آخر
      ============================================================ */
(function notesForm() {
  const root = document.getElementById("notes");
  const form = document.getElementById("nt-form");
  if (!root || !form) return;

  const WA_NUMBER = "966515111111"; // 0515111111
  const MAX_MB = 12;

  const $ = (s) => root.querySelector(s);
  const input = $("#nt-photo");
  const drop = $(".nt-drop");
  const fileBox = $(".nt-file");
  const fileImg = fileBox.querySelector("img");
  const fileName = fileBox.querySelector("strong");
  const fileSize = fileBox.querySelector("span");
  const loc = $("#nt-location");
  const geoBtn = $("#nt-geo");
  const geoStatus = $("#nt-geo-status");
  const note = $("#nt-note");
  const count = $(".nt-count");
  const err = $("#nt-error");
  const done = $("#nt-done");
  const shareBtn = $("#nt-share");
  const bars = [...root.querySelectorAll(".nt-progress__bars i")];
  const progressText = $(".nt-progress__text");
  const pv = {
    branch: root.querySelector('[data-pv="branch"]'),
    location: root.querySelector('[data-pv="location"]'),
    locationRow: root.querySelector('[data-pv-row="location"]'),
    note: root.querySelector('[data-pv="note"]'),
    img: root.querySelector(".nt-bubble__img"),
  };

  let photo = null;
  let objectUrl = null;

  const branch = () =>
    (form.querySelector('input[name="branch"]:checked') || {}).value || "";
  const fmtSize = (b) =>
    b > 1048576
      ? (b / 1048576).toFixed(1) + " م.ب"
      : Math.max(1, Math.round(b / 1024)) + " ك.ب";

  function clearError() {
    err.textContent = "";
    form
      .querySelectorAll("[aria-invalid]")
      .forEach((el) => el.removeAttribute("aria-invalid"));
  }

  function refresh() {
    const b = branch(),
      l = loc.value.trim(),
      n = note.value.trim();
    // المعاينة
    pv.branch.textContent = b || "لم يُحدد بعد";
    pv.branch.classList.toggle("is-empty", !b);
    pv.location.textContent = l;
    pv.locationRow.hidden = !l;
    pv.note.textContent = n || "اكتب ملاحظتك…";
    pv.note.classList.toggle("is-empty", !n);
    // التقدم
    const filled = [!!photo, !!l, !!b, !!n];
    bars.forEach((bar, i) => bar.classList.toggle("is-on", filled[i]));
    progressText.textContent = `اكتمل ${filled.filter(Boolean).length} من 4`;
    count.textContent = `${note.value.length} / ${note.maxLength}`;
  }

  /* ---------- الصورة ---------- */
  function setPhoto(file) {
    clearError();
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      err.textContent = "من فضلك اختر ملف صورة فقط.";
      return;
    }
    if (file.size > MAX_MB * 1048576) {
      err.textContent = `حجم الصورة أكبر من ${MAX_MB} ميجابايت، اختر صورة أصغر.`;
      return;
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    photo = file;
    objectUrl = URL.createObjectURL(file);
    fileImg.src = objectUrl;
    fileName.textContent = file.name;
    fileSize.textContent = fmtSize(file.size);
    drop.hidden = true;
    fileBox.hidden = false;
    pv.img.src = objectUrl;
    pv.img.hidden = false;
    refresh();
  }
  function removePhoto() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    photo = null;
    input.value = "";
    fileBox.hidden = true;
    drop.hidden = false;
    pv.img.hidden = true;
    pv.img.removeAttribute("src");
    refresh();
  }
  input.addEventListener("change", () => setPhoto(input.files[0]));
  fileBox
    .querySelector(".nt-file__remove")
    .addEventListener("click", removePhoto);
  ["dragenter", "dragover"].forEach((ev) =>
    drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.add("is-over");
    })
  );
  ["dragleave", "drop"].forEach((ev) =>
    drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.remove("is-over");
    })
  );
  drop.addEventListener("drop", (e) => setPhoto(e.dataTransfer.files[0]));

  /* ---------- الموقع الحالي ---------- */
  if (!("geolocation" in navigator)) geoBtn.hidden = true;
  geoBtn.addEventListener("click", () => {
    clearError();
    geoStatus.textContent = "جارٍ تحديد موقعك…";
    geoBtn.classList.add("is-busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        loc.value = `https://maps.google.com/?q=${latitude.toFixed(
          6
        )},${longitude.toFixed(6)}`;
        geoStatus.textContent = `✓ تم تحديد موقعك (الدقة ≈ ${Math.round(
          accuracy
        )} متر)`;
        geoBtn.classList.remove("is-busy");
        refresh();
      },
      (e) => {
        geoBtn.classList.remove("is-busy");
        geoStatus.textContent =
          e.code === 1
            ? "لم يُسمح بالوصول للموقع. فعّل الإذن من إعدادات المتصفح، أو الصق الرابط يدوياً."
            : "تعذّر تحديد موقعك الآن. الصق رابط الموقع أو اكتب العنوان.";
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  });

  /* ---------- بقية الحقول ---------- */
  [loc, note].forEach((el) =>
    el.addEventListener("input", () => {
      clearError();
      refresh();
    })
  );
  form.querySelectorAll('input[name="branch"]').forEach((r) =>
    r.addEventListener("change", () => {
      clearError();
      refresh();
    })
  );

  /* ---------- الرسالة ---------- */
  function buildMessage() {
    const lines = [
      "السلام عليكم، لدي ملاحظة بخصوص إحدى حاويات مجموعة لجين التجارية:",
      "",
      `الفرع: ${branch()}`,
    ];
    if (loc.value.trim()) lines.push(`الموقع: ${loc.value.trim()}`);
    lines.push(`الملاحظة: ${note.value.trim()}`);
    if (photo) lines.push("", "📷 سأرفق صورة الحاوية في هذه المحادثة.");
    return lines.join("\n");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearError();
    done.hidden = true;
    if (!branch()) {
      err.textContent = "من فضلك اختر الفرع.";
      form.querySelector(".nt-chip input").focus();
      return;
    }
    if (!note.value.trim()) {
      err.textContent = "من فضلك اكتب ملاحظتك.";
      note.setAttribute("aria-invalid", "true");
      note.focus();
      return;
    }

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
      buildMessage()
    )}`;
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    document.body.append(a);
    a.click();
    a.remove();

    done.hidden = false;
    const canShare =
      photo && navigator.canShare && navigator.canShare({ files: [photo] });
    shareBtn.hidden = !canShare;
    done.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  // مشاركة الصورة مع الرسالة (على الجوال فقط): المستخدم يختار واتساب ثم محادثة الشركة
  shareBtn.addEventListener("click", () => {
    navigator
      .share({
        files: [photo],
        text: buildMessage(),
        title: "ملاحظة على حاوية",
      })
      .catch(() => {});
  });

  refresh();
})();

/* =========================================
      LUJEEN CUSTOMER REVIEWS
      Front-End Only Version
   ========================================= */

(function customerReviews() {
  const root = document.getElementById("reviews");
  const form = document.getElementById("review-form");

  if (!root || !form) return;

  const ratingButtons = [...root.querySelectorAll("[data-rating]")];

  const ratingInput = document.getElementById("review-rating-value");

  const ratingHint = document.getElementById("rating-hint");

  const averageEl = document.getElementById("reviews-average");

  const averageStarsEl = document.getElementById("reviews-average-stars");

  const totalEl = document.getElementById("reviews-total");

  const list = document.getElementById("reviews-list");

  const status = document.getElementById("review-status");

  const submitBtn = document.getElementById("review-submit");

  let selectedRating = 0;

  const STORAGE_KEY = "lujeen_customer_reviews";

  /* ---------- تقييمات تجريبية ---------- */

  const demoReviews = [
    {
      id: 1,
      name: "عميل تجريبي",
      service: "حاويات النظافة",
      rating: 5,
      comment: "نموذج تجريبي لتوضيح شكل تقييم العملاء داخل الموقع.",
      date: "2026-12-20",
    },
    {
      id: 2,
      name: "عميل تجريبي",
      service: "خدمة العملاء",
      rating: 5,
      comment: "هذا تعليق توضيحي فقط، وليس رأيًا حقيقيًا من عميل.",
      date: "2026-12-18",
    },
    {
      id: 3,
      name: "عميل تجريبي",
      service: "سرعة الاستجابة",
      rating: 4,
      comment: "مثال على طريقة ظهور التقييمات في القائمة.",
      date: "2026-12-15",
    },
  ];

  /* ---------- قراءة التقييمات المحفوظة ---------- */

  function getReviews() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Reviews storage error:", error);
      return [];
    }
  }

  function saveReviews(reviews) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));

      return true;
    } catch (error) {
      console.error("Reviews save error:", error);
      return false;
    }
  }

  /* ---------- اختيار النجوم ---------- */

  function setRating(value) {
    selectedRating = value;

    ratingInput.value = value;

    ratingButtons.forEach((btn) => {
      const active = Number(btn.dataset.rating) <= value;

      btn.classList.toggle("is-active", active);

      btn.setAttribute(
        "aria-checked",
        String(Number(btn.dataset.rating) === value)
      );
    });

    ratingHint.textContent = `تقييمك: ${value} من 5 نجوم`;
  }

  ratingButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      setRating(Number(btn.dataset.rating));
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;

      e.preventDefault();

      const next =
        e.key === "ArrowRight"
          ? Math.min(index + 1, 4)
          : Math.max(index - 1, 0);

      ratingButtons[next].focus();

      setRating(next + 1);
    });
  });

  /* ---------- إنشاء النجوم ---------- */

  function stars(value) {
    return "★".repeat(value) + "☆".repeat(5 - value);
  }

  /* ---------- حساب المتوسط ---------- */

  function updateOverview(reviews) {
    const total = reviews.length;

    const average = total
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / total
      : 0;

    averageEl.textContent = total ? average.toFixed(1) : "—";

    averageStarsEl.textContent = total ? stars(Math.round(average)) : "☆☆☆☆☆";

    totalEl.textContent = total ? `${total} تقييم` : "لا توجد تقييمات بعد";
  }

  /* ---------- عرض التقييمات ---------- */

  function renderReviews(reviews) {
    list.replaceChildren();

    if (!reviews.length) {
      const empty = document.createElement("p");

      empty.className = "reviews-empty";

      empty.textContent = "كن أول من يشارك تجربته مع مجموعة لجين.";

      list.append(empty);

      return;
    }

    reviews
      .slice()
      .reverse()
      .slice(0, 8)
      .forEach((review) => {
        const card = document.createElement("article");

        card.className = "review-item";

        const top = document.createElement("div");

        top.className = "review-item__top";

        const name = document.createElement("strong");

        name.className = "review-item__name";

        name.textContent = review.name;

        const rating = document.createElement("span");

        rating.className = "review-item__stars";

        rating.textContent = stars(review.rating);

        const service = document.createElement("span");

        service.className = "review-item__service";

        service.textContent = review.service;

        const comment = document.createElement("p");

        comment.className = "review-item__comment";

        comment.textContent = review.comment;

        const date = document.createElement("small");

        date.className = "review-item__date";

        date.textContent = new Date(review.date).toLocaleDateString("ar-SA");

        top.append(name, rating);

        card.append(top, service, comment, date);

        list.append(card);
      });
  }

  /* ---------- تحديث الواجهة ---------- */

  function refresh() {
    const reviews = getReviews();

    updateOverview(reviews);

    renderReviews(reviews);
  }

  /* ---------- إرسال تقييم جديد ---------- */

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    status.textContent = "";

    const name = document.getElementById("review-name").value.trim();

    const service = document.getElementById("review-service").value;

    const comment = document.getElementById("review-comment").value.trim();

    if (!selectedRating) {
      status.textContent = "من فضلك اختر تقييمك من النجوم.";

      return;
    }

    if (!service) {
      status.textContent = "من فضلك اختر نوع الخدمة.";

      return;
    }

    if (comment.length < 8) {
      status.textContent = "اكتب ملاحظتك بشكل أوضح (8 أحرف على الأقل).";

      return;
    }

    const newReview = {
      id: Date.now(),

      name: name || "عميل",

      service: service,

      rating: selectedRating,

      comment: comment,

      date: new Date().toISOString(),
    };

    const reviews = getReviews();

    reviews.push(newReview);

    if (!saveReviews(reviews)) {
      status.textContent = "تعذر حفظ التقييم على هذا الجهاز.";

      return;
    }

    form.reset();

    setRating(0);

    status.textContent = "شكرًا لك! تمت إضافة تقييمك بنجاح.";

    refresh();
  });

  /* ---------- تشغيل القسم ---------- */

  refresh();
})();

document.querySelectorAll("#faq .faq-item").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (item.open) {
      document.querySelectorAll("#faq .faq-item").forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});
