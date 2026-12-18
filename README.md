# GameBacklog

> **Descrição curta:** aplicação mobile e Web para descobrir videojogos e acompanhar uma biblioteca pessoal, com estados de progresso, plataforma, classificação e opinião.

## Apresentação

O GameBacklog é um projeto individual desenvolvido no contexto da cadeira de **Desenvolvimento de Aplicações Móveis**. A aplicação ajuda jogadores a organizar os títulos que querem jogar, estão a jogar, terminaram ou abandonaram, mantendo também um registo pessoal de cada jogo.

O conceito inspira-se na ideia de catalogar títulos e registar opiniões, conhecida em serviços como o Letterboxd, mas aplicada a videojogos. A RAWG API fornece o catálogo, as imagens e os metadados; a biblioteca pessoal é gerida pela própria aplicação. O GameBacklog é um projeto académico, não um produto comercial nem um serviço afiliado à RAWG ou ao Letterboxd.

## Funcionalidades

- **Descoberta:** pesquisa de jogos no catálogo RAWG, com resultados em grelha adaptável.
- **Destaques:** apresentação na Home dos jogos mais bem classificados devolvidos pela RAWG.
- **Detalhes:** consulta de imagem, nome, data de lançamento, géneros, plataformas e classificações RAWG/Metacritic quando disponíveis.
- **Biblioteca pessoal:** adição, edição e remoção de jogos, organizados pelos estados `Quero jogar`, `A jogar`, `Terminado` e `Abandonado`.
- **Registo pessoal:** cada entrada guarda plataforma, classificação pessoal opcional entre 0 e 10 e opinião opcional até 300 caracteres.
- **Pesquisa e filtros:** pesquisa por nome e filtragem por estado na biblioteca, calculadas a partir do estado atual da aplicação.
- **Resumo:** total de jogos e contagens por estado na Home e na biblioteca.

> A biblioteca existe apenas em memória. Não é guardada localmente nem num servidor e volta a ficar vazia quando a aplicação reinicia.

## Tecnologias

As versões abaixo reproduzem os valores declarados em `package.json` (ranges quando prefixadas por `~` ou `^`). `package-lock.json` fixa as resoluções exatas do npm; por exemplo, Expo `58.1.4` e React Native `0.88.2`.

| Tecnologia ou biblioteca | Versão declarada | Utilização no projeto |
|---|---:|---|
| Expo | `~58.1.4` | SDK, execução e ferramentas de desenvolvimento da aplicação. |
| React | `19.3.0` | Componentes e Hooks, incluindo `useState`, `useEffect` e `useMemo`. |
| React Native | `0.88.2` | Interface mobile através de componentes como `View`, `Text`, `Image`, `Pressable`, `ScrollView` e `FlatList`. |
| TypeScript | `~6.0.3` | Tipagem estrita, modelos de dados, Props e parâmetros das rotas. |
| `@react-navigation/native` | `^7.5.4` | `NavigationContainer` e integração base da navegação. |
| `@react-navigation/stack` | `^7.12.4` | Stack Navigator com as cinco rotas da aplicação. |
| `react-native-gesture-handler` | `~3.3.0` | Suporte a gestos; o `App` envolve o navegador em `GestureHandlerRootView`. |
| `react-native-screens` | `~4.31.0` | Suporte de ecrãs utilizado pelo ecossistema React Navigation. |
| `react-native-safe-area-context` | `~5.11.1` | Dependência de suporte a áreas seguras no ecossistema de navegação. |
| `expo-status-bar` | `~58.0.6` | Configuração da barra de estado em `App.tsx`. |
| `react-dom` | `19.3.0` | Renderer necessário à execução Web. |
| `react-native-web` | `^0.21.4` | Renderização Web dos componentes React Native. |
| `@types/react` | `~19.3.0` | Tipos React usados no desenvolvimento TypeScript. |
| ESLint | `^9.0.0` | Análise estática através da configuração Expo. |
| `eslint-config-expo` | `~58.0.4` | Regras ESLint do Expo. |

### Justificação das escolhas

