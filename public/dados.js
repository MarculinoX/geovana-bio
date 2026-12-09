/* =========================================================
   CONTEÚDO INICIAL DO SITE
   Depois de publicado, tudo é gerenciado pelo painel: seusite/admin
   Este arquivo só é usado até o primeiro salvamento no painel.
   ========================================================= */

const PERFIL = {
  nome: "Geovana Lainara",
  subtitulo: "Estudante de Psicologia",
  bio: "Psique, cultura e o que nos atravessa.",
  instagram: "https://www.instagram.com/geovanalainara.estud/",
  email: "", // ex.: "contato@email.com" — deixe vazio para esconder
  foto: "assets/foto.jpeg", // a foto também pode ser trocada pelo painel /admin
};

/* ---------- PENSAMENTOS (um por dia, em rodízio) ---------- */
const PENSAMENTOS = [
  { texto: "Conheça todas as teorias, domine todas as técnicas, mas ao tocar uma alma humana, seja apenas outra alma humana.", autor: "Carl G. Jung" },
  { texto: "Quem olha para fora sonha; quem olha para dentro desperta.", autor: "Carl G. Jung" },
  { texto: "Conhece-te a ti mesmo.", autor: "Inscrição do Templo de Delfos" },
  { texto: "A vida não examinada não vale a pena ser vivida.", autor: "Sócrates, em Platão" },
  { texto: "Quem tem um porquê para viver suporta quase qualquer como.", autor: "Friedrich Nietzsche" },
  { texto: "É preciso ter o caos dentro de si para dar à luz uma estrela dançante.", autor: "Friedrich Nietzsche" },
  { texto: "O curioso paradoxo é que, quando me aceito como sou, então posso mudar.", autor: "Carl Rogers" },
  { texto: "É preciso imaginar Sísifo feliz.", autor: "Albert Camus" },
  { texto: "Não é porque as coisas são difíceis que não ousamos; é porque não ousamos que elas são difíceis.", autor: "Sêneca" },
  { texto: "Liberdade é pouco. O que eu desejo ainda não tem nome.", autor: "Clarice Lispector" },
  { texto: "Não se curem além da conta. Gente curada demais é gente chata.", autor: "Nise da Silveira" },
  { texto: "Temos a arte para não morrer da verdade.", autor: "Friedrich Nietzsche" },
];

/* ---------- ARQUIVOS / ARTIGOS ----------
   tipo: "Fichamento" | "Artigo" | "Resumo" | "Ensaio" ...
   tema: usado nos filtros
   link: caminho do PDF (ex.: "arquivos/meu-resumo.pdf") ou URL externa.
         Deixe "" para aparecer como "em breve".                      */
const ARQUIVOS = [
  { titulo: "O Ego e o Id", autor: "Sigmund Freud", tipo: "Fichamento", tema: "Psicanálise", descricao: "As três instâncias do aparelho psíquico explicadas em linguagem acessível.", link: "" },
  { titulo: "Arquétipos e o Inconsciente Coletivo", autor: "Carl G. Jung", tipo: "Resumo", tema: "Psicologia Analítica", descricao: "Sombra, persona, anima e animus: um mapa inicial do mundo junguiano.", link: "" },
  { titulo: "A abordagem centrada na pessoa", autor: "Carl Rogers", tipo: "Resumo", tema: "Humanismo", descricao: "Empatia, congruência e aceitação positiva incondicional na prática clínica.", link: "" },
  { titulo: "Angústia e liberdade em Kierkegaard", autor: "Ensaio autoral", tipo: "Ensaio", tema: "Filosofia", descricao: "O que a filosofia existencial tem a dizer sobre a ansiedade contemporânea.", link: "" },
  { titulo: "Nise da Silveira e a arte como cuidado", autor: "Ensaio autoral", tipo: "Ensaio", tema: "Saúde Mental", descricao: "A revolução brasileira no tratamento psiquiátrico pela via do afeto e da criação.", link: "" },
  { titulo: "Logoterapia: o sentido como cura", autor: "Viktor Frankl", tipo: "Fichamento", tema: "Filosofia", descricao: "Os pilares da terceira escola vienense de psicoterapia.", link: "" },
];

