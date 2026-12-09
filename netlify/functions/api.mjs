/* =========================================================
   API do site: conteúdo, uploads, login e caixa de mensagens.
   Tudo fica salvo no Netlify Blobs (gratuito).
   A senha do painel vem da variável de ambiente ADMIN_SENHA.
   ========================================================= */
import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual } from "node:crypto";

const SESSAO_HORAS = 12;
const MAX_UPLOAD = 5.5 * 1024 * 1024; // limite das funções do Netlify é ~6 MB
const TIPOS_OK = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

const store = name => getStore({ name, consistency: "strong" });
const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  });

const senhaAdmin = () => (globalThis.Netlify?.env?.get("ADMIN_SENHA") ?? process.env.ADMIN_SENHA ?? "").trim();

/* ---------- autenticação (token assinado, sem banco de dados) ---------- */
const assinar = exp => createHmac("sha256", senhaAdmin()).update("painel:" + exp).digest("base64url");
const criarToken = () => {
  const exp = Date.now() + SESSAO_HORAS * 3600e3;
  return exp + "." + assinar(exp);
};
const tokenValido = req => {
  if (!senhaAdmin()) return false;
  const [exp, sig] = (req.headers.get("authorization") || "").replace(/^Bearer /, "").split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(assinar(exp));
  return a.length === b.length && timingSafeEqual(a, b);
};
const senhaConfere = tentativa => {
  const a = Buffer.from(String(tentativa || "")), b = Buffer.from(senhaAdmin());
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
};

const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "arquivo";

/* ---------- validação do conteúdo ---------- */
const texto = (v, max = 2000) => String(v ?? "").slice(0, max);
const limparConteudo = c => {
  const lista = (arr, campos) => (Array.isArray(arr) ? arr : []).slice(0, 300).map(item => {
    const o = {};
    for (const [k, max] of Object.entries(campos)) o[k] = texto(item?.[k], max);
    return o;
  });
  const p = c?.perfil || {};
  // textos fixos do site: só chaves simples, só texto
  const textos = {};
  if (c?.textos && typeof c.textos === "object" && !Array.isArray(c.textos)) {
    for (const [k, v] of Object.entries(c.textos).slice(0, 100)) {
      if (/^[A-Za-z0-9]{1,40}$/.test(k) && typeof v === "string" && v.trim()) textos[k] = texto(v, 1000);
    }
  }
  return {
    perfil: {
      nome: texto(p.nome, 80), subtitulo: texto(p.subtitulo, 120), bio: texto(p.bio, 400),
      instagram: texto(p.instagram, 300), email: texto(p.email, 200), foto: texto(p.foto, 300),
    },
    textos,
    pensamentos: lista(c?.pensamentos, { texto: 600, autor: 120 }),
    arquivos: lista(c?.arquivos, { titulo: 200, autor: 120, tipo: 60, tema: 60, descricao: 800, link: 500 }),
    livros: lista(c?.livros, { titulo: 200, autor: 120, cor: 30, tema: 60, nota: 1500, link: 500 }),
    filmes: lista(c?.filmes, { titulo: 200, ano: 10, formato: 40, lente: 80, nota: 1500, onde: 120 }),
    atualizado: new Date().toISOString(),
  };
};

export default async (req, context) => {
  const url = new URL(req.url);
  const rota = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const [r0, r1] = rota;
  const m = req.method;

  try {
    /* ----- conteúdo público ----- */
    if (r0 === "conteudo" && m === "GET") {
      const dados = await store("site").get("conteudo", { type: "json" });
      return json(dados ?? null, 200, { "cache-control": "public, max-age=0, must-revalidate" });
    }

    /* ----- login ----- */
    if (r0 === "login" && m === "POST") {
      if (!senhaAdmin()) return json({ erro: "A senha do painel ainda não foi configurada no Netlify (ADMIN_SENHA)." }, 500);
      const { senha } = await req.json().catch(() => ({}));
      if (!senhaConfere(senha)) {
        await new Promise(r => setTimeout(r, 900)); // atrasa tentativas por força bruta
        return json({ erro: "Senha incorreta." }, 401);
      }
      return json({ token: criarToken() });
    }

    /* ----- arquivos enviados (PDFs, foto) — leitura pública ----- */
    if (r0 === "arquivo" && r1 && m === "GET") {
      const res = await store("uploads").getWithMetadata(r1, { type: "arrayBuffer" });
      if (!res) return new Response("Arquivo não encontrado", { status: 404 });
      const md = res.metadata || {};
      return new Response(res.data, {
        headers: {
          "content-type": md.contentType || "application/octet-stream",
          "content-disposition": `inline; filename="${md.nome || r1}"`,
          "cache-control": "public, max-age=31536000, immutable",
        },
      });
    }

    /* ----- caixa de mensagens — envio público ----- */
    if (r0 === "mensagem" && m === "POST") {
      const b = await req.json().catch(() => ({}));
      if (b.site) return json({ ok: true }); // armadilha anti-robô
      const msg = texto(b.texto, 1200).trim();
      if (msg.length < 3) return json({ erro: "Escreva sua mensagem." }, 400);
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await store("mensagens").setJSON(id, {
        texto: msg,
        tipo: texto(b.tipo, 40) || "Pergunta",
        nome: texto(b.nome, 60).trim(),
        data: new Date().toISOString(),
      });
      return json({ ok: true });
    }

    /* ================= daqui para baixo: só com login ================= */
    if (!tokenValido(req)) return json({ erro: "Sessão expirada. Entre novamente." }, 401);

    if (r0 === "conteudo" && m === "PUT") {
      const dados = limparConteudo(await req.json());
      await store("site").setJSON("conteudo", dados);
      return json({ ok: true, atualizado: dados.atualizado });
    }

    if (r0 === "upload" && m === "POST") {
      const tipo = (req.headers.get("content-type") || "").split(";")[0].trim();
      if (!TIPOS_OK[tipo]) return json({ erro: "Formato não aceito. Use PDF, DOCX, JPG, PNG ou WEBP." }, 400);
      const buf = await req.arrayBuffer();
      if (buf.byteLength > MAX_UPLOAD) return json({ erro: "Arquivo grande demais (máx. 5 MB). Use um link do Google Drive." }, 413);
      const nomeOriginal = texto(url.searchParams.get("nome") || "arquivo", 120);
      const base = slug(nomeOriginal.replace(/\.[^.]+$/, ""));
      const chave = `${Date.now().toString(36)}-${base}.${TIPOS_OK[tipo]}`;
      await store("uploads").set(chave, buf, { metadata: { contentType: tipo, nome: `${base}.${TIPOS_OK[tipo]}` } });
      return json({ url: `/api/arquivo/${chave}`, chave });
    }

    if (r0 === "arquivo" && r1 && m === "DELETE") {
      await store("uploads").delete(r1);
      return json({ ok: true });
    }

    if (r0 === "mensagens" && m === "GET") {
      const s = store("mensagens");
      const { blobs } = await s.list();
      const itens = await Promise.all(blobs.map(async b => ({ id: b.key, ...(await s.get(b.key, { type: "json" })) })));
      itens.sort((a, b) => (a.data < b.data ? 1 : -1));
      return json(itens);
    }

    if (r0 === "mensagens" && r1 && m === "DELETE") {
      await store("mensagens").delete(r1);
      return json({ ok: true });
    }

    return json({ erro: "Rota não encontrada" }, 404);
  } catch (e) {
    console.error(e);
    return json({ erro: "Erro no servidor: " + e.message }, 500);
  }
};

export const config = { path: "/api/*" };
