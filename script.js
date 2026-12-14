/* ============================================================
   AMPLIFY — interactions
   Vanilla JS. GSAP + ScrollTrigger (vendored) enhance; the page
   is fully usable without them. Respects prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CUR = "$"; // illustrative currency symbol (configurable placeholder)

  /* -------- CONFIGURABLE PLACEHOLDER CONTACTS --------
     Swap these for AMPLIFY's real contact points on deploy. */
  var CONFIG = {
    whatsappNumber: "+00000000000",      // placeholder — digits only, intl format
    email: "hello@amplify.example",      // placeholder
    displayWhatsApp: "+00 000 000 0000", // placeholder, human-readable
    storeName: "AMPLIFY"
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var money = function (n) { return CUR + Number(n).toLocaleString("en-US"); };

  /* ============ CART (localStorage) ============ */
  var STORE_KEY = "amplify.cart.v1";
  var cart = loadCart();

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveCart() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  // product catalogue read from the DOM (single source of truth)
  var CATALOG = {};
  $$(".product").forEach(function (el) {
    var code = el.getAttribute("data-code");
    CATALOG[code] = {
      code: code,
      name: el.getAttribute("data-name"),
      cat: el.getAttribute("data-cat"),
      price: parseFloat(el.getAttribute("data-price")) || 0,
      sym: $(".product__art", el).getAttribute("data-sym"),
      desc: $(".product__desc", el).textContent.trim()
    };
  });

  function addToCart(code) {
    if (!CATALOG[code]) return;
    cart[code] = (cart[code] || 0) + 1;
    saveCart(); renderCart(); bumpCount(); openCart();
  }
  function setQty(code, q) {
    if (q <= 0) delete cart[code]; else cart[code] = q;
    saveCart(); renderCart();
  }
  function clearCart() { cart = {}; saveCart(); renderCart(); }

  function cartEntries() {
    return Object.keys(cart).map(function (code) {
      var p = CATALOG[code]; return { p: p, qty: cart[code] };
    }).filter(function (e) { return e.p; });
  }
  function cartCount() {
    return cartEntries().reduce(function (s, e) { return s + e.qty; }, 0);
  }
  function cartTotal() {
    return cartEntries().reduce(function (s, e) { return s + e.qty * e.p.price; }, 0);
  }

  function bumpCount() {
    var n = cartCount();
    $("#cartCount").textContent = n;
  }

  function svgUse(id) {
    return '<svg aria-hidden="true" viewBox="0 0 240 160"><use href="#' + id + '"/></svg>';
  }

  function renderCart() {
    var items = $("#cartItems"), empty = $("#cartEmpty"), entries = cartEntries();
    items.innerHTML = "";
    if (!entries.length) {
      empty.style.display = "block";
    } else {
      empty.style.display = "none";
      entries.forEach(function (e) {
        var li = document.createElement("li");
        li.className = "cart__item";
        li.innerHTML =
          '<div class="cart__item-art">' + svgUse(e.p.sym) + '</div>' +
          '<div><div class="cart__item-name">' + esc(e.p.name) + '</div>' +
          '<div class="cart__item-code">' + esc(e.p.code) + '</div>' +
          '<div class="cart__qty"><button data-dec aria-label="Decrease quantity">−</button>' +
          '<span>' + e.qty + '</span>' +
          '<button data-inc aria-label="Increase quantity">+</button></div></div>' +
          '<div class="cart__item-end"><span class="cart__item-price">≈ ' + money(e.p.price * e.qty) + '</span>' +
          '<button class="cart__item-remove" data-rm>Remove</button></div>';
        li.querySelector("[data-inc]").onclick = function () { setQty(e.p.code, e.qty + 1); };
        li.querySelector("[data-dec]").onclick = function () { setQty(e.p.code, e.qty - 1); };
        li.querySelector("[data-rm]").onclick = function () { setQty(e.p.code, 0); };
        items.appendChild(li);
      });
    }
    $("#cartTotal").textContent = "≈ " + money(cartTotal());
    bumpCount();
    renderInquiry();
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ============ CART DRAWER ============ */
  var cartEl = $("#cart"), scrim = $("#scrim");
  function openCart() {
    cartEl.classList.add("is-open"); cartEl.setAttribute("aria-hidden", "false");
    scrim.hidden = false; requestAnimationFrame(function(){ scrim.classList.add("is-open"); });
    document.body.classList.add("is-locked");
  }
  function closeCart() {
    cartEl.classList.remove("is-open"); cartEl.setAttribute("aria-hidden", "true");
    scrim.classList.remove("is-open");
    setTimeout(function () { if (!modalOpen) { scrim.hidden = true; document.body.classList.remove("is-locked"); } }, 260);
  }
  $("#cartBtn").onclick = openCart;
  $("#cartClose").onclick = closeCart;
  $("#cartClear").onclick = clearCart;
  $("#cartInquiry").onclick = closeCart;
  scrim.onclick = function () { if (!modalOpen) closeCart(); };

  /* ============ PRODUCT BUTTONS ============ */
  $$(".product").forEach(function (el) {
    var code = el.getAttribute("data-code");
    $("[data-add]", el).onclick = function () { addToCart(code); };
    $("[data-view]", el).onclick = function () { openModal(code); };
    $(".product__art", el).onclick = function () { openModal(code); };
  });

  /* ============ QUICK VIEW MODAL ============ */
  var modal = $("#modal"), modalOpen = false, lastFocus = null;
  function openModal(code) {
    var p = CATALOG[code]; if (!p) return;
    lastFocus = document.activeElement;
    $("#modalArt").innerHTML = svgUse(p.sym);
    $("#modalCode").textContent = p.code;
    $("#modalCat").textContent = p.cat;
    $("#modalName").textContent = p.name;
    $("#modalDesc").textContent = p.desc;
    $("#modalPrice").textContent = "≈ " + money(p.price);
    $("#modalAdd").onclick = function () { addToCart(code); closeModal(); };
    // related: same category first, then fill
    var related = Object.keys(CATALOG).filter(function (c) { return c !== code; });
    related.sort(function (a, b) {
      return (CATALOG[b].cat === p.cat) - (CATALOG[a].cat === p.cat);
    });
    var rel = $("#modalRelated"); rel.innerHTML = "";
    related.slice(0, 3).forEach(function (c) {
      var b = document.createElement("button");
      b.className = "related-card";
      b.innerHTML = svgUse(CATALOG[c].sym) + "<span>" + esc(CATALOG[c].name) + "</span>";
      b.onclick = function () { openModal(c); };
      rel.appendChild(b);
    });
    modal.hidden = false; modal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () { modal.classList.add("is-open"); });
    modalOpen = true; document.body.classList.add("is-locked");
    $(".modal__close", modal).focus();
  }
  function closeModal() {
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true");
    modalOpen = false; modal.hidden = true;
    if (!cartEl.classList.contains("is-open")) document.body.classList.remove("is-locked");
    if (lastFocus) try { lastFocus.focus(); } catch (e) {}
  }
  $$("[data-close]", modal).forEach(function (b) { b.onclick = closeModal; });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (modalOpen) closeModal(); else if (cartEl.classList.contains("is-open")) closeCart(); }
  });

  /* ============ FILTER + SEARCH ============ */
  var cats = ["All"]; $$(".product").forEach(function (el) {
    var c = el.getAttribute("data-cat"); if (cats.indexOf(c) < 0) cats.push(c);
  });
  var filtersEl = $("#filters"), activeCat = "All", query = "";
  cats.forEach(function (c) {
    var b = document.createElement("button");
    b.className = "filter-chip" + (c === "All" ? " is-active" : "");
    b.textContent = c; b.setAttribute("aria-pressed", c === "All");
    b.onclick = function () {
      activeCat = c;
      $$(".filter-chip", filtersEl).forEach(function (x) {
        var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", on);
      });
      applyFilter();
    };
    filtersEl.appendChild(b);
  });
  var searchInput = $("#searchInput");
  searchInput.addEventListener("input", function () { query = this.value.toLowerCase().trim(); applyFilter(); });
  $("#clearSearch").onclick = function () { searchInput.value = ""; query = ""; applyFilter(); };

  function applyFilter() {
    var shown = 0;
    $$(".product").forEach(function (el) {
      var c = el.getAttribute("data-cat");
      var hay = (el.getAttribute("data-name") + " " + c + " " + el.getAttribute("data-code")).toLowerCase();
      var ok = (activeCat === "All" || c === activeCat) && (!query || hay.indexOf(query) >= 0);
      el.classList.toggle("is-hidden", !ok); if (ok) shown++;
    });
    $("#emptyState").hidden = shown !== 0;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  // category links set the filter when jumping to #featured
  $$("[data-filter]").forEach(function (a) {
    a.addEventListener("click", function () {
      var f = a.getAttribute("data-filter"); if (!f) return;
      var chip = $$(".filter-chip", filtersEl).filter(function (x) { return x.textContent === f; })[0];
      if (chip) chip.click();
    });
  });

  /* ============ ORDER INQUIRY ============ */
  function orderLines() {
    return cartEntries().map(function (e) {
      return "• " + e.qty + "× " + e.p.name + " (" + e.p.code + ") — ≈ " + money(e.p.price * e.qty);
    });
  }
  function renderInquiry() {
    var list = $("#inqList"), entries = cartEntries();
    list.innerHTML = "";
    if (!entries.length) {
      list.innerHTML = '<li class="inq-empty">Your cart is empty — add a few instruments above.</li>';
      $("#inqTotal").textContent = "";
    } else {
      entries.forEach(function (e) {
        var li = document.createElement("li");
        li.innerHTML = "<span>" + e.qty + "× " + esc(e.p.name) + "</span><span>≈ " + money(e.p.price * e.qty) + "</span>";
        list.appendChild(li);
      });
      $("#inqTotal").textContent = "Illustrative total: ≈ " + money(cartTotal());
    }
  }
  function buildSummary() {
    var name = $("#inqName").value.trim(), email = $("#inqEmail").value.trim(),
        phone = $("#inqPhone").value.trim(), notes = $("#inqNotes").value.trim();
    var lines = ["AMPLIFY — enquiry (not an order; no payment taken)", ""];
    if (name) lines.push("Name: " + name);
    if (email) lines.push("Email: " + email);
    if (phone) lines.push("Phone: " + phone);
    lines.push("", "Items:");
    var ol = orderLines();
    lines = lines.concat(ol.length ? ol : ["(no items selected)"]);
    lines.push("", "Illustrative total: ≈ " + money(cartTotal()) + " (sample values, not real prices)");
    if (notes) lines.push("", "Notes: " + notes);
    return lines.join("\n");
  }
  function validContact() {
    var ok = $("#inqName").value.trim() && $("#inqEmail").value.trim();
    if (!ok) { alert("Please add your name and email so AMPLIFY can reply."); }
    return ok;
  }
  function guardEmpty() {
    if (!cartEntries().length) { alert("Your cart is empty — add a few instruments first."); return false; }
    return true;
  }
  $("#sendWhatsApp").onclick = function () {
    if (!guardEmpty() || !validContact()) return;
    var url = "https://wa.me/" + CONFIG.whatsappNumber.replace(/[^0-9]/g, "") +
              "?text=" + encodeURIComponent(buildSummary());
    window.open(url, "_blank", "noopener");
  };
  $("#sendEmail").onclick = function () {
    if (!guardEmpty() || !validContact()) return;
    var url = "mailto:" + CONFIG.email +
              "?subject=" + encodeURIComponent("AMPLIFY enquiry") +
              "&body=" + encodeURIComponent(buildSummary());
    window.location.href = url;
  };
  $("#copyOrder").onclick = function () {
    if (!guardEmpty()) return;
    var txt = buildSummary(), btn = this;
    var done = function () { var t = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = t; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
    } else { fallbackCopy(txt); done(); }
  };
  function fallbackCopy(txt) {
    var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta);
  }

  /* placeholder notice + footer contacts (clearly marked) */
  $("#inqConfig").innerHTML =
    "WhatsApp " + esc(CONFIG.displayWhatsApp) + " · " + esc(CONFIG.email) +
    " — both are placeholders. Swap them in script.js (CONFIG) before a real launch.";
  $("#footWa").textContent = "WhatsApp: " + CONFIG.displayWhatsApp;
  $("#footEmail").textContent = CONFIG.email;
  $("#year").textContent = new Date().getFullYear();

  /* ============ MOBILE MENU ============ */
  var menuBtn = $("#menuBtn"), mobileMenu = $("#mobileMenu");
  menuBtn.onclick = function () {
    var open = !mobileMenu.classList.contains("is-open");
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.hidden = !open; menuBtn.setAttribute("aria-expanded", open);
    document.body.classList.toggle("is-locked", open);
  };
  $$("#mobileMenu a").forEach(function (a) {
    a.onclick = function () { mobileMenu.classList.remove("is-open"); mobileMenu.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); document.body.classList.remove("is-locked"); };
  });

  /* ============ HIDE NAV ON SCROLL DOWN ============ */
  var nav = $("#siteNav"), lastY = 0;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (y > lastY && y > 200) nav.classList.add("is-hidden"); else nav.classList.remove("is-hidden");
    lastY = y;
  }, { passive: true });

  /* ============ CANVAS EQUALIZER (hero + studio) ============ */
  function Equalizer(canvas, opts) {
    if (!canvas) return;
    var ctx = canvas.getContext("2d"), raf = null, t = 0, running = false;
    opts = opts || {};
    var bars = opts.bars || 48, color = opts.color || "#3155E7", accent = opts.accent || "#D9F05A";
    function size() {
      var r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, r.width * dpr); canvas.height = Math.max(1, r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      var bw = w / bars;
      for (var i = 0; i < bars; i++) {
        var phase = i * 0.5 + t;
        var amp = (Math.sin(phase) * 0.5 + 0.5) * (Math.sin(phase * 0.33 + 1) * 0.5 + 0.5);
        var bh = Math.max(2, amp * h * 0.7);
        ctx.fillStyle = (i % 7 === 0) ? accent : color;
        ctx.globalAlpha = 0.35 + amp * 0.5;
        ctx.fillRect(i * bw + bw * 0.2, (h - bh) / 2, bw * 0.6, bh);
      }
      ctx.globalAlpha = 1;
      t += 0.045;
      raf = requestAnimationFrame(draw);
    }
    function start() { if (running || REDUCE) return; running = true; size(); draw(); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); }
    window.addEventListener("resize", function () { if (running) size(); }, { passive: true });
    // pause when off-screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) start(); else stop(); });
      }, { threshold: 0.01 }).observe(canvas);
    } else { start(); }
    return { start: start, stop: stop };
  }
  Equalizer($("#heroEq"), { bars: 56, color: "#2b3f9e", accent: "#D9F05A" });
  Equalizer($("#studioEq"), { bars: 40, color: "#3155E7", accent: "#17191D" });

  /* ============ GSAP SCROLL-TELLING ============ */
  function initGSAP() {
    if (REDUCE || !window.gsap) { document.body.classList.add("is-ready"); return; }
    gsap.registerPlugin(ScrollTrigger);
    document.body.classList.add("is-ready");

    // hero headline clip-reveal
    gsap.set(".hero__title .line>span", { yPercent: 110 });
    gsap.to(".hero__title .line>span", { yPercent: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.15 });
    gsap.from(".hero__kicker, .hero__aside", { y: 24, opacity: 0, duration: 0.8, ease: "power2.out", stagger: 0.12, delay: 0.5 });
    gsap.from(".hero__guitar", { x: 80, opacity: 0, duration: 1.2, ease: "power3.out", delay: 0.3 });

    // parallax on hero guitar
    gsap.to(".hero__guitar", {
      yPercent: 18, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    // generic section reveals
    $$(".band-head, .cat, .product, .sound__panel, .why-grid article, .ess-grid li, .faq-list details, .studio__inner, .inq-form")
      .forEach(function (el) {
        gsap.from(el, {
          y: 34, opacity: 0, duration: 0.7, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 86%", once: true }
        });
      });

    // final headline
    gsap.set(".final__title .line>span", { yPercent: 110 });
    gsap.to(".final__title .line>span", {
      yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.1,
      scrollTrigger: { trigger: ".final", start: "top 80%", once: true }
    });
  }

  /* ============ INIT ============ */
  renderCart();
  if (document.readyState === "complete") initGSAP();
  else window.addEventListener("load", initGSAP);
})();