/* ---------- ESTANTE (livros) ----------
   cor: cor da lombada (qualquer cor CSS)                          */
const LIVROS = [
  { titulo: "Em Busca de Sentido", autor: "Viktor Frankl", cor: "#7a3b2e", tema: "Existencial", nota: "Um psiquiatra sobrevive aos campos de concentração e descobre que o sentido é aquilo que nos sustenta. Leitura obrigatória para quem cuida de gente." },
  { titulo: "O Homem e Seus Símbolos", autor: "Carl G. Jung", cor: "#3f4a35", tema: "Psicologia Analítica", nota: "A porta de entrada mais bonita para o pensamento de Jung — sonhos, mitos e o inconsciente, com muitas imagens." },
  { titulo: "Tornar-se Pessoa", autor: "Carl Rogers", cor: "#a0703a", tema: "Humanismo", nota: "Sobre escuta, autenticidade e o que acontece quando alguém se sente verdadeiramente compreendido." },
  { titulo: "O Mal-Estar na Civilização", autor: "Sigmund Freud", cor: "#4a2f2a", tema: "Psicanálise", nota: "Por que, mesmo cercados de conforto, seguimos inquietos? Freud responde olhando para a cultura." },
  { titulo: "O Mito de Sísifo", autor: "Albert Camus", cor: "#5b6b6e", tema: "Filosofia", nota: "Diante do absurdo da existência, Camus propõe revolta, liberdade e paixão. Curto e intenso." },
  { titulo: "A Arte de Amar", autor: "Erich Fromm", cor: "#8c4a52", tema: "Psicanálise", nota: "O amor como uma arte que se aprende — e não algo em que simplesmente se 'cai'." },
  { titulo: "Meditações", autor: "Marco Aurélio", cor: "#6b5a3a", tema: "Estoicismo", nota: "O diário de um imperador tentando ser uma pessoa melhor. Serve para qualquer manhã difícil." },
  { titulo: "Mulheres que Correm com os Lobos", autor: "Clarissa Pinkola Estés", cor: "#2f3d3a", tema: "Psicologia Analítica", nota: "Contos e mitos lidos pela lente junguiana para reencontrar a natureza instintiva." },
  { titulo: "Assim Falou Zaratustra", autor: "Friedrich Nietzsche", cor: "#3a2c3f", tema: "Filosofia", nota: "Poético e provocador: sobre superar a si mesmo e criar os próprios valores." },
  { titulo: "Perto do Coração Selvagem", autor: "Clarice Lispector", cor: "#7d6a4f", tema: "Literatura", nota: "A literatura brasileira mergulhando na vida interior como poucos tratados de psicologia conseguem." },
];

/* ---------- SESSÃO DE CINEMA (filmes e séries) ----------
   formato: "Filme" | "Série" | "Documentário" | "Animação"      */
const FILMES = [
  { titulo: "Nise: O Coração da Loucura", ano: 2015, formato: "Filme", lente: "Saúde mental", nota: "A história da psiquiatra que trocou o eletrochoque pela arte e pelo afeto. Brasileiro e necessário." },
  { titulo: "Gênio Indomável", ano: 1997, formato: "Filme", lente: "Vínculo terapêutico", nota: "Talvez o retrato mais tocante do que acontece numa relação terapêutica: \"não é sua culpa\"." },
  { titulo: "Um Método Perigoso", ano: 2011, formato: "Filme", lente: "História da psicanálise", nota: "Jung, Freud e Sabina Spielrein: o nascimento da psicanálise e suas rupturas." },
  { titulo: "Divertida Mente", ano: 2015, formato: "Animação", lente: "Emoções", nota: "Uma aula sobre por que a tristeza também tem um lugar importante dentro da gente." },
  { titulo: "Brilho Eterno de uma Mente sem Lembranças", ano: 2004, formato: "Filme", lente: "Memória e luto", nota: "Se pudéssemos apagar quem nos feriu, ainda seríamos nós mesmos?" },
  { titulo: "Sessão de Terapia", ano: 2012, formato: "Série", lente: "Clínica", nota: "Série brasileira que acompanha um terapeuta e seus pacientes, sessão a sessão." },
  { titulo: "BoJack Horseman", ano: 2014, formato: "Série", lente: "Depressão e culpa", nota: "Por trás das piadas, uma das representações mais honestas de depressão já feitas." },
  { titulo: "Ela (Her)", ano: 2013, formato: "Filme", lente: "Solidão", nota: "Sobre solidão, intimidade e o que buscamos no outro em tempos de tela." },
];

