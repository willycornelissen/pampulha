# Pampulha

Aplicação Web (SPA em React 19 + TypeScript + Vite + Tailwind CSS) da **Nova Acrópole Pampulha**, hospedada no **Firebase Hosting** e sustentada pelo **Google Firebase (Cloud Firestore + Firebase Authentication)**.

O projeto permite a consulta pública e imediata do **calendário semanal de atividades** (**Acontece na Semana**), das **Notícias do Mês**, do **Calendário Anual**, da curadoria de **Links** e da página da **Aula de Apresentação** (com vídeo convite, programa do curso e direcionamento para inscrição oficial), além de oferecer um **painel administrativo autenticado** para cadastro, edição e exclusão de conteúdos.

---

## 🌐 Acesso à Aplicação

- **URL Principal (Firebase Hosting)**: [https://pampulha.web.app](https://pampulha.web.app)
- **URL Alternativa (Firebase Hosting)**: [https://pampulha.firebaseapp.com](https://pampulha.firebaseapp.com)
- **Console do Projeto Firebase**: [nova-acropole-pampulha](https://console.firebase.google.com/project/nova-acropole-pampulha)
- **Repositório GitHub**: [willycornelissen/pampulha](https://github.com/willycornelissen/pampulha)

> **Acesso Administrativo**: Clique em **Admin** no rodapé da aplicação para autenticar com uma conta cadastrada no Firebase Authentication (ou utilize o modo local de demonstração caso as variáveis `VITE_FIREBASE_*` não estejam definidas).
>
> **PWA (Aplicativo Instalável)**: A aplicação possui `manifest.webmanifest` e Service Worker (`sw.js`), podendo ser instalada diretamente pela opção *"Instalar aplicativo"* / *"Adicionar à tela inicial"* no navegador (Android, iOS e Desktop).

---

## 🚀 Principais Funcionalidades

1. **Acontece na Semana (Calendário em Lista Cronológica)**:
   - Visualização cronológica crescente de palestras abertas, aulas do Curso de Filosofia, eventos culturais e ações de voluntariado.
   - Detalhes visíveis diretamente no item (dia, mês, horário, título, palestrante, local e entrada gratuita).
   - Filtros dinâmicos por categoria e busca textual em tempo real.
   - Botão direto para inscrição e contato via WhatsApp ou link externo.
   - Identificação visual para eventos de "Hoje".

2. **Notícias do Mês**:
   - Lista e grade responsiva das publicações e artigos da sede Pampulha.
   - Visualização detalhada de cada artigo via modal acessível (com suporte a tecla `Esc` e controle de foco).
   - Suporte a **link externo opcional** em cada notícia (exibido tanto no card quanto no modal de leitura, abrindo em nova aba).

3. **Calendário Anual**:
   - Visão consolidada mês a mês da programação anual da sede, com links diretos para os eventos e atividades de cada mês.

4. **Links**:
   - Aba dedicada na navegação principal (também acessível via `/links` ou `#links`) reunindo projetos, ferramentas e referências selecionados pela Nova Acrópole Pampulha.
   - Cards responsivos com categoria (`Filosofia`, `Cultura`, `Geral`), imagem personalizada ou ícone de destaque, domínio formatado e abertura segura em nova aba.

5. **Aula de Apresentação**:
   - Página dedicada (acessível pelo banner sazonal recolhível ou diretamente via `/novaturma` ou `#novaturma`) com vídeo de apresentação (**Convite**), pilares e programa interativo por abas do curso *Filosofia para Viver*, detalhes do encontro e botão **Fazer inscrição** direcionando para a página oficial da Nova Acrópole.

6. **Programação Musical (`/musica`)**:
   - Página dedicada (acessível diretamente via `/musica` ou `#musica`) apresentando os eventos **Apreciação Musical** (13 de Fevereiro, 19h, na Nova Acrópole Pampulha) e **Imersão Musical** (19 de fevereiro de 2027, 20h, na Sala Minas Gerais com a Orquestra Filarmônica de Minas Gerais), com seus respectivos cartazes de divulgação e repertório do concerto.

7. **Painel de Gestão Administrativa**:
   - Acesso seguro via Firebase Authentication (botão **Admin** no rodapé).
   - **Gerenciar Acontece na Semana**: CRUD completo de eventos do calendário semanal.
   - **Gerenciar Notícias**: CRUD completo de notícias (com compressão automática de imagens no navegador e campo opcional de link externo).
   - **Gerenciar Calendário**: edição dos eventos e links mensais do Calendário Anual.
   - **Gerenciar Links**: CRUD completo dos links exibidos na aba **Links** (com seleção de categoria, ícone de fallback, upload/compressão de imagem e validação do limite de 1 MB por documento no Firestore).
   - **Destaque Sazonal**: ativação/ocultação e edição dos textos, data, formato e local do banner e página da **Aula de Apresentação**, além de visualização, exportação e exclusão de registros de inscrições existentes.
   - Ferramentas de sincronização e backup (publicação de dados locais para o Firestore, exportação e importação em JSON).

8. **Tema Claro/Escuro, Modo Híbrido & Resiliência (Zero Config para Demonstração)**:
   - Alternância de tema claro e escuro no cabeçalho e frontispício editorial *Diário da Pampulha*.
   - Se as variáveis `VITE_FIREBASE_*` não estiverem configuradas, a aplicação opera automaticamente com persistência em `localStorage` e dados iniciais de demonstração, permitindo testes locais e preview sem dependência de credenciais externas.
   - Sincronização com o Cloud Firestore (incluindo leitura/gravação com *fallback* em caso de regras legadas) quando as credenciais da nuvem estiverem conectadas.

---

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 19, TypeScript 5.7+, Vite 6
- **Estilização**: Tailwind CSS v4, Lucide React
- **Hospedagem & Nuvem**: Google Firebase (Firebase Hosting, Cloud Firestore, Firebase Authentication e Storage)
- **Testes & Qualidade**: Vitest, React Testing Library, JSDOM (cobertura $\ge 80\%$)
- **CI/CD**: GitHub Actions para build, testes e deploy automatizado no Firebase Hosting

---

## 💻 Como Rodar Localmente

### 1. Pré-requisitos
- Node.js $\ge$ 20.x e npm $\ge$ 10.x
- [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`) para realizar deploys manuais

### 2. Instalação e Execução
```bash
# Clone o repositório
git clone https://github.com/willycornelissen/pampulha.git
cd pampulha

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

### 3. Configuração das Variáveis do Firebase
Para conectar a aplicação localmente ao projeto **`nova-acropole-pampulha`** no build de produção (sem interferir nos testes unitários que rodam em modo `test` usando `localStorage`), crie o arquivo `.env.production.local` (ignorado pelo Git) ou `.env` a partir de `.env.example`:

```bash
cp .env.example .env.production.local
```

Preencha as chaves obtidas no **Firebase Console → Configurações do projeto → Seus apps (Web)** ou via CLI:
```bash
firebase apps:sdkconfig WEB --project nova-acropole-pampulha
```

> **Nota para Testes**: A suíte `npm test` espera o modo local (`localStorage`). Se você criar um arquivo `.env` genérico com credenciais do Firebase, o Vitest o carregará durante os testes; prefira `.env.production.local` para builds de produção e deploy local.

---

## 🚀 Deploy no Firebase Hosting

A configuração do Firebase Hosting e do Firestore está definida em [`firebase.json`](./firebase.json) (site `pampulha` e regras em [`firestore.rules`](./firestore.rules)) e [`.firebaserc`](./.firebaserc) (projeto `nova-acropole-pampulha`), apontando para o diretório de build `dist/` do Vite com suporte a SPA (*rewrite* de `**` para `/index.html`) e cabeçalhos de cache otimizados para PWA (`sw.js`, `manifest.webmanifest` e `assets/**`).

> **Nota sobre o Projeto vs. Site**: Como o ID de um projeto Firebase (`nova-acropole-pampulha`) não pode ser renomeado após a criação, a aplicação utiliza o **site de Hosting `pampulha`** dentro do projeto `nova-acropole-pampulha`, garantindo as URLs `pampulha.web.app` / `pampulha.firebaseapp.com` mantendo intactos o Firestore, Authentication e Storage existentes.

### Opção 1: Deploy Manual via Firebase CLI

1. Autentique-se na conta Google com acesso ao projeto `nova-acropole-pampulha`:
   ```bash
   firebase login
   ```
2. Garanta que as variáveis `VITE_FIREBASE_*` estejam definidas em `.env.production.local` (ou exportadas no shell).
3. Execute os testes, gere o build de produção e publique no Firebase Hosting:
   ```bash
   npm test
   npm run deploy
   ```
   *(O script `npm run deploy` executa `npm run build && firebase deploy --only hosting`. Para atualizar também as regras do Firestore, execute `firebase deploy --only firestore:rules`.)*

4. Para testar alterações em um canal temporário de pré-visualização antes de publicar em produção:
   ```bash
   npm run build
   firebase hosting:channel:deploy preview
   ```

### Opção 2: Deploy Automatizado via GitHub Actions (CI/CD)

O workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) executa automaticamente a cada `push` na branch `main` (ou manualmente via *Actions → Run workflow*):
1. Instala dependências (`npm ci`).
2. Executa a suíte de testes (`npm test`).
3. Compila a aplicação (`npm run build`) injetando os *secrets* `VITE_FIREBASE_*`.
4. Publica a pasta `dist/` no canal `live` do site `pampulha` no Firebase Hosting (projeto `nova-acropole-pampulha`).

#### Secrets necessários no GitHub (`Settings → Secrets and variables → Actions`)
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT_NOVA_ACROPOLE_PAMPULHA`: JSON da conta de serviço do Google Cloud/Firebase com permissão de deploy no Firebase Hosting (pode ser gerado executando `firebase init hosting:github` localmente ou em *Firebase Console → Configurações do projeto → Contas de serviço*).

### Domínio Personalizado (Opcional — Migração do GitHub Pages)
Caso deseje manter ou migrar o domínio personalizado (ex.: `pampulha.willy.dev.br`) que anteriormente apontava para o GitHub Pages:
1. No [Console do Firebase Hosting](https://console.firebase.google.com/project/nova-acropole-pampulha/hosting), clique em **Adicionar domínio personalizado**.
2. Atualize os registros DNS (`A` / `TXT`) conforme orientado pelo Firebase até a emissão do certificado SSL.
3. No GitHub (`Settings → Pages`), remova o domínio personalizado e desative o GitHub Pages após a propagação do DNS.
4. Se usar Firebase Authentication com provedores externos, verifique se o domínio também está listado em *Authentication → Settings → Authorized domains*.

---

## 🧪 Testes e Qualidade

```bash
# Executar suíte de testes unitários e de componentes
npm test

# Executar testes com relatório de cobertura
npm run test:coverage

# Compilar para produção
npm run build

# Pré-visualizar o build localmente
npm run preview
```

---

## 📊 Métricas de Desenvolvimento com IA

Este projeto foi construído e refinado através de desenvolvimento em par (*pair programming*) com o assistente inteligente **Antigravity (Google DeepMind)**.

| Métrica | Valor |
| :--- | :--- |
| **Tempo Total Decorrido** | ~29 horas (de 07/11 às 17h36 a 08/11 às 22h45) |
| **Tempo Efetivo de Sessões** | ~14 horas e 20 minutos |
| **Comandos do Usuário** | 38 solicitações |
| **Operações do Agente** | 706 operações automatizadas |
| **Total de Tokens Processados** | ~95,47 milhões (90,59M em *prompt cache*) |
| **Tokens de Saída (Código gerado)** | 401.753 tokens |
| **Testes Unitários Automatizados** | 59 testes iniciais (suíte expandida continuamente com novos módulos) |

Para ver o relatório completo com a linha do tempo detalhada e a divisão por etapas, consulte [`docs/METRICAS_DESENVOLVIMENTO.md`](./docs/METRICAS_DESENVOLVIMENTO.md).

---

## 📄 Licença

Distribuído sob a licença [MIT](https://opensource.org/licenses/MIT).