- **React Native e Expo** permitem desenvolver a interface mobile com uma base comum e executar o projeto através do Expo Go ou de um emulador.
- **TypeScript** torna explícitos os modelos `RawgGame` e `LibraryEntry`, as Props dos componentes e os parâmetros da navegação. O `tsconfig.json` ativa `strict`.
- **React Navigation** foi escolhido para ligar os ecrãs através de `NavigationContainer` e `createStackNavigator`. A implementação atual usa `@react-navigation/stack`, não Expo Router nem `@react-navigation/native-stack`.
- **React Hooks** mantêm o estado local dos formulários e pedidos e derivam filtros e contagens dos dados existentes.
- **FlatList** apresenta resultados e entradas da biblioteca em listas/grelhas; na Home, apresenta horizontalmente os restantes jogos em destaque.
- **Pressable** é usado nos elementos interativos para tratar o estado de pressão e acessibilidade. O código atual não usa `TouchableOpacity`.
- **RAWG API** evita manter um catálogo próprio e fornece dados externos de videojogos. Os pedidos são feitos com `fetch`.

## Arquitetura e estrutura

O código da aplicação está organizado por funcionalidades. Os componentes reutilizáveis, navegação, serviços externos e tokens visuais ficam separados das rotas/ecrãs.

```text
GameBacklog/
├── assets/
│   ├── android-icon-background.png
│   ├── android-icon-foreground.png
│   ├── android-icon-monochrome.png
│   ├── favicon.png
│   ├── icon.png
│   └── splash-icon.png
├── src/
│   ├── components/
│   │   ├── EmptyState.tsx
│   │   ├── GameCard.tsx
│   │   ├── LoadingState.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── RawgAttribution.tsx
│   │   ├── SectionHeader.tsx
│   │   └── StatusBadge.tsx
│   ├── features/
│   │   ├── discover/screens/DiscoverScreen.tsx
│   │   ├── games/screens/GameDetailsScreen.tsx
│   │   ├── home/screens/HomeScreen.tsx
│   │   └── library/
│   │       ├── context/LibraryContext.tsx
│   │       ├── screens/LibraryScreen.tsx
│   │       ├── screens/ManageLibraryEntryScreen.tsx
│   │       └── types.ts
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   └── types.ts
│   ├── services/rawg/
│   │   ├── rawgApi.ts
│   │   └── rawgTypes.ts
│   └── theme/
│       ├── colors.ts
│       ├── spacing.ts
│       └── typography.ts
├── .env.example
├── .gitignore
├── AGENTS.md
├── App.tsx
├── app.json
├── eslint.config.js
├── index.ts
├── LICENSE
├── package.json
├── package-lock.json
├── PRODUCT.md
└── tsconfig.json
```

### Responsabilidades principais

- `src/features/` agrupa cada fluxo e os seus ecrãs; os tipos e o contexto da biblioteca ficam junto da funcionalidade `library`.
- `src/components/` contém peças visuais reutilizadas pelos ecrãs.
- `src/navigation/` declara o Stack Navigator e os tipos das rotas.
- `src/services/rawg/` isola pedidos HTTP e tipos de resposta da RAWG.
- `src/theme/` centraliza cores, escalas de espaçamento, raios, dimensões de layout e tipografia. Os estilos específicos de cada ecrã continuam nos respetivos `StyleSheet.create`.
- `App.tsx` monta `LibraryProvider`, `GestureHandlerRootView`, `AppNavigator` e a barra de estado.
- `index.ts` regista o componente raiz através de `registerRootComponent`.
- `app.json` contém a configuração Expo, incluindo orientação, ícones e `userInterfaceStyle: "dark"`.
- `tsconfig.json` estende a configuração base Expo e ativa `strict`.
- `eslint.config.js` estende as regras Expo.
- `PRODUCT.md` regista o propósito e as restrições de produto; `AGENTS.md` contém instruções de desenvolvimento. Para a navegação já implementada, a fonte de verdade é `src/navigation/AppNavigator.tsx`: React Navigation Stack.

### Sistema visual e suporte multiplataforma

Os tokens em `src/theme/` definem a paleta escura (fundo `#101210`, superfícies `#1B201C` e `#242A25`, destaque `#B5E878`), as cores de texto e de estado, os espaçamentos (`4` a `48` px), os raios e as dimensões máximas de conteúdo. A tipografia usa tamanhos e pesos definidos em `typography.ts`; não há fonte personalizada nem alternância dinâmica de tema. O tema escuro também está indicado em `app.json`.

