# Passo a passo: publicar o site com painel (GitHub + Netlify)

Tempo estimado: **20 a 30 minutos**, uma única vez.
Depois disso, a Geovana edita tudo pelo painel e você não precisa repetir nada.

**Você vai precisar de:**
- O navegador Chrome ou Edge (eles permitem arrastar pastas inteiras).
- O acesso à conta do Netlify onde o site já está publicado.
- Esta pasta aberta no Explorador de Arquivos: `C:\Users\Micro\Desktop\Geovana Bio`

---

## PARTE 1: Criar a conta e o repositório no GitHub

> Repositório é uma "pasta na nuvem" do GitHub. O Netlify vai ler os arquivos de lá.

### 1.1 Criar a conta (se ainda não tiver)
1. Acesse **https://github.com/signup**
2. Informe e-mail, senha e nome de usuário. Sugestão de usuário: `geovanalainara`, ou o seu, se for você quem vai administrar.
3. Confirme o código enviado por e-mail.
4. Se aparecerem perguntas de personalização, pode pular (**Skip**).

### 1.2 Criar o repositório
1. Já logado, clique no **+** no canto superior direito → **New repository**.
2. Preencha:
   - **Repository name:** `geovana-bio`
   - **Description:** opcional (ex.: *Site da bio do Instagram*)
   - Marque **Private**. Assim o código fica oculto, mas o site continua público normalmente.
   - **Não** marque "Add a README", ".gitignore" nem "license". O repositório precisa começar vazio.
3. Clique em **Create repository**.

### 1.3 Enviar os arquivos
1. Na página que abriu, procure o link **"uploading an existing file"** (no texto *"…or create a new file or upload an existing file"*) e clique nele.
2. No Explorador de Arquivos, abra `C:\Users\Micro\Desktop\Geovana Bio` e **selecione apenas estes itens**:

   | Enviar ✅ | NÃO enviar ❌ |
   |---|---|
   | pasta `public` | pasta `node_modules` |
   | pasta `netlify` | |
   | `netlify.toml` | |
   | `package.json` | |
   | `package-lock.json` | |
   | `.gitignore` | |
   | `LEIA-ME.md` e `PASSO-A-PASSO.md` (opcional) | |

   > Para selecionar vários itens, segure **Ctrl** e clique em cada um.
   > Se o `.gitignore` não aparecer, vá em **Exibir → Mostrar → Itens ocultos**.

3. **Arraste** os itens selecionados para a área *"Drag files here…"* do GitHub.
4. Espere a lista de arquivos carregar. Confira se aparecem caminhos como `public/index.html`, `public/admin/admin.js` e `netlify/functions/api.mjs`.
5. Desça até **Commit changes** e clique no botão verde **Commit changes**.

✅ **Confira:** na página do repositório devem aparecer as pastas `netlify` e `public` e os arquivos `netlify.toml`, `package.json` etc.
⚠️ Se o `netlify.toml` estiver **dentro** de outra pasta (ex.: `Geovana Bio/netlify.toml`), você arrastou a pasta-mãe. Apague o repositório (Settings → Delete) e refaça o passo 1.3 selecionando os itens **de dentro** da pasta.

---

## PARTE 2: Ligar o Netlify ao GitHub

### 2.1 Conectar o repositório ao site que já existe
1. Acesse **https://app.netlify.com** e abra o site da Geovana.
2. No menu lateral: **Site configuration → Build & deploy → Continuous deployment**.
3. Em *Repository*, clique em **Link repository** (ou *Link site to Git*).
4. Escolha **GitHub**. Vai abrir uma janela pedindo autorização:
   - Clique em **Authorize Netlify**.
   - Se perguntar onde instalar o app do Netlify, escolha sua conta → **Only select repositories** → selecione `geovana-bio` → **Install / Save**.
5. De volta ao Netlify, clique no repositório **geovana-bio**.
6. Na tela de configurações de build, **deixe como está**. O arquivo `netlify.toml` já informa tudo:
   - Branch to deploy: `main`
   - Base directory: *(vazio)*
   - Build command: *(vazio)*
   - Publish directory: `public`
   - Functions directory: `netlify/functions`
7. Clique em **Deploy** (ou *Save / Link repository*).

> **Prefere criar um site novo em vez de reaproveitar o atual?**
> Use **Add new site → Import an existing project → GitHub → geovana-bio → Deploy**.
> Depois mude o nome em *Site configuration → Change site name*. O endereço `.netlify.app` muda, então atualize o link da bio.

