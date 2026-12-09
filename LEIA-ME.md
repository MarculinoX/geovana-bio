# Site da Geovana: link da bio

## Estrutura
```
public/                 → o site em si
  index.html, styles.css, script.js
  dados.js              → conteúdo INICIAL (usado só até o 1º salvamento no painel)
  assets/foto.jpeg      → foto padrão
  admin/                → painel de gerenciamento (seusite/admin)
netlify/functions/api.mjs → "backend": login, conteúdo, uploads e caixinha de perguntas
netlify.toml, package.json → configuração do Netlify
```

## ⚠️ Importante: a forma de publicar mudou
O painel precisa de um pequeno backend (Netlify Functions + Netlify Blobs, ambos gratuitos).
**Arrastar a pasta no Netlify Drop não publica o backend.** Use o GitHub, como explicado abaixo.
Só é preciso configurar uma vez; depois disso, a Geovana edita tudo pelo painel.

### 1. Enviar os arquivos para o GitHub
1. Crie uma conta em github.com e clique em **New repository** (pode ser *Private*). Dê o nome `geovana-bio`.
2. Na página do repositório, clique em **uploading an existing file**.
3. Arraste para lá: a pasta `public`, a pasta `netlify`, `netlify.toml`, `package.json`,
   `package-lock.json` e `.gitignore`. **Não envie `node_modules`.**
4. Clique em **Commit changes**.

### 2. Ligar o site do Netlify ao GitHub
1. No Netlify, abra o site que já existe → **Site configuration → Build & deploy → Link repository**
   (ou **Add new site → Import an existing project** para criar um novo).
2. Escolha o GitHub e o repositório `geovana-bio`. As configurações são lidas do `netlify.toml`,
   então não precisa preencher nada. Clique em **Deploy**.

### 3. Definir a senha do painel
1. **Site configuration → Environment variables → Add a variable**
2. Key: `ADMIN_SENHA`. Value: uma senha forte, só da Geovana.
3. Vá em **Deploys → Trigger deploy → Deploy site** para a senha passar a valer.

### 4. Pronto
- Site: `https://SEU-SITE.netlify.app`
- Painel: `https://SEU-SITE.netlify.app/admin`

## O que a Geovana consegue fazer no painel
| Aba | O que dá para fazer |
|---|---|
| **Arquivos** | adicionar, editar, excluir e reordenar; enviar PDF/DOCX (até 5 MB) ou colar link do Google Drive |
| **Estante** | livros: título, autor, tema, indicação, cor da lombada, link "onde encontrar" |
| **Cinema** | filmes e séries: formato, ano, lente psicológica, indicação, onde assistir |
| **Pensamentos** | frases do "pensamento do dia" |
| **Perfil** | trocar a foto, nome, subtítulo, frase, Instagram e e-mail |
| **Textos** | títulos e descrições das abas, botões, caixinha de perguntas e rodapé (`**negrito**` e `[link](https://…)`) |
| **Mensagens** | ler e apagar as perguntas anônimas da caixinha |

Cada alteração é publicada na hora; não precisa refazer o deploy.

## Para trocar a senha
Altere `ADMIN_SENHA` nas variáveis de ambiente e faça **Trigger deploy**.

## Links diretos para os stories
`…/#arquivos`  `…/#estante`  `…/#cinema`  `…/#respire`  `…/#caixa`