Os estilos específicos usam `StyleSheet.create`. `useWindowDimensions` ajusta a composição: Discover apresenta de duas a cinco colunas, Library de duas a quatro, e os ecrãs Home, detalhes e formulário adaptam alguns layouts a larguras maiores. A versão Web é suportada pelas dependências `react-dom` e `react-native-web` e pelo script `web` do Expo.

## Ecrãs e navegação

O navegador está em [`AppNavigator.tsx`](src/navigation/AppNavigator.tsx). Usa `NavigationContainer` e `createStackNavigator<RootStackParamList>()` para as cinco rotas `Home`, `Discover`, `Library`, `GameDetails` e `ManageLibraryEntry`. Os tipos dos parâmetros estão em [`types.ts`](src/navigation/types.ts).

```mermaid
flowchart TD
    Home["HomeScreen"]
    Discover["DiscoverScreen"]
    Library["LibraryScreen"]
    Details["GameDetailsScreen"]
    Manage["ManageLibraryEntryScreen"]

    Home --> Discover
    Home --> Library
    Home --> Details
    Discover --> Details
    Library --> Details
    Library --> Manage
    Details --> Manage
```

`GameDetails` recebe `{ game: RawgGame }`. `ManageLibraryEntry` recebe `{ game: RawgGame; entry?: LibraryEntry }`: sem `entry`, cria uma entrada; com `entry`, edita-a. Ao guardar ou cancelar, o ecrã regressa ao ecrã anterior da Stack.

### HomeScreen

[`HomeScreen.tsx`](src/features/home/screens/HomeScreen.tsx) apresenta uma seleção obtida por `rawgApi.getTopRated(10)`: o primeiro jogo aparece como destaque e os restantes numa lista horizontal. Cada jogo abre os detalhes. O ecrã apresenta também o total e as contagens por estado da biblioteca, com ações para abrir Explorar e Biblioteca.

**Componentes reutilizados:** `SectionHeader`, `GameCard`, `LoadingState`, `EmptyState`, `PrimaryButton` e `RawgAttribution`. Ações encaminham para Discover, Library ou GameDetails.

### DiscoverScreen

[`DiscoverScreen.tsx`](src/features/discover/screens/DiscoverScreen.tsx) permite pesquisar jogos por nome na RAWG. A pesquisa é atrasada 300 ms após a escrita, apresenta carregamento, resultados ou mensagens de erro/vazio e abre `GameDetails` ao selecionar um resultado. A grelha adapta o número de colunas à largura do ecrã.

**Componentes reutilizados:** `GameCard`, `PrimaryButton`, `LoadingState`, `EmptyState` e `RawgAttribution`. Cada resultado passa o objeto `RawgGame` para GameDetails.

### GameDetailsScreen

[`GameDetailsScreen.tsx`](src/features/games/screens/GameDetailsScreen.tsx) apresenta artwork, metadados, classificações disponíveis e descrição. Se o jogo recebido não incluir descrição, pede os detalhes completos à RAWG. Se o jogo já estiver na biblioteca, mostra o estado, a plataforma e a classificação pessoal, permitindo editar ou remover a entrada; caso contrário, permite adicioná-lo.

**Componentes reutilizados:** `SectionHeader`, `StatusBadge`, `PrimaryButton`, `LoadingState` e `RawgAttribution`. Ações de adicionar ou editar abrem ManageLibraryEntry; o botão de remoção pede confirmação.

### LibraryScreen

[`LibraryScreen.tsx`](src/features/library/screens/LibraryScreen.tsx) mostra contagens por estado, pesquisa por nome, filtros horizontais e cartões dos jogos guardados. Cada cartão abre detalhes e oferece ações para editar ou eliminar, sendo a remoção confirmada por diálogo. A grelha altera o número de colunas consoante a largura disponível.

**Componentes reutilizados:** `StatusBadge`, `EmptyState` e `RawgAttribution`. As ações abrem GameDetails ou ManageLibraryEntry, ou removem a entrada após confirmação.

### ManageLibraryEntryScreen

[`ManageLibraryEntryScreen.tsx`](src/features/library/screens/ManageLibraryEntryScreen.tsx) é o formulário comum de criação e edição. Permite escolher um dos quatro estados, indicar plataforma, introduzir uma classificação pessoal opcional e escrever uma opinião opcional com limite de 300 caracteres. Apresenta erros junto ao estado, plataforma ou classificação quando aplicável. Em modo de edição, também permite remover a entrada.

