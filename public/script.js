(async () => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t = "") => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  /* ---------- conteúdo: vem do painel (/api); se não houver, usa dados.js ---------- */
  let C = { perfil: PERFIL, pensamentos: PENSAMENTOS, arquivos: ARQUIVOS, livros: LIVROS, filmes: FILMES };
  try {
    const r = await fetch("/api/conteudo", { cache: "no-store" });
    if (r.ok) {
      const d = await r.json();
      if (d && d.perfil) C = d;
    }
  } catch { /* aberto localmente, sem servidor: segue com dados.js */ }
  const lista = k => Array.isArray(C[k]) ? C[k] : [];

  /* ---------- textos fixos (editáveis no painel, aba "Textos") ---------- */
  const PADRAO_TEXTOS = typeof TEXTOS === "object" ? TEXTOS : {};
  const T = k => {
    const v = C.textos && typeof C.textos[k] === "string" ? C.textos[k].trim() : "";
    return v || PADRAO_TEXTOS[k] || "";
  };
  // formatação simples: **negrito** e [texto](link)
  const formata = t => esc(t)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, url) => {
      if (!/^(https?:|tel:|mailto:)/i.test(url)) return txt;
      const fora = /^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : "";
      return `<a href="${url}"${fora}>${txt}</a>`;
    })
    .replace(/\n/g, "<br>");
  document.querySelectorAll("[data-texto]").forEach(el => {
    const v = T(el.dataset.texto);
    if (v) el.innerHTML = formata(v);
  });
  document.querySelectorAll("[data-texto-ph]").forEach(el => {
    const v = T(el.dataset.textoPh);
    if (v) el.placeholder = v;
  });
  document.querySelectorAll("[data-texto-valor]").forEach(el => {
    const v = T(el.dataset.textoValor);
    if (v) el.value = v;
  });

  /* ---------- perfil ---------- */
  const P = C.perfil || {};
  $("#nome").textContent = P.nome || "";
  $("#subtitulo").textContent = P.subtitulo || "";
  $("#bio").textContent = P.bio || "";
  if (P.instagram) $("#instaLink").href = P.instagram; else $("#instaLink").hidden = true;
  if (P.email) {
    const e = $("#emailLink");
    e.href = "mailto:" + P.email;
    e.hidden = false;
  }
  // foto: tenta o caminho informado e, se falhar, as extensões mais comuns
  const foto = $("#foto");
  const candidatas = [...new Set([P.foto, "assets/foto.jpeg", "assets/foto.jpg", "assets/foto.png", "assets/foto.webp"].filter(Boolean))];
  let fi = 0;
  foto.hidden = true;
  foto.onload = () => { foto.hidden = false; };
  foto.onerror = () => { fi++; if (fi < candidatas.length) foto.src = candidatas[fi]; };
  foto.src = candidatas[0];
  $("#ano").textContent = new Date().getFullYear();

  /* ---------- abajur (tema) ---------- */
  const body = document.body;
  const lampBtn = $("#lampSwitch");
  const aplicaLamp = v => {
    body.dataset.lamp = v;
    $('meta[name="theme-color"]').content = v === "on" ? "#2b1d16" : "#e6d8bf";
  };
  aplicaLamp(store.get("lamp") || "on");
  lampBtn.addEventListener("click", () => {
    aplicaLamp(body.dataset.lamp === "on" ? "off" : "on");
    store.set("lamp", body.dataset.lamp);
    lampBtn.classList.remove("pull"); void lampBtn.offsetWidth; lampBtn.classList.add("pull");
  });
  window.addEventListener("pointermove", e => {
    body.style.setProperty("--mx", e.clientX + "px");
    body.style.setProperty("--my", e.clientY + "px");
  }, { passive: true });

  /* ---------- pensamento do dia (altura fixa: nada se mexe) ---------- */
  const pens = lista("pensamentos");
  const qStack = $("#quoteStack");
  if (!pens.length) $("#quoteCard").hidden = true;
  else {
    qStack.innerHTML = pens.map((p, i) => `
      <figure class="q" aria-hidden="true" data-i="${i}">
        <blockquote>“${esc(p.texto)}”</blockquote>
        <figcaption>— ${esc(p.autor)}</figcaption>
      </figure>`).join("");
    const qs = [...qStack.children];
    let qi = Math.floor(Date.now() / 86400000) % pens.length;
    const mostra = () => qs.forEach((q, i) => {
      q.classList.toggle("on", i === qi);
      q.setAttribute("aria-hidden", i !== qi);
    });
    mostra();
    $("#quoteNext").hidden = pens.length < 2;
    $("#quoteNext").addEventListener("click", () => { qi = (qi + 1) % pens.length; mostra(); });
  }

  /* ---------- compartilhar ---------- */
  const toast = msg => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove("show"), 2200);
  };
  $("#shareBtn").addEventListener("click", async () => {
    const data = { title: document.title, url: location.origin + location.pathname };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast("Link copiado ✓"); }
    } catch { /* cancelado */ }
  });

  /* ---------- abas ---------- */
  const tabs = [...document.querySelectorAll("#tabs [role=tab]")];
  const panels = [...document.querySelectorAll("[role=tabpanel]")];
  const openTab = (id, push = true) => {
    if (!panels.some(p => p.id === id)) id = "arquivos";
    tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.tab === id));
    panels.forEach(p => { p.hidden = p.id !== id; });
    if (id !== "respire") pararRespiracao();
    if (push) history.replaceState(null, "", "#" + id);
  };
  tabs.forEach(t => t.addEventListener("click", () => {
    openTab(t.dataset.tab);
    const alvo = $("main").offsetTop - $("#tabs").offsetHeight;
    if (window.scrollY > alvo) window.scrollTo({ top: alvo, behavior: "smooth" });
  }));

  /* ---------- chips de filtro ---------- */
  const makeChips = (el, values, onChange) => {
    const all = ["Todos", ...new Set(values.filter(Boolean))];
    if (all.length < 3) { el.innerHTML = ""; return; }
    el.innerHTML = all.map((v, i) => `<button class="chip" aria-pressed="${i === 0}">${esc(v)}</button>`).join("");
    el.addEventListener("click", e => {
      const b = e.target.closest(".chip");
      if (!b) return;
      el.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === b));
      onChange(b.textContent === "Todos" ? null : b.textContent);
    });
  };
  const reanima = el => { el.classList.remove("stagger"); void el.offsetWidth; el.classList.add("stagger"); };

  /* ---------- arquivos ---------- */
  const ARQ = lista("arquivos");
  let temaArq = null;
  const renderArquivos = () => {
    const q = $("#searchArquivos").value.trim().toLowerCase();
    const itens = ARQ.filter(a =>
      (!temaArq || a.tema === temaArq) &&
      (!q || [a.titulo, a.autor, a.descricao, a.tema, a.tipo].join(" ").toLowerCase().includes(q))
    );
    $("#listaArquivos").innerHTML = itens.map((a, i) => {
      const soon = !a.link;
      const tag = soon ? "div" : "a";
      const attrs = soon ? "" : `href="${esc(a.link)}" target="_blank" rel="noopener"`;
      return `<${tag} class="file${soon ? " soon" : ""}" data-tipo="${esc(a.tipo || "Arquivo")}" style="--i:${i}" ${attrs}>
        ${a.tema ? `<span class="tema">${esc(a.tema)}</span>` : ""}
        <h3>${esc(a.titulo)}</h3>
        ${a.autor ? `<p class="autor">${esc(a.autor)}</p>` : ""}
        <p class="desc">${esc(a.descricao)}</p>
        <span class="acao">${esc(soon ? T("arquivosEmBreve") : T("arquivosAbrir"))}</span>
      </${tag}>`;
    }).join("");
    reanima($("#listaArquivos"));
    $("#emptyArquivos").hidden = itens.length > 0;
  };
  makeChips($("#chipsArquivos"), ARQ.map(a => a.tema), t => { temaArq = t; renderArquivos(); });
  $("#searchArquivos").addEventListener("input", renderArquivos);
  renderArquivos();

  /* ---------- estante ---------- */
  const LIV = lista("livros");
  const shelf = $("#shelf");
  const bookOpen = $("#bookOpen");
  shelf.innerHTML = LIV.map((l, i) => {
    const h = 190 + ((i * 37) % 45);
    const w = 40 + ((i * 13) % 18);
    return `<button class="spine" style="--c:${esc(l.cor || "#7a3b2e")};--h:${h}px;--w:${w}px" data-i="${i}" aria-pressed="false" title="${esc(l.titulo)}">
      <span>${esc(l.titulo)}</span>
    </button>`;
  }).join("");
  if (!LIV.length) bookOpen.innerHTML = `<p class="book-hint">a estante está sendo arrumada…</p>`;
  shelf.addEventListener("click", e => {
    const s = e.target.closest(".spine");
    if (!s) return;
    const l = LIV[+s.dataset.i];
    shelf.querySelectorAll(".spine").forEach(x => x.setAttribute("aria-pressed", x === s));
    bookOpen.style.setProperty("--bc", l.cor || "#7a3b2e");
    bookOpen.innerHTML = `
      ${l.tema ? `<span class="tema">${esc(l.tema)}</span>` : ""}
      <h3>${esc(l.titulo)}</h3>
      <p class="autor">${esc(l.autor)}</p>
      <p class="nota">${esc(l.nota)}</p>
      ${l.link ? `<p><a class="book-link" href="${esc(l.link)}" target="_blank" rel="noopener">${esc(T("estanteLink"))}</a></p>` : ""}
      <p class="assinatura">${esc(T("estanteAssinatura"))}</p>`;
    bookOpen.classList.remove("flip"); void bookOpen.offsetWidth; bookOpen.classList.add("flip");
  });

  /* ---------- cinema ---------- */
  const FIL = lista("filmes");
  let fmt = null;
  const renderFilmes = () => {
    const itens = FIL.filter(f => !fmt || f.formato === fmt);
    $("#listaFilmes").innerHTML = itens.map((f, i) => `
      <article class="ticket" data-formato="${esc(f.formato)}" style="--i:${i}">
        <div class="stub"><span class="ano">${esc(f.ano)}</span><span class="fmt">${esc(f.formato)}</span></div>
        <div class="body">
          ${f.lente ? `<span class="lente">lente: ${esc(f.lente)}</span>` : ""}
          <h3>${esc(f.titulo)}</h3>
          <p>${esc(f.nota)}</p>
          ${f.onde ? `<p class="onde">onde assistir: ${esc(f.onde)}</p>` : ""}
        </div>
      </article>`).join("");
    reanima($("#listaFilmes"));
  };
  makeChips($("#chipsFilmes"), FIL.map(f => f.formato), f => { fmt = f; renderFilmes(); });
  renderFilmes();

  /* ---------- respiração guiada 4 · 4 · 6 (animada quadro a quadro) ---------- */
  const core = $("#breathCore"), bar = $("#breathBar");
  const lbl = $("#breathLabel"), secs = $("#breathSecs"), cnt = $("#breathCount"), btn = $("#breathBtn");
  const FASES = [
    { nome: "inspire", dur: 4, de: .42, ate: 1 },
    { nome: "segure", dur: 4, de: 1, ate: 1 },
    { nome: "solte devagar", dur: 6, de: 1, ate: .42 },
  ];
  const CICLO = FASES.reduce((s, f) => s + f.dur, 0);
  const CICLOS = 4;
  const suave = t => .5 - Math.cos(Math.PI * t) / 2; // entra e sai devagar, como a respiração
  let raf = 0, inicio = 0;

  function quadro(agora) {
    const t = (agora - inicio) / 1000;
    if (t >= CICLO * CICLOS) return pararRespiracao("que bom que você ficou 🌱");
    const ciclo = Math.floor(t / CICLO);
    let r = t - ciclo * CICLO, fase = FASES[0];
    for (const f of FASES) { if (r < f.dur) { fase = f; break; } r -= f.dur; }
    const p = r / fase.dur;
    core.style.transform = `scale(${fase.de + (fase.ate - fase.de) * suave(p)})`;
    bar.style.strokeDashoffset = 100 - p * 100;
    lbl.textContent = fase.nome;
    secs.textContent = Math.ceil(fase.dur - r);
    cnt.textContent = `respiração ${ciclo + 1} de ${CICLOS}`;
    raf = requestAnimationFrame(quadro);
  }
  function iniciarRespiracao() {
    cancelAnimationFrame(raf);
    btn.textContent = "parar";
    btn.dataset.on = "1";
    inicio = performance.now();
    raf = requestAnimationFrame(quadro);
  }
  function pararRespiracao(msg = "toque para começar") {
    cancelAnimationFrame(raf);
    core.style.transform = "";
    bar.style.strokeDashoffset = 100;
    lbl.textContent = msg;
    secs.textContent = "";
    cnt.textContent = "4 respirações · cerca de 1 minuto";
    btn.textContent = btn.dataset.on ? "de novo" : "começar";
    btn.dataset.on = "";
  }
  const alterna = () => (btn.dataset.on ? pararRespiracao() : iniciarRespiracao());
  btn.addEventListener("click", alterna);
  $("#breathStage").addEventListener("click", alterna);

  /* ---------- caixinha de perguntas ---------- */
  const form = $("#mailForm"), status = $("#mailStatus");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(form);
    const texto = String(fd.get("texto") || "").trim();
    status.classList.remove("erro");
    if (texto.length < 3) { status.textContent = "escreva sua mensagem primeiro 🙂"; status.classList.add("erro"); return; }
    const enviar = form.querySelector(".send-btn");
    enviar.disabled = true;
    status.textContent = "enviando…";
    try {
      const r = await fetch("/api/mensagem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ texto, tipo: fd.get("tipo"), nome: fd.get("nome"), site: fd.get("site") }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || "falha");
      form.reset();
      status.textContent = T("caixaSucesso");
    } catch (err) {
      status.textContent = "não consegui enviar agora. Tente de novo em instantes.";
      status.classList.add("erro");
    } finally { enviar.disabled = false; }
  });

  // links diretos, ex.: seusite.com/#estante (bom para stories)
  openTab(location.hash.slice(1) || "arquivos", false);
  window.addEventListener("hashchange", () => openTab(location.hash.slice(1), false));

  /* ---------- revelar ao rolar ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: .1 });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = i * 90 + "ms";
    io.observe(el);
  });
})();
