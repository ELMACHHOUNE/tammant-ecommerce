"use strict";
const $ = (s) => document.querySelector(s);
const read = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem("tammant-" + k)) ?? f;
  } catch {
    return f;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem("tammant-" + k, JSON.stringify(v));
  } catch {}
};
let lang = read("lang", "en");
if (!["en", "fr", "ar"].includes(lang)) lang = "en";
let cart = read("cart", {}),
  wish = read("wish", []);
if (!cart || typeof cart !== "object" || Array.isArray(cart)) cart = {};
if (!Array.isArray(wish)) wish = [];
cart = Object.fromEntries(
  Object.entries(cart).filter(
    ([id, q]) =>
      products.some((p) => p.id === +id) &&
      Number.isInteger(q) &&
      q > 0 &&
      q <= 99,
  ),
);
wish = wish.filter((id) => products.some((p) => p.id === id));
let category = "all",
  query = "",
  sort = "",
  maxPrice = "",
  panelMode = "",
  toastTimer;
const page = location.pathname.split("/").pop().replace(".html", "") || "index";
const idx = () => ["en", "fr", "ar"].indexOf(lang);
const t = (k) => words[k]?.[idx()] || k;
const tr = (a) => a[idx()];
const catName = (c) => tr(categories.find((x) => x[0] === c).slice(1));
const money = (n) =>
  new Intl.NumberFormat({ en: "en-MA", fr: "fr-MA", ar: "ar-MA" }[lang], {
    style: "currency",
    currency: "MAD",
    maximumFractionDigits: 0,
  }).format(n);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const btn = (key, href, extra = "") =>
  `<a class="btn ${extra}" href="${href}">${t(key)} <span aria-hidden="true">${lang === "ar" ? "←" : "→"}</span></a>`;
const heading = (title, desc = "") =>
  `<div class="heading"><h2>${t(title)}</h2>${desc ? `<p>${t(desc)}</p>` : ""}</div>`;
const section = (body, cls = "") =>
  `<section class="section ${cls}"><div class="wrap">${body}</div></section>`;
const head = (k) =>
  `<div class="pagehead"><div class="wrap"><h1>${t(k)}</h1></div></div>`;
const weight = (p) =>
  `${p.weight >= 1000 ? p.weight / 1000 : p.weight} ${lang === "ar" ? (p.weight >= 1000 ? "كغ" : "غ") : p.weight >= 1000 ? "kg" : "g"}`;