**Componentes reutilizados:** `SectionHeader`, `StatusBadge`, `PrimaryButton` e `RawgAttribution`. Guardar ou cancelar regressa ao ecrã de origem.

## Componentes reutilizáveis

As Props são tipadas localmente em cada componente através de um alias `Props`; não são todas exportadas como parte de uma API pública.

| Componente | Responsabilidade e utilização | Props principais |
|---|---|---|
| [`GameCard.tsx`](src/components/GameCard.tsx) | Cartão com imagem, classificação RAWG e metadados; usado na Home e nos resultados Discover. | `game: RawgGame`; `onPress: (game: RawgGame) => void`; `variant?: 'default' \| 'compact'`; `fullWidth?: boolean`; `cardWidth?: number`. |
| [`EmptyState.tsx`](src/components/EmptyState.tsx) | Mensagem para listas ou pesquisas sem conteúdo. | `message: string`; `title?: string`; `icon?: string`. |
| [`LoadingState.tsx`](src/components/LoadingState.tsx) | Indicador de carregamento com mensagem opcional. | `message?: string`. |
| [`PrimaryButton.tsx`](src/components/PrimaryButton.tsx) | Botão de ação com variantes de largura, contorno e estado desativado. | `title: string`; `onPress: () => void`; `disabled?: boolean`; `outline?: boolean`; `fullWidth?: boolean`. |
| [`SectionHeader.tsx`](src/components/SectionHeader.tsx) | Título e subtítulo de secção, opcionalmente com ação. | `title: string`; `subtitle?: string`; `onPress?: () => void`; `actionTitle?: string`. |
| [`StatusBadge.tsx`](src/components/StatusBadge.tsx) | Etiqueta visual para um estado da biblioteca; pode ser compacta ou interativa. | `status: LibraryStatus`; `style?: StyleProp<ViewStyle>`; `compact?: boolean`; `onPress?: () => void`. |
| [`RawgAttribution.tsx`](src/components/RawgAttribution.tsx) | Crédito clicável para a RAWG, sem Props. | — |

## Estado e modelo de dados

[`LibraryContext.tsx`](src/features/library/context/LibraryContext.tsx) define `LibraryContext`, `LibraryProvider` e `useLibrary`. O `LibraryProvider`, montado em `App.tsx`, mantém as entradas num `useState<LibraryEntry[]>([])`. O hook `useLibrary` lança um erro explícito se for usado fora do Provider.

O modelo [`LibraryEntry`](src/features/library/types.ts) é:

| Campo | Tipo | Significado |
|---|---|---|
| `gameId` | `number` | Identificador do jogo RAWG; também é usado para evitar duplicados. |
| `game` | `RawgGame` | Dados do jogo provenientes do catálogo. |
| `status` | `LibraryStatus` | Um de `Quero jogar`, `A jogar`, `Terminado` ou `Abandonado`. |
| `platform` | `string` | Plataforma indicada pelo utilizador. |
| `personalRating` | `number \| null` | Classificação pessoal opcional entre 0 e 10. |
| `review` | `string` | Opinião pessoal opcional, limitada a 300 caracteres no formulário. |

As operações estão no contexto:

- `addEntry` adiciona uma entrada, mas ignora jogos cujo `gameId` já exista.
- `updateEntry` altera estado, plataforma, classificação e opinião.
- `removeEntry` elimina a entrada pelo `gameId`.
- `findEntry` e `isInLibrary` consultam a biblioteca; `countByStatus` fornece as contagens.

Os dados do catálogo RAWG e os dados pessoais têm funções diferentes: a RAWG fornece informação pública do jogo; a aplicação acrescenta os campos de acompanhamento definidos por `LibraryEntry`. A opinião é guardada na entrada, embora os cartões da biblioteca e a secção do jogo em detalhes não a apresentem atualmente.

**Persistência:** não existe armazenamento local nem remoto. O Provider começa com uma lista vazia e a biblioteca perde-se quando a aplicação reinicia ou o estado em memória é recriado.

### Hooks utilizados

- `useState` guarda resultados/carregamento e o estado local dos formulários e filtros.
- `useEffect` carrega os destaques na Home, gere a pesquisa com atraso no Discover e sincroniza títulos/detalhes quando mudam as dependências.
- `useMemo` calcula contagens por estado no contexto e resultados filtrados na biblioteca.
- `useCallback` estabiliza operações expostas pelo `LibraryContext`.

