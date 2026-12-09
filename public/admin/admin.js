(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t = "") => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- sessão ---------- */
  let token = sessionStorage.getItem("token") || "";
  const api = async (caminho, opts = {}) => {
    const r = await fetch("/api/" + caminho, {
      ...opts,
      headers: { ...(opts.headers || {}), ...(token ? { authorization: "Bearer " + token } : {}) },
    });
    const dados = await r.json().catch(() => ({}));
    if (r.status === 401 && caminho !== "login") { sair("Sua sessão expirou. Entre novamente."); throw new Error("sessão"); }
    if (!r.ok) throw new Error(dados.erro || "Algo deu errado (" + r.status + ")");
    return dados;
  };

  const toast = (msg, erro = false) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.toggle("erro", erro);
    t.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove("show"), erro ? 4500 : 2500);
  };

  /* ---------- conteúdo ---------- */
  const PADRAO = { perfil: PERFIL, pensamentos: PENSAMENTOS, arquivos: ARQUIVOS, livros: LIVROS, filmes: FILMES };
  let C = null;

  const publicar = async () => {
    await api("conteudo", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(C),
    });
  };

  const sugestoes = (lista, campo) => [...new Set((C[lista] || []).map(i => i[campo]).filter(Boolean))];
  const CORES = ["#7a3b2e", "#3f4a35", "#a0703a", "#4a2f2a", "#5b6b6e", "#8c4a52", "#6b5a3a", "#2f3d3a", "#3a2c3f", "#7d6a4f", "#1f3a5a", "#9a5b2c"];

  /* ---------- definição das seções ---------- */
  const SECOES = {
    arquivos: {
      nome: "Arquivos", singular: "arquivo",
      ajuda: "Fichamentos, resumos e ensaios. Envie um PDF/DOCX de até 5 MB ou cole um link (por exemplo, do Google Drive). Sem arquivo, o item aparece como \"em breve\".",
      resumo: i => [i.titulo, [i.tipo, i.tema, i.link ? "📎 com arquivo" : "em breve"].filter(Boolean).join(" · ")],
      campos: [
        { k: "titulo", rotulo: "Título", tipo: "text", obrigatorio: true },
        { k: "autor", rotulo: "Autor(a) / obra de referência", tipo: "text" },
        { k: "tipo", rotulo: "Tipo", tipo: "sugestao", opcoes: () => ["Fichamento", "Resumo", "Artigo", "Ensaio", "Mapa mental", ...sugestoes("arquivos", "tipo")] },
        { k: "tema", rotulo: "Tema (vira filtro no site)", tipo: "sugestao", opcoes: () => sugestoes("arquivos", "tema") },
        { k: "descricao", rotulo: "Descrição curta", tipo: "textarea" },
        { k: "link", rotulo: "Arquivo", tipo: "arquivo", aceita: ".pdf,.docx,application/pdf" },
      ],
    },
    livros: {
      nome: "Estante", singular: "livro",
      ajuda: "Os livros aparecem como lombadas numa prateleira. A ordem aqui é a ordem na estante.",
      resumo: i => [i.titulo, [i.autor, i.tema].filter(Boolean).join(" · ")],
      cor: i => i.cor,
      campos: [
        { k: "titulo", rotulo: "Título", tipo: "text", obrigatorio: true },
        { k: "autor", rotulo: "Autor(a)", tipo: "text" },
        { k: "tema", rotulo: "Tema", tipo: "sugestao", opcoes: () => sugestoes("livros", "tema") },
        { k: "nota", rotulo: "Por que você indica?", tipo: "textarea" },
        { k: "cor", rotulo: "Cor da lombada", tipo: "cor" },
        { k: "link", rotulo: "Onde encontrar (link opcional)", tipo: "url" },
      ],
    },
    filmes: {
      nome: "Cinema", singular: "filme ou série",
      ajuda: "Filmes, séries, documentários e animações, mostrados como ingressos de cinema.",
      resumo: i => [i.titulo, [i.formato, i.ano, i.lente].filter(Boolean).join(" · ")],
      campos: [
        { k: "titulo", rotulo: "Título", tipo: "text", obrigatorio: true },
        { k: "formato", rotulo: "Formato", tipo: "select", opcoes: () => ["Filme", "Série", "Documentário", "Animação"] },
        { k: "ano", rotulo: "Ano", tipo: "number" },
        { k: "lente", rotulo: "Lente psicológica (ex.: Luto, Vínculo, Ansiedade)", tipo: "sugestao", opcoes: () => sugestoes("filmes", "lente") },
        { k: "nota", rotulo: "Por que assistir?", tipo: "textarea" },
        { k: "onde", rotulo: "Onde assistir (opcional, ex.: Netflix)", tipo: "text" },
      ],
    },
    pensamentos: {
      nome: "Pensamentos", singular: "pensamento",
      ajuda: "Frases do cartão \"pensamento do dia\" na página inicial. Uma por dia, em rodízio.",
      resumo: i => ["“" + i.texto + "”", i.autor],
      campos: [
        { k: "texto", rotulo: "Frase", tipo: "textarea", obrigatorio: true },
        { k: "autor", rotulo: "Autor(a)", tipo: "text" },
      ],
    },
  };
  const ABAS = [["arquivos"], ["livros"], ["filmes"], ["pensamentos"], ["perfil", "Perfil"], ["textos", "Textos"], ["mensagens", "Mensagens"]];

  /* ---------- textos fixos do site (padrões em dados.js → TEXTOS) ---------- */
  const PADRAO_TEXTOS = typeof TEXTOS === "object" ? TEXTOS : {};
  const GRUPOS_TEXTOS = [
    ["Topo da página", [
      ["boasVindas", "Frase manuscrita acima do nome"],
      ["pensamentoRotulo", "Etiqueta do cartão de pensamento"],
      ["pensamentoBotao", "Botão para trocar o pensamento"],
      ["botaoInstagram", "Botão do Instagram"],
      ["botaoEmail", "Botão de e-mail"],
      ["botaoCompartilhar", "Botão de compartilhar"],
    ]],
    ["Nomes das abas", [
      ["abaArquivos", "Aba 1 (arquivos)"],
      ["abaEstante", "Aba 2 (estante)"],
      ["abaCinema", "Aba 3 (cinema)"],
      ["abaRespire", "Aba 4 (respiração)"],
    ]],
    ["Aba Arquivos", [
      ["arquivosTitulo", "Título"],
      ["arquivosDescricao", "Descrição", true],
      ["arquivosBusca", "Texto dentro da caixa de busca"],
      ["arquivosVazio", "Aviso quando a busca não encontra nada"],
      ["arquivosAbrir", "Etiqueta de arquivo disponível"],
      ["arquivosEmBreve", "Etiqueta de arquivo sem link"],
    ]],
    ["Aba Estante", [
      ["estanteTitulo", "Título"],
      ["estanteDescricao", "Descrição", true],
      ["estanteDica", "Dica antes de escolher um livro"],
      ["estanteLink", "Texto do link do livro"],
      ["estanteAssinatura", "Assinatura no fim da indicação"],
    ]],
    ["Aba Cinema", [
      ["cinemaTitulo", "Título"],
      ["cinemaDescricao", "Descrição", true],
    ]],
    ["Aba Respire", [
      ["respireTitulo", "Título"],
      ["respireDescricao", "Descrição", true],
    ]],
    ["Caixinha de perguntas", [
      ["caixaEtiqueta", "Etiqueta manuscrita"],
      ["caixaTitulo", "Título", true],
      ["caixaDescricao", "Descrição", true],
      ["caixaTipo1", "Opção 1"],
      ["caixaTipo2", "Opção 2"],
      ["caixaTipo3", "Opção 3"],
      ["caixaPlaceholder", "Texto dentro da caixa de mensagem"],
      ["caixaNome", "Texto dentro do campo de nome"],
      ["caixaBotao", "Botão de enviar"],
      ["caixaSucesso", "Mensagem depois de enviar"],
      ["caixaAviso", "Aviso abaixo do formulário", true],
    ]],
    ["Rodapé", [
      ["rodapeAjuda", "Quadro de ajuda (CVV)", true],
      ["rodapeAviso", "Aviso educativo", true],
      ["rodapeAssinatura", "Assinatura (antes do ano)"],
    ]],
  ];
  const valorTexto = k => (C.textos && C.textos[k]) || PADRAO_TEXTOS[k] || "";
  let atual = "arquivos";
  let mensagens = [];

  /* ---------- menu ---------- */
  const desenhaMenu = () => {
    $("#menu").innerHTML = ABAS.map(([id, rot]) => {
      const nome = rot || SECOES[id].nome;
      const badge = id === "mensagens" && mensagens.length ? `<span class="badge">${mensagens.length}</span>` : "";
      return `<button data-id="${id}" aria-current="${id === atual}">${esc(nome)}${badge}</button>`;
    }).join("");
  };
  $("#menu").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    atual = b.dataset.id;
    desenhaMenu();
    desenha();
  });

  /* ---------- telas ---------- */
  const desenha = () => {
    const corpo = $("#secaoCorpo");
    const add = $("#btnAdicionar");

    if (atual === "perfil") {
      $("#secaoTitulo").textContent = "Perfil";
      $("#secaoAjuda").textContent = "Foto, nome e textos do topo do site.";
      add.hidden = true;
      corpo.innerHTML = `<form class="perfil-form" id="formPerfil">
        ${campoHTML({ k: "foto", rotulo: "Foto de perfil", tipo: "imagem" }, C.perfil.foto)}
        ${campoHTML({ k: "nome", rotulo: "Nome", tipo: "text" }, C.perfil.nome)}
        ${campoHTML({ k: "subtitulo", rotulo: "Subtítulo", tipo: "text" }, C.perfil.subtitulo)}
        ${campoHTML({ k: "bio", rotulo: "Frase de apresentação", tipo: "textarea" }, C.perfil.bio)}
        ${campoHTML({ k: "instagram", rotulo: "Link do Instagram", tipo: "url" }, C.perfil.instagram)}
        ${campoHTML({ k: "email", rotulo: "E-mail de contato (opcional; vazio esconde o botão)", tipo: "email" }, C.perfil.email)}
        <button class="btn primary" type="submit">Salvar e publicar</button>
      </form>`;
      ligaUploads(corpo);
      $("#formPerfil").addEventListener("submit", async e => {
        e.preventDefault();
        const antes = C.perfil;
        C.perfil = { ...antes, ...lerCampos(e.target, ["foto", "nome", "subtitulo", "bio", "instagram", "email"]) };
        await salvarComAviso(e.submitter, () => { C.perfil = antes; });
      });
      return;
    }

    if (atual === "textos") {
      $("#secaoTitulo").textContent = "Textos do site";
      $("#secaoAjuda").innerHTML = "Títulos, descrições, botões e rodapé. Para <strong>negrito</strong>, escreva <code>**assim**</code>. Para um link, escreva <code>[texto](https://endereco)</code>. Campo vazio volta ao texto original.";
      add.hidden = true;
      corpo.innerHTML = `<form class="perfil-form textos-form" id="formTextos">
        ${GRUPOS_TEXTOS.map(([titulo, campos]) => `<fieldset class="grupo"><legend>${esc(titulo)}</legend>
          ${campos.map(([k, rot, longo]) => {
            const v = esc(valorTexto(k));
            const mudou = C.textos && C.textos[k] && C.textos[k] !== PADRAO_TEXTOS[k];
            return `<label class="campo"><span>${esc(rot)}${mudou ? ' <em class="alterado">alterado</em>' : ""}</span>
              ${longo ? `<textarea name="${k}" rows="3">${v}</textarea>` : `<input type="text" name="${k}" value="${v}" />`}
              ${mudou ? `<button type="button" class="link-btn" data-original="${k}">voltar ao original</button>` : ""}
            </label>`;
          }).join("")}
        </fieldset>`).join("")}
        <div class="salvar-fixo"><button class="btn primary" type="submit">Salvar e publicar</button></div>
      </form>`;
      const form = $("#formTextos");
      form.addEventListener("click", e => {
        const b = e.target.closest("[data-original]");
        if (!b) return;
        form.elements[b.dataset.original].value = PADRAO_TEXTOS[b.dataset.original] || "";
        toast("Texto original restaurado. Clique em salvar para publicar.");
      });
      form.addEventListener("submit", async e => {
        e.preventDefault();
        const antes = C.textos;
        const novos = {};
        for (const [k, v] of Object.entries(lerCampos(form, GRUPOS_TEXTOS.flatMap(([, cs]) => cs.map(c => c[0])))))
          if (v && v !== PADRAO_TEXTOS[k]) novos[k] = v; // guarda só o que mudou
        C.textos = novos;
        await salvarComAviso(e.submitter, () => { C.textos = antes; });
      });
      return;
    }

    if (atual === "mensagens") {
      $("#secaoTitulo").textContent = "Caixinha de perguntas";
      $("#secaoAjuda").textContent = "Mensagens anônimas enviadas pelo site. Só você vê. Apague depois de ler, se quiser.";
      add.hidden = true;
      corpo.innerHTML = mensagens.length
        ? `<div class="lista">${mensagens.map(m => `
            <article class="msg">
              <div class="msg-top">
                <span><span class="msg-tipo">${esc(m.tipo)}</span>${m.nome ? " · de " + esc(m.nome) : " · anônimo"}</span>
                <span>${new Date(m.data).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
              </div>
              <p>${esc(m.texto)}</p>
              <button class="btn small" data-copiar="${esc(m.id)}">Copiar texto</button>
              <button class="btn small danger" data-apagar="${esc(m.id)}">Apagar</button>
            </article>`).join("")}</div>`
        : `<p class="vazio">Nenhuma mensagem por enquanto. 🌱</p>`;
      return;
    }

    const S = SECOES[atual];
    $("#secaoTitulo").textContent = S.nome;
    $("#secaoAjuda").textContent = S.ajuda;
    add.hidden = false;
    add.textContent = "+ Adicionar " + S.singular;
    const itens = C[atual] || [];
    corpo.innerHTML = itens.length ? `<div class="lista">${itens.map((it, i) => {
      const [t, s] = S.resumo(it);
      return `<div class="item">
        ${S.cor ? `<span class="cor" style="background:${esc(S.cor(it) || "#7a3b2e")}"></span>` : ""}
        <div class="mover">
          <button data-subir="${i}" ${i === 0 ? "disabled" : ""} title="Mover para cima">▲</button>
          <button data-descer="${i}" ${i === itens.length - 1 ? "disabled" : ""} title="Mover para baixo">▼</button>
        </div>
        <div class="txt"><div class="t">${esc(t)}</div><div class="s">${esc(s || "")}</div></div>
        <div class="acoes">
          <button class="btn small" data-editar="${i}">Editar</button>
          <button class="btn small danger" data-excluir="${i}">Excluir</button>
        </div>
      </div>`;
    }).join("")}</div>` : `<p class="vazio">Nada aqui ainda. Clique em “+ Adicionar”.</p>`;
  };

  /* ---------- ações das listas ---------- */
  $("#secaoCorpo").addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    const lista = C[atual];

    if (d.editar !== undefined) return abrirModal(+d.editar);

    if (d.excluir !== undefined) {
      const it = lista[+d.excluir];
      if (!confirm(`Excluir “${SECOES[atual].resumo(it)[0]}”? Isso sai do site na hora.`)) return;
      const copia = [...lista];
      lista.splice(+d.excluir, 1);
      const ok = await salvarComAviso(b, () => { C[atual] = copia; }, "Excluído ✓");
      if (ok) apagarUploadSeNaoUsado(it.link);
      return;
    }

    if (d.subir !== undefined || d.descer !== undefined) {
      const i = +(d.subir ?? d.descer), j = d.subir !== undefined ? i - 1 : i + 1;
      const copia = [...lista];
      [lista[i], lista[j]] = [lista[j], lista[i]];
      desenha();
      await salvarComAviso(null, () => { C[atual] = copia; }, "Ordem atualizada ✓");
      return;
    }

    if (d.apagar) {
      if (!confirm("Apagar esta mensagem?")) return;
      try {
        await api("mensagens/" + encodeURIComponent(d.apagar), { method: "DELETE" });
        mensagens = mensagens.filter(m => m.id !== d.apagar);
        desenhaMenu(); desenha();
        toast("Mensagem apagada");
      } catch (err) { toast(err.message, true); }
      return;
    }

    if (d.copiar) {
      const m = mensagens.find(x => x.id === d.copiar);
      try { await navigator.clipboard.writeText(m.texto); toast("Copiado ✓"); } catch { toast("Não consegui copiar", true); }
    }
  });

  const salvarComAviso = async (botao, desfazer, msgOk = "Salvo e publicado ✓") => {
    if (botao) botao.disabled = true;
    try {
      await publicar();
      toast(msgOk);
      return true;
    } catch (err) {
      if (err.message !== "sessão") toast("Não foi possível salvar: " + err.message, true);
      desfazer && desfazer();
      return false;
    } finally {
      if (botao) botao.disabled = false;
      desenha();
    }
  };

  const apagarUploadSeNaoUsado = url => {
    if (!url || !url.startsWith("/api/arquivo/")) return;
    const emUso = JSON.stringify(C).includes(url);
    if (!emUso) api(url.replace("/api/", ""), { method: "DELETE" }).catch(() => {});
  };

  /* ---------- campos de formulário ---------- */
  function campoHTML(c, valor = "") {
    const v = esc(valor ?? "");
    const req = c.obrigatorio ? "required" : "";
    const rot = `<span>${esc(c.rotulo)}${c.obrigatorio ? " *" : ""}</span>`;
    switch (c.tipo) {
      case "textarea":
        return `<label class="campo">${rot}<textarea name="${c.k}" ${req}>${v}</textarea></label>`;
      case "number":
        return `<label class="campo">${rot}<input type="number" name="${c.k}" value="${v}" min="1880" max="2100" /></label>`;
      case "select":
        return `<label class="campo">${rot}<select name="${c.k}">${c.opcoes().map(o => `<option ${o === valor ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
      case "sugestao": {
        const id = "dl-" + c.k;
        return `<label class="campo">${rot}<input type="text" name="${c.k}" value="${v}" list="${id}" autocomplete="off" />
          <datalist id="${id}">${[...new Set(c.opcoes())].map(o => `<option value="${esc(o)}">`).join("")}</datalist>
          <small>Escolha uma sugestão ou escreva uma nova.</small></label>`;
      }
      case "cor": {
        const atualCor = valor || CORES[(C.livros || []).length % CORES.length];
        return `<div class="campo">${rot}<div class="cores">
          ${CORES.map(cor => `<button type="button" data-cor="${cor}" class="${cor === atualCor ? "on" : ""}" style="background:${cor}" title="${cor}"></button>`).join("")}
          <input type="color" name="${c.k}" value="${esc(atualCor)}" title="Outra cor" />
        </div></div>`;
      }
      case "arquivo":
      case "imagem": {
        const img = c.tipo === "imagem";
        return `<div class="campo upload" data-upload>${rot}
          ${img ? `<img class="preview" src="${v ? (valor.startsWith("/") || valor.startsWith("http") ? v : "../" + v) : ""}" ${v ? "" : "hidden"} alt="" />` : ""}
          <div class="upload-linha">
            <input type="text" name="${c.k}" value="${v}" placeholder="${img ? "caminho da imagem" : "cole um link ou envie um arquivo →"}" />
            <label class="btn small">${img ? "Enviar foto" : "Enviar arquivo"}
              <input type="file" accept="${img ? "image/jpeg,image/png,image/webp" : c.aceita}" hidden />
            </label>
            ${!img && v ? `<a class="btn small" href="${v}" target="_blank" rel="noopener">abrir</a>` : ""}
          </div>
          <span class="estado"></span>
        </div>`;
      }
      default:
        return `<label class="campo">${rot}<input type="${c.tipo === "url" ? "url" : c.tipo === "email" ? "email" : "text"}" name="${c.k}" value="${v}" ${req} /></label>`;
    }
  }

  const lerCampos = (form, chaves) => {
    const fd = new FormData(form);
    const o = {};
    chaves.forEach(k => { o[k] = String(fd.get(k) ?? "").trim(); });
    return o;
  };

  function ligaUploads(raiz) {
    raiz.querySelectorAll(".cores button").forEach(b => b.addEventListener("click", () => {
      raiz.querySelectorAll(".cores button").forEach(x => x.classList.toggle("on", x === b));
      raiz.querySelector('.cores input[type=color]').value = b.dataset.cor;
    }));
    raiz.querySelectorAll("[data-upload]").forEach(box => {
      const file = box.querySelector("input[type=file]");
      const txt = box.querySelector("input[type=text]");
      const estado = box.querySelector(".estado");
      const prev = box.querySelector(".preview");
      file.addEventListener("change", async () => {
        const f = file.files[0];
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) {
          estado.textContent = "Arquivo maior que 5 MB. Envie para o Google Drive e cole o link aqui.";
          return;
        }
        const tipo = f.type || (f.name.endsWith(".docx") ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "");
        estado.textContent = "enviando…";
        try {
          const r = await api("upload?nome=" + encodeURIComponent(f.name), {
            method: "POST", headers: { "content-type": tipo }, body: f,
          });
          txt.value = r.url;
          estado.textContent = "✓ enviado: " + f.name + ". Agora clique em salvar.";
          if (prev) { prev.src = r.url; prev.hidden = false; }
        } catch (err) { estado.textContent = "Erro: " + err.message; }
      });
    });
  }

  /* ---------- modal adicionar/editar ---------- */
  let editando = -1;
  const modal = $("#modal");
  const abrirModal = i => {
    const S = SECOES[atual];
    editando = i;
    const it = i >= 0 ? C[atual][i] : {};
    $("#modalTitulo").textContent = (i >= 0 ? "Editar " : "Novo ") + S.singular;
    $("#modalCampos").innerHTML = S.campos.map(c => campoHTML(c, it[c.k])).join("");
    ligaUploads($("#modalCampos"));
    modal.showModal();
  };
  $("#btnAdicionar").addEventListener("click", () => abrirModal(-1));
  $("#btnCancelar").addEventListener("click", () => modal.close());

  $("#formItem").addEventListener("submit", async e => {
    e.preventDefault();
    const S = SECOES[atual];
    const form = e.target;
    const faltando = S.campos.find(c => c.obrigatorio && !String(new FormData(form).get(c.k) || "").trim());
    if (faltando) { toast(`Preencha: ${faltando.rotulo}`, true); return; }
    const novo = lerCampos(form, S.campos.map(c => c.k));
    const copia = [...C[atual]];
    const antigo = editando >= 0 ? C[atual][editando] : null;
    if (editando >= 0) C[atual][editando] = { ...antigo, ...novo };
    else C[atual].unshift(novo); // novos itens aparecem primeiro no site
    const ok = await salvarComAviso($("#btnSalvarItem"), () => { C[atual] = copia; });
    if (ok) {
      modal.close();
      if (antigo && antigo.link !== novo.link) apagarUploadSeNaoUsado(antigo.link);
    }
  });

  /* ---------- login / início ---------- */
  const carregar = async () => {
    mensagens = await api("mensagens"); // também confere se a sessão ainda vale
    const r = await fetch("/api/conteudo", { cache: "no-store" });
    const d = r.ok ? await r.json() : null;
    C = d && d.perfil ? d : JSON.parse(JSON.stringify(PADRAO));
    for (const k of ["pensamentos", "arquivos", "livros", "filmes"]) if (!Array.isArray(C[k])) C[k] = [];
    if (!C.textos || typeof C.textos !== "object") C.textos = {};
    $("#telaLogin").hidden = true;
    $("#telaApp").hidden = false;
    desenhaMenu();
    desenha();
  };

  function sair(msg = "") {
    token = "";
    sessionStorage.removeItem("token");
    $("#telaApp").hidden = true;
    $("#telaLogin").hidden = false;
    $("#erroLogin").textContent = msg;
    if (modal.open) modal.close();
  }
  $("#sair").addEventListener("click", () => sair());

  $("#formLogin").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = e.submitter;
    btn.disabled = true;
    $("#erroLogin").textContent = "";
    try {
      const r = await api("login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ senha: $("#senha").value }),
      });
      token = r.token;
      sessionStorage.setItem("token", token);
      $("#senha").value = "";
      await carregar();
    } catch (err) {
      $("#erroLogin").textContent = err.message;
    } finally { btn.disabled = false; }
  });

  if (token) carregar().catch(() => sair());
})();