### 2.2 Acompanhar a publicação
1. Vá em **Deploys** no menu. O deploy mais recente aparece como *Building*, depois *Published*.
2. Clique nele e, no final do log, confira se aparece algo como **"Functions bundling… api.mjs"** e **"Site is live"**.
3. No menu lateral, abra **Logs & metrics → Functions** (ou **Functions**). A função **`api`** precisa estar listada.

---

## PARTE 3: Criar a senha do painel

> A senha **não** fica no código. Ela é guardada no Netlify como uma "variável de ambiente", e só o servidor tem acesso a ela.

### 3.1 Escolher a senha
- Pelo menos **12 caracteres**, misturando palavras e números. Ex.: `Sombra-Persona-2026!` (crie a sua; não use este exemplo).
- Não use a mesma senha do Instagram ou do e-mail.
- Guarde num lugar seguro, como o gerenciador de senhas do celular.

### 3.2 Cadastrar no Netlify
1. No site: **Site configuration → Environment variables**.
2. Clique em **Add a variable → Add a single variable**.
3. Preencha:
   - **Key:** `ADMIN_SENHA` (exatamente assim: maiúsculas, com underline, sem acento)
   - **Value:** a senha escolhida
   - **Scopes:** deixe **All scopes**, ou garanta que **Functions** esteja marcado
   - **Deploy contexts:** deixe **Same value for all deploy contexts**
   - Se aparecer a opção **"Contains secret values"**, marque.
4. Clique em **Create variable**.

### 3.3 Republicar para a senha valer
A senha só passa a valer depois de uma nova publicação:
1. Vá em **Deploys**.
2. Clique em **Trigger deploy → Deploy site**.
3. Aguarde aparecer **Published**.

---

## PARTE 4: Testar

1. **Site:** abra `https://SEU-SITE.netlify.app`. Devem aparecer a foto, as abas e a caixinha de perguntas.
2. **API:** abra `https://SEU-SITE.netlify.app/api/conteudo`
   - Se aparecer `null`, está funcionando (ainda não há nada salvo pelo painel).
   - Se aparecer *Page not found*, a função não foi publicada. Veja a seção de problemas abaixo.
3. **Painel:** abra `https://SEU-SITE.netlify.app/admin` e entre com a senha.
4. **Primeiro salvamento:** no painel, aparecem os livros, filmes e arquivos de exemplo. Faça **qualquer alteração** (ex.: edite um livro e salve). A partir daí, o conteúdo passa a ser gerenciado só pelo painel.
5. **Caixinha:** no site, envie uma pergunta de teste e confira se ela aparece no painel, em **Mensagens**.
6. **Celular:** abra o link pelo próprio Instagram (toque no link da bio) para ver como os visitantes vão ver.

---

## Problemas comuns

| O que aparece | Causa | Solução |
|---|---|---|
| "A senha do painel ainda não foi configurada" | variável ausente ou sem novo deploy | revise a Parte 3 (nome exato `ADMIN_SENHA`) e faça **Trigger deploy** |
| "Senha incorreta" com a senha certa | espaço extra ou letra trocada no valor | edite a variável, digite de novo e faça **Trigger deploy** |
| `/api/conteudo` dá *Page not found* | a função não foi publicada | confira se o `netlify.toml` e a pasta `netlify/functions` estão **na raiz** do repositório (Parte 1.3) |
| Deploy *Failed* | erro no build | abra o deploy, leia as últimas linhas do log e me envie o texto |
| Alterações do painel não aparecem no site | cache do navegador | recarregue a página (no celular, feche e abra o link de novo) |
| "Sessão expirada" no painel | o login vale por 12 horas | é só entrar de novo |
| PDF não envia | arquivo maior que 5 MB | envie para o Google Drive, defina como "Qualquer pessoa com o link" e cole o link no campo Arquivo |

---

## No dia a dia

- **Geovana:** entra em `/admin`, edita e salva. Pronto, não precisa mexer em GitHub nem no Netlify.
- **Trocar a senha:** Parte 3.2 (edite o valor) e depois Parte 3.3 (Trigger deploy).
- **Mudanças no código/visual (para quem mantém o site):** suba os arquivos alterados no GitHub (**Add file → Upload files**, na mesma pasta) e clique em **Commit changes**. O Netlify publica sozinho em 1 a 2 minutos. O conteúdo do painel **não** é apagado com isso.
- **Para a Geovana guardar:**
  - Site: `https://SEU-SITE.netlify.app`
  - Painel: `https://SEU-SITE.netlify.app/admin`
  - Senha: a que foi definida na Parte 3