function card(p) {
  return `<article class="product"><div class="picture"><a href="product.html?id=${p.id}"><img src="${p.image}" width="500" height="500" loading="lazy" alt="${esc(tr(p.name))}"></a>${p.badge ? `<span class="badge">${t(p.badge)}</span>` : ""}<button class="heart ${wish.includes(p.id) ? "selected" : ""}" data-wish="${p.id}" aria-label="${t("wishlist")}" aria-pressed="${wish.includes(p.id)}">${wish.includes(p.id) ? "♥" : "♡"}</button></div><div class="productbody"><span class="muted">${catName(p.category)} · ${weight(p)}</span><h3><a href="product.html?id=${p.id}">${tr(p.name)}</a></h3><p class="price">${money(p.price)}</p><button class="btn gold" data-add="${p.id}">${t("add")}</button><button class="quick" data-quick="${p.id}">${t("quick")}</button></div></article>`;
}
function filters() {
  return `<div class="filters">${["all", ...categories.map((c) => c[0])].map((c) => `<button class="chip ${category === c ? "active" : ""}" data-cat="${c}" aria-pressed="${category === c}">${c === "all" ? t("all") : catName(c)}</button>`).join("")}</div>`;
}
function productArea(full = false) {
  return `<div id="productArea">${full ? `<div class="shopbar"><input id="shopSearch" aria-label="${t("search")}" placeholder="${t("search")}" value="${esc(query)}"><select id="sort" aria-label="${t("sort")}"><option value="">${t("sort")}</option>${["low", "high", "az"].map((s) => `<option value="${s}" ${sort === s ? "selected" : ""}>${t(s)}</option>`).join("")}</select><input id="maxPrice" type="number" min="0" placeholder="${t("max")}" aria-label="${t("max")}" value="${esc(maxPrice)}"><button class="chip" id="reset">${t("reset")}</button></div>` : ""}<div id="filterList">${filters()}</div><div class="productgrid" id="productGrid"></div><p class="demo">${t("demo")}</p></div>`;
}
function filtered() {
  let q = query.trim().toLocaleLowerCase();
  let list = products.filter(
    (p) =>
      (category === "all" || category === p.category) &&
      (!q ||
        [
          ...p.name,
          ...p.description,
          ...categories.find((c) => c[0] === p.category),
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(q)) &&
      (maxPrice === "" || p.price <= Number(maxPrice)),
  );
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "az")
    list.sort((a, b) => tr(a.name).localeCompare(tr(b.name), lang));
  return list;
}
function refreshProducts() {
  if ($("#productGrid"))
    $("#productGrid").innerHTML =
      filtered().map(card).join("") || `<p class="empty">${t("empty")}</p>`;
  if ($("#filterList")) $("#filterList").innerHTML = filters();
}
function aboutBlock() {
  return `<div class="split"><img src="assets/images/story.svg" width="700" height="520" loading="lazy" alt=""><div><p class="eyebrow">${t("story")}</p><h2>${t("fromNature")}</h2><p class="muted">${t("aboutDesc")}</p>${page === "about" ? "" : btn("learn", "about.html")}</div></div>`;
}
function journey() {
  return section(
    heading("journey") +
      `<div class="steps">${["step1", "step2", "step3", "step4"].map((k, i) => `<div class="step"><b>${String(i + 1).padStart(2, "0")}</b><p>${t(k)}</p></div>`).join("")}</div>`,
    "soft",
  );
}
function why() {
  return section(
    heading("why") +
      `<div class="categorygrid">${["natural", "harvest", "quality", "responsible", "selected", "satisfaction"].map((k, i) => `<div class="step"><b>${["✿", "⬡", "◇", "♧", "✓", "♡"][i]}</b><p>${t(k)}</p></div>`).join("")}</div>`,
  );
}
function home() {
  return `<section class="hero"><div class="hero-pattern" aria-hidden="true"></div><div class="wrap"><div class="hero-copy"><p class="eyebrow"><span aria-hidden="true">✦</span> ${t("pure")}</p><h1>${t("hero1")}<br><em>${t("hero2")}</em></h1><p>${t("heroDesc")}</p><div class="hero-meta"><span><b>100%</b> ${t("natural")}</span><span><b>12</b> ${t("harvest")}</span></div><div class="actions">${btn("shopNow", "shop.html", "gold")}${btn("story", "about.html", "outline")}</div></div><div class="hero-visual"><span class="hero-sun" aria-hidden="true"></span><div class="hero-frame"><img class="hero-art" src="assets/images/hero.svg" width="700" height="720" alt="${esc(t("heroImageAlt") || "Moroccan honey jar")}"></div><div class="origin-seal"><span>ORIGIN</span><strong>MA<br>•</strong><small>MOROCCO</small></div><div class="hero-caption"><span>✦</span><div><small>FROM THE WILD</small><strong>Beldi Honey</strong></div></div></div></div></section><div class="benefits"><div class="wrap">${["natural", "harvest", "delivery", "quality"].map((k, i) => `<div><b aria-hidden="true">${["✿", "⬡", "↗", "◇"][i]}</b>${t(k)}</div>`).join("")}</div></div><section id="categories" class="section"><div class="wrap">${heading("collection", "collectionDesc")}<div class="categorygrid">${categories.map((c) => `<a class="category" href="shop.html?category=${c[0]}"><img src="assets/images/${c[0]}.svg" alt="" width="500" height="500" loading="lazy"><strong>${catName(c[0])}</strong><span>${t("explore")} ↗</span></a>`).join("")}</div></div></section>${section(heading("best", "bestDesc") + productArea() + `<div class="center">${btn("viewAll", "shop.html", "outline")}</div>`, "soft")}${section(`<div class="promo split"><div><p class="eyebrow" style="color:#f5c451">TAMMANT COLLECTION</p><h2>${t("promo")}</h2><p>${t("promoDesc")}</p>${btn("shopNow", "shop.html?category=gift", "gold")}</div><img src="assets/images/gift.svg" alt="" width="500" height="500" loading="lazy"></div>`)}${section(aboutBlock())}${journey()}${why()}${section(heading("reviews") + `<div class="reviewgrid">${["review1", "review2", "review3"].map((k) => `<article class="review"><div class="stars">★★★★★</div><p>${t(k)}</p></article>`).join("")}</div><p class="demo">${t("sample")}</p>`, "soft")}<section id="faq" class="section"><div class="wrap">${heading("faq")}<div class="faq">${[1, 2, 3, 4, 5].map((i) => `<details><summary>${t("q" + i)}</summary><p>${t("a" + i)}</p></details>`).join("")}</div></div></section><section class="newsletter"><div class="wrap"><h2>${t("newsletter")}</h2><p>${t("newsDesc")}</p><form id="newsletterForm"><input type="email" required aria-label="Email"><button class="btn" type="submit">${t("subscribe")}</button></form></div></section>`;
}
function detail(p) {
  return `<div class="split"><img src="${p.image}" width="500" height="500" alt="${tr(p.name)}"><div><p class="eyebrow">${catName(p.category)}</p><h2>${tr(p.name)}</h2><p>${tr(p.description)}</p><p>${weight(p)}</p><p class="price">${money(p.price)}</p><p class="muted">${t("storage")}</p><label class="field">${t("quantity")}<input id="detailQty" type="number" min="1" max="99" value="1"></label><div class="actions"><button class="btn gold" data-detail-add="${p.id}">${t("add")}</button><button class="btn outline" data-wish="${p.id}">${wish.includes(p.id) ? "♥" : "♡"} ${t("wishlist")}</button></div></div></div>`;
}
function totals() {
  let sub = Object.entries(cart).reduce(
    (sum, [id, q]) =>
      sum + (products.find((p) => p.id === +id)?.price || 0) * q,
    0,
  );
  let ship = sub === 0 || sub >= config.freeShipping ? 0 : config.shipping;
  return { sub, ship, total: sub + ship };
}
function summary() {
  let { sub, ship, total } = totals();
  return `<div class="line"><span>${t("subtotal")}</span><strong>${money(sub)}</strong></div><div class="line"><span>${t("shipping")}</span><strong>${money(ship)}</strong></div><div class="line"><strong>${t("total")}</strong><strong>${money(total)}</strong></div>`;
}
function field(k, type = "text", required = true) {
  return `<label class="field">${t(k)}<input name="${k}" type="${type}" ${required ? "required" : ""}></label>`;
}
function checkout() {
  return (
    head("checkout") +
    section(
      Object.keys(cart).length
        ? `<div class="checkoutgrid"><form id="checkoutForm" class="formgrid">${field("name")}${field("email", "email")}${field("phone", "tel")}${field("city")}${field("address")}${field("postal", "text", false)}<label class="field wide">${t("notes")}<textarea name="notes" rows="3"></textarea></label><label class="field wide">${t("payment")}<select><option>${t("cod")}</option></select></label><button class="btn gold wide">${t("confirm")}</button><p class="demo wide">${t("demoOrder")}</p></form><aside class="summary"><h3>${t("summary")}</h3>${Object.entries(
            cart,
          )
            .map(([id, q]) => {
              let p = products.find((p) => p.id === +id);
              return `<div class="line"><span>${tr(p.name)} × ${q}</span><span>${money(p.price * q)}</span></div>`;
            })
            .join("")}${summary()}</aside></div>`
        : `<div class="center"><p>${t("empty")}</p>${btn("continue", "shop.html")}</div>`,
    )
  );
}
function render() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("#language").value = lang;
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = t(el.dataset.t)));
  for (const [id, k] of Object.entries({
    menu: "menu",
    language: "language",
    searchOpen: "search",
    wishOpen: "wishlist",
    cartOpen: "cart",
    closePanel: "close",
    top: "backtop",
  }))
    $("#" + id).setAttribute("aria-label", t(k));
  $("#year").textContent = new Date().getFullYear();
  let html;
  if (page === "shop") html = head("shop") + section(productArea(true));
  else if (page === "about")
    html = head("about") + section(aboutBlock()) + journey() + why();
  else if (page === "contact")
    html =
      head("contact") +
      section(
        `<div class="split"><div><h2>${t("contact")}</h2><p>${t("demoContact")}</p><p>${t("contactDesc")}</p></div><form id="contactForm" class="formgrid">${field("name")}${field("email", "email")}<label class="field wide">${t("message")}<textarea required rows="5"></textarea></label><button class="btn wide">${t("send")}</button></form></div>`,
      );
  else if (page === "checkout") html = checkout();
  else if (page === "product") {
    let p = products.find(
      (p) => p.id === Number(new URLSearchParams(location.search).get("id")),
    );
    html = p
      ? section(detail(p)) +
        section(
          heading("collection") +
            `<div class="productgrid">${products
              .filter((x) => x.id !== p.id)
              .slice(0, 4)
              .map(card)
              .join("")}</div>`,
          "soft",
        )
      : section(`<p>${t("empty")}</p>${btn("shop", "shop.html")}`);
  } else html = home();
  $("#main").innerHTML = html;
  refreshProducts();
  counts();
  document.title = `Tammant — ${page === "index" ? t("hero2") : t(page)}`;
}
function counts() {
  $("#cartCount").textContent = Object.values(cart).reduce((s, q) => s + q, 0);
  $("#wishCount").textContent = wish.length;
}
function notify(msg) {
  $("#toast").textContent = msg;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2500);
}
function add(id, q = 1) {
  if (!products.some((p) => p.id === id)) return;
  cart[id] = Math.min(99, (cart[id] || 0) + Math.max(1, Math.floor(q) || 1));
  save("cart", cart);
  counts();
  notify(t("added"));
  if (panelMode === "cart") showPanel("cart");
  if (page === "checkout") render();
}
function showPanel(mode, id) {
  panelMode = mode;
  let panel = $("#panel");
  panel.classList.toggle("drawer", ["cart", "wishlist"].includes(mode));
  $("#panelTitle").textContent = t(mode === "quick" ? "quick" : mode);
  let body = $("#panelBody");
  if (mode === "cart") {
    let { sub } = totals();
    body.innerHTML = Object.keys(cart).length
      ? `<p>${sub >= config.freeShipping ? t("free") : money(config.freeShipping - sub) + " · " + t("remaining")}</p><div class="progress"><span style="width:${Math.min(100, (sub / config.freeShipping) * 100)}%"></span></div>${Object.entries(
          cart,
        )
          .map(([id, q]) => {
            let p = products.find((p) => p.id === +id);
            return `<div class="cartrow"><img src="${p.image}" alt=""><div><strong>${tr(p.name)}</strong><div>${money(p.price * q)}</div><div class="qty"><button data-qty="${id}" data-delta="-1" aria-label="−">−</button>${q}<button data-qty="${id}" data-delta="1" aria-label="+">+</button></div></div><button class="remove" data-remove="${id}">${t("remove")}</button></div>`;
          })
          .join(
            "",
          )}${summary()}<div class="actions">${btn("checkout", "checkout.html", "gold")}</div>`
      : `<p class="empty">${t("empty")}</p><button class="btn" data-close>${t("continue")}</button>`;
  } else if (mode === "wishlist")
    body.innerHTML = wish.length
      ? wish
          .map((id) => {
            let p = products.find((p) => p.id === id);
            return `<div class="cartrow"><img src="${p.image}" alt=""><div><strong>${tr(p.name)}</strong><p>${money(p.price)}</p><button class="btn gold" data-add="${id}">${t("add")}</button></div><button class="remove" data-wish="${id}">${t("remove")}</button></div>`;
          })
          .join("")
      : `<p class="empty">${t("empty")}</p>`;
  else if (mode === "quick") {
    let p = products.find((p) => p.id === id);
    body.innerHTML = detail(p);
  } else {
    body.innerHTML = `<input id="panelSearch" style="width:100%" placeholder="${t("search")}" aria-label="${t("search")}"><div id="searchResults"></div>`;
    searchResults("");
  }
  if (!panel.open) panel.showModal();
}
function searchResults(q) {
  $("#searchResults").innerHTML =
    products
      .filter((p) =>
        [...p.name, ...p.description]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
      )
      .map(
        (p) =>
          `<a class="cartrow" href="product.html?id=${p.id}"><img src="${p.image}" alt=""><strong>${tr(p.name)}</strong><span>${money(p.price)}</span></a>`,
      )
      .join("") || `<p class="empty">${t("empty")}</p>`;
}
const initialCat = new URLSearchParams(location.search).get("category");
if (categories.some((c) => c[0] === initialCat)) category = initialCat;
$("#language").addEventListener("change", (e) => {
  lang = e.target.value;
  save("lang", lang);
  render();
});
$("#menu").onclick = () => {
  let open = $("#links").classList.toggle("open");
  $("#menu").setAttribute("aria-expanded", open);
};
$("#links").onclick = () => {
  $("#links").classList.remove("open");
  $("#menu").setAttribute("aria-expanded", "false");
};
$("#searchOpen").onclick = () => showPanel("search");
$("#cartOpen").onclick = () => showPanel("cart");
$("#wishOpen").onclick = () => showPanel("wishlist");
$("#closePanel").onclick = () => $("#panel").close();
$("#panel").addEventListener("close", () => {
  panelMode = "";
});
$("#panel").addEventListener("click", (e) => {
  if (e.target === $("#panel")) {
    let r = $("#panel").getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      $("#panel").close();
  }
});
$("#top").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  let d = b.dataset;
  if (d.add) add(+d.add);
  if (d.detailAdd) {
    let input = b.closest(".split").querySelector("#detailQty");
    if (input.reportValidity()) add(+d.detailAdd, Number(input.value));
  }
  if (d.wish) {
    let id = +d.wish;
    wish = wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id];
    save("wish", wish);
    counts();
    refreshProducts();
    document.querySelectorAll(`[data-wish="${id}"]`).forEach((el) => {
      if (el.classList.contains("heart")) {
        el.classList.toggle("selected", wish.includes(id));
        el.textContent = wish.includes(id) ? "♥" : "♡";
        el.setAttribute("aria-pressed", wish.includes(id));
      } else if (panelMode !== "wishlist")
        el.textContent = (wish.includes(id) ? "♥" : "♡") + " " + t("wishlist");
    });
    if (panelMode === "wishlist") showPanel("wishlist");
    notify(t("wishSaved"));
  }
  if (d.quick) showPanel("quick", +d.quick);
  if (d.cat) {
    category = d.cat;
    refreshProducts();
  }
  if (d.qty) {
    let id = +d.qty;
    cart[id] = Math.min(99, cart[id] + Number(d.delta));
    if (cart[id] <= 0) delete cart[id];
    save("cart", cart);
    counts();
    showPanel("cart");
    if (page === "checkout") render();
  }
  if (d.remove) {
    delete cart[d.remove];
    save("cart", cart);
    counts();
    showPanel("cart");
    if (page === "checkout") render();
  }
  if ("close" in d) $("#panel").close();
  if (b.id === "reset") {
    category = "all";
    query = "";
    sort = "";
    maxPrice = "";
    render();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "shopSearch") {
    query = e.target.value;
    refreshProducts();
  }
  if (e.target.id === "maxPrice") {
    maxPrice = e.target.value;
    refreshProducts();
  }
  if (e.target.id === "panelSearch") searchResults(e.target.value);
});
document.addEventListener("change", (e) => {
  if (e.target.id === "sort") {
    sort = e.target.value;
    refreshProducts();
  }
});
document.addEventListener(
  "toggle",
  (e) => {
    if (e.target.matches(".faq details") && e.target.open)
      document.querySelectorAll(".faq details").forEach((d) => {
        if (d !== e.target) d.open = false;
      });
  },
  true,
);
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "checkoutForm") {
    let ref = "TAM-" + Date.now().toString(36).toUpperCase();
    cart = {};
    save("cart", cart);
    counts();
    $("#main").innerHTML = section(
      `<div class="center"><h2>${t("orderDone")}</h2><p>${ref}</p><p>${t("demoOrder")}</p>${btn("continue", "shop.html")}</div>`,
    );
  } else if (["newsletter", "contactForm"].includes(e.target.id)) {
    e.target.reset();
    notify(t("saved"));
  }
});
render();