/* ---------- TEXTOS DO SITE ----------
   Textos fixos das seções (títulos, descrições, botões, rodapé).
   Todos podem ser alterados pelo painel, na aba "Textos".
   Formatação aceita: **negrito** e [texto do link](https://endereco)   */
const TEXTOS = {
  boasVindas: "bem-vinda, bem-vindo — fique à vontade 🌱",
  pensamentoRotulo: "pensamento do dia",
  pensamentoBotao: "outro pensamento ↻",
  botaoInstagram: "Instagram",
  botaoEmail: "E-mail",
  botaoCompartilhar: "Compartilhar",

  abaArquivos: "Arquivos",
  abaEstante: "Estante",
  abaCinema: "Cinema",
  abaRespire: "Respire",

  arquivosTitulo: "Gaveta de arquivos",
  arquivosDescricao: "Fichamentos, resumos e ensaios que escrevo ao longo da graduação. Pegue o que te servir.",
  arquivosBusca: "Procurar na gaveta…",
  arquivosVazio: "Nada encontrado nessa gaveta… tente outra palavra.",
  arquivosAbrir: "abrir ↗",
  arquivosEmBreve: "em breve",

  estanteTitulo: "A estante",
  estanteDescricao: "Toque numa lombada para tirar o livro da prateleira.",
  estanteDica: "← escolha um livro",
  estanteLink: "onde encontrar ↗",
  estanteAssinatura: "— indicação da Geo",

  cinemaTitulo: "Sessão de cinema",
  cinemaDescricao: "Filmes e séries para assistir com olhos de quem estuda a mente — e o coração.",

  respireTitulo: "Um minuto para você",
  respireDescricao: "Antes de seguir, que tal uma pausa? Quando o círculo **crescer**, inspire. Quando ficar **parado**, segure. Quando **diminuir**, solte o ar devagar.",

  caixaEtiqueta: "caixinha de perguntas",
  caixaTitulo: "Tem alguma dúvida ou tema que gostaria de ver por aqui?",
  caixaDescricao: "Mande uma pergunta, sugestão de livro, filme ou assunto. **É anônimo** (o nome é opcional) e vai direto para a Geovana, que lê todas e pode transformar as perguntas em posts.",
  caixaTipo1: "Pergunta",
  caixaTipo2: "Sugestão de tema",
  caixaTipo3: "Indicação",
  caixaPlaceholder: "Escreva aqui…",
  caixaNome: "Seu nome ou @ (opcional)",
  caixaBotao: "Enviar ✉",
  caixaSucesso: "recebido! obrigada por compartilhar 🌱",
  caixaAviso: "Este espaço não é atendimento psicológico e as mensagens não recebem resposta individual. Se você precisa de ajuda agora, ligue [188](tel:188) (CVV).",

  rodapeAjuda: "**Se você está passando por um momento difícil:** o [CVV](https://cvv.org.br) atende 24h, de graça, pelo telefone [188](tel:188) ou pelo chat no site.",
  rodapeAviso: "Conteúdo de caráter educativo, produzido por uma estudante de Psicologia. Não substitui acompanhamento psicológico profissional.",
  rodapeAssinatura: "feito com cuidado",
};