## Integração com a RAWG API

A integração está em [`rawgApi.ts`](src/services/rawg/rawgApi.ts), com os modelos de resposta em [`rawgTypes.ts`](src/services/rawg/rawgTypes.ts). A base URL é `https://api.rawg.io/api`; os pedidos usam `fetch`.

| Operação | Endpoint utilizado | Utilização |
|---|---|---|
| Destaques | `GET /games?ordering=-rating&page_size=10` | Home; obtém os jogos ordenados pela classificação RAWG. |
| Pesquisa | `GET /games?search={query}&page_size=20` | Discover; procura pelo nome e limita cada resposta a 20 resultados. |
| Detalhes | `GET /games/{gameId}` | Obtém os detalhes quando o objeto recebido ainda não inclui descrição. |

Os dados tipados incluem nome, identificador, imagem, data de lançamento, classificação, Metacritic, descrição, géneros e plataformas. A descrição passa por `stripHtml`, que remove tags e normaliza espaços. As imagens são apresentadas com `Image` do React Native, através do URL `background_image`; quando não há imagem, os cartões mostram uma superfície de substituição.

Pedidos sem sucesso HTTP lançam um erro com o status. Os ecrãs capturam erros e apresentam mensagens próprias, além de estados de carregamento e listas vazias. O JSON é convertido para os tipos TypeScript por assertions; não existe validação do schema em runtime.

Não há cache geral nem paginação implementada: embora as respostas incluam `next` e `previous`, a aplicação não os utiliza. O formulário e a biblioteca não fazem pedidos à API.

### Configuração da API Key

1. Obtém uma chave através da [documentação da RAWG API](https://rawg.io/apidocs).
2. Cria um ficheiro `.env` na raiz a partir de `.env.example`.
3. Define a variável:

```dotenv
EXPO_PUBLIC_RAWG_API_KEY=your_api_key_here
```

A aplicação apresenta o crédito **“Game data and images provided by RAWG”** através de `RawgAttribution`, que liga a `https://rawg.io`.

## Instalação e execução

### Pré-requisitos

- Node.js e npm em versões compatíveis com o Expo SDK 58. O repositório não fixa uma versão de Node.js.
- Expo Go compatível com o SDK do projeto, um emulador Android configurado ou um browser para a versão Web.
- Uma API Key da RAWG configurada localmente para carregar dados externos.

Consulta também a [referência do Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).

### Obter o projeto e instalar dependências

O diretório local analisado não tem um `remote origin` configurado, por isso não foi possível confirmar um URL de clonagem. Usa o URL publicado no GitHub quando estiver disponível e abre um terminal na pasta do projeto.

Instala as dependências declaradas:

```bash
npm install
```

Cria `.env` conforme a secção [Configuração da API Key](#configuração-da-api-key).

### Iniciar a aplicação

Inicia o servidor de desenvolvimento:

```bash
npx expo start
```

- **Expo Go:** abre a aplicação Expo Go num dispositivo compatível e lê o QR Code apresentado pelo servidor. O dispositivo e o computador devem conseguir comunicar na rede.
- **Android Emulator:** inicia previamente um emulador configurado e executa `npm run android`. O script chama `expo start --android`.
- **Web:** executa `npm run web`. O projeto declara `react-dom` e `react-native-web`, e o script chama `expo start --web`.

Comandos de verificação disponíveis:

```bash
npm run lint
npx tsc --noEmit
```

Não existe atualmente um script `test` declarado em `package.json`.

## Créditos, referências e licença

- **Dados e imagens dos jogos:** [RAWG](https://rawg.io), através da [RAWG API](https://rawg.io/apidocs).
- **Tecnologias:** Expo, React Native, React, TypeScript e React Navigation, entre as dependências listadas neste documento.
- **Contexto:** projeto individual da cadeira de Desenvolvimento de Aplicações Móveis. O repositório não identifica o nome do autor nem a instituição.
- **Licença:** o ficheiro [`LICENSE`](LICENSE) contém o texto da licença MIT e um aviso de copyright `2015-present 650 Industries, Inc. (aka Expo)`. Não foi feita uma atribuição de autoria diferente da que consta nesse ficheiro; confirma a titularidade e o enquadramento da licença antes de redistribuir o projeto.
