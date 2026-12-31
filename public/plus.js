(() => {
  const get = (k) => {
    try {
      return JSON.parse(localStorage.getItem("pv3" + k)) || {};
    } catch {
      return {};
    }
  };
  const save = (k, v) => localStorage.setItem("pv3" + k, JSON.stringify(v));
  window.storePV = { get, save };
  const header = document.querySelector(".site-header");
  if (!header) return;
  header.insertAdjacentHTML(
    "afterend",
    '<div class="pvbar"><a href="portal.html#partner">Partner with ProtoVox ↗</a><a href="portal.html#search">Search</a><a href="portal.html#programmes">Programmes</a><a href="portal.html#account">Student portal</a><a href="portal.html#saved">Saved</a><a href="portal.html#cart" id="bag"></a></div>',
  );
  function count() {
    document.querySelector("#bag").textContent =
      "Cart (" + Object.values(get("bag")).reduce((a, b) => a + b, 0) + ")";
  }
  count();
  addEventListener("pageshow", count);
  const id = new URLSearchParams(location.search).get("id");
  if (!id || !document.querySelector("#buyKit")) return;
  save("recent", { ...get("recent"), [id]: Date.now() });
  document
    .querySelector("#buyKit")
    .insertAdjacentHTML(
      "beforebegin",
      '<div class="pvtools"><button type="button" id="add">Add to cart</button><button type="button" id="wish"></button><a href="portal.html#inspect/' +
        encodeURIComponent(id) +
        '">Unbox in 3D · Guide & reviews ↗</a><a href="portal.html#policy">Shipping & returns</a></div>',
    );
  const wish = document.querySelector("#wish");
  function label() {
    wish.textContent = get("saved")[id] ? "♥ Saved" : "♡ Save kit";
  }
  label();
  wish.onclick = () => {
    let s = get("saved");
    if (s[id]) delete s[id];
    else s[id] = 1;
    save("saved", s);
    label();
  };
  function add() {
    const q = document.querySelector("#qty");
    if (!q.reportValidity()) return false;
    let s = get("bag");
    if ((s[id] || 0) + Number(q.value) > 10) {
      alert("Maximum 10 per kit. Adjust your cart.");
      return false;
    }
    s[id] = (s[id] || 0) + Number(q.value);
    save("bag", s);
    count();
    return true;
  }
  document.querySelector("#add").onclick = (e) => {
    if (add()) e.target.textContent = "Added ✓";
  };
  document.querySelector("#buyKit").addEventListener(
    "click",
    (e) => {
      if (!/^file:/.test(location.protocol) && window.supabase) {
        e.stopImmediatePropagation();
        if (add()) location.href = "portal.html#cart";
      }
    },
    true,
  );
})();
