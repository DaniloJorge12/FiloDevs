import responsabilidade from '../assets/responsabilidade.webp'
import aprendizado from '../assets/aprendizado.webp'
import privacidade from '../assets/privacidade.webp'

const ethics = {
  category: 'Lição em destaque',
  title: 'Ética: como escolher quando não é simples?',
  description: 'Entenda virtude, dever e consequências com exemplos da vida real.',
  body: [
    'Imagine que um amigo pede a resposta de uma atividade que será avaliada. O que vale mais nessa situação: ajudar o amigo, respeitar a regra ou pensar no que pode acontecer com a turma?',
    'A ética das virtudes pergunta que tipo de pessoa você quer ser. A ética do dever olha para as regras que orientam a decisão. Já o consequencialismo avalia os efeitos da ação. Como cada perspectiva responderia ao pedido do seu amigo?',
  ],
}

const debate = {
  category: 'Ponto de debate',
  title: 'IA na escola: ajuda ou atalho?',
  description: 'Escolha uma posição. Comece o debate.',
  body: [
    'Quando uma ferramenta de IA explica um conceito difícil, ela pode ajudar no estudo. Quando entrega uma resposta inteira, vale perguntar quanto daquela atividade o estudante conseguiu fazer por conta própria.',
    'Em duplas, escolham um uso de IA na escola e proponham uma regra para ele. Depois, pensem em uma situação em que essa regra seria difícil de aplicar.',
  ],
}

export async function getHome() {
  return { ethics, debate }
}

const subjects = [
  {
    id: 'etica',
    name: 'Ética',
    description: 'Como agir quando não é simples? Virtude, dever e consequências.',
    title: 'Como agir quando não é simples?',
    subtitle: 'Virtude, dever e consequências',
    introduction:
      'A ética examina as razões das nossas escolhas. A gente pode justificar uma decisão diante das pessoas que serão afetadas por ela?',
    image: aprendizado,
    concepts: [
      [
        'Virtude · Aristóteles',
        'O caráter se forma na prática. Uma escolha corajosa exige perceber a diferença entre enfrentar um risco e agir por impulso.',
      ],
      [
        'Dever · Kant',
        'Pergunte se a regra que você segue poderia valer para todo mundo e se ela respeita as pessoas envolvidas.',
      ],
      [
        'Consequências · Mill',
        'Observe como cada escolha afeta o bem-estar das pessoas, inclusive de quem não participa da decisão.',
      ],
    ],
    situation:
      'Uma colega pede a resposta de uma questão antes da prova. Você pode entregar a resposta pronta ou explicar o raciocínio.',
    question: 'Qual ajuda é honesta e também útil?',
    related: 'aprendizado',
  },
  {
    id: 'politica',
    name: 'Política',
    description: 'Como viver juntos? Justiça, poder e participação.',
    title: 'Quem decide o que vale para todos?',
    subtitle: 'Justiça, poder e participação',
    introduction:
      'A filosofia política examina quem cria as regras da vida em comum e em que condições elas podem ser consideradas justas.',
    concepts: [
      [
        'Justiça',
        'Distribuir recursos em partes iguais é uma possibilidade. Outra é considerar as necessidades diferentes de cada pessoa.',
      ],
      ['Poder', 'Quem define a pauta de uma conversa já influencia quais problemas podem ser discutidos.'],
      [
        'Participação',
        'Uma decisão coletiva depende de quem consegue falar, ser ouvido e pedir que a decisão seja revista.',
      ],
    ],
    situation:
      'A escola tem verba para reformar a quadra ou ampliar a biblioteca. Cada turma usa esses espaços de um jeito.',
    question: 'Como organizar uma decisão em que todos possam participar?',
    related: 'responsabilidade',
  },
  {
    id: 'conhecimento',
    name: 'Conhecimento',
    description: 'Como sabemos o que sabemos? Razão, experiência e evidência.',
    title: 'O que faz uma ideia virar conhecimento?',
    subtitle: 'Razão, experiência e evidência',
    introduction:
      'Uma crença pode coincidir com os fatos por sorte. Para avaliar o que sabemos, também precisamos examinar como chegamos à conclusão.',
    concepts: [
      ['Razão', 'Um argumento ajuda a verificar se a conclusão se sustenta a partir das razões apresentadas.'],
      [
        'Experiência',
        'A observação ajuda a testar ideias. Repetir a experiência pode mostrar se o primeiro resultado foi um caso isolado.',
      ],
      [
        'Evidência',
        'Uma fonte pode parecer convincente. Vale olhar de onde vieram os dados e se há outra maneira de verificá-los.',
      ],
    ],
    situation:
      'Duas postagens dão explicações diferentes para o mesmo fato. Ambas citam números, mas só uma mostra a origem deles.',
    question: 'O que você verificaria primeiro?',
    related: 'aprendizado',
  },
  {
    id: 'estetica',
    name: 'Estética',
    description: 'Por que a arte nos faz pensar? Arte, beleza e interpretação.',
    title: 'Por que a arte nos faz pensar?',
    subtitle: 'Arte, beleza e interpretação',
    introduction:
      'A estética investiga como percebemos uma obra e por que o mesmo trabalho pode provocar reações tão diferentes.',
    concepts: [
      ['Forma', 'Cor, ritmo e composição orientam o olhar e podem mudar a maneira como entendemos uma cena.'],
      ['Contexto', 'Saber onde e quando uma obra foi feita pode trazer à tona detalhes que passaram despercebidos.'],
      ['Interpretação', 'Duas leituras podem ser diferentes e ainda encontrar apoio em elementos da mesma obra.'],
    ],
    situation: 'Uma turma vê um mural como arte. Outra acha que ele atrapalha o espaço onde foi pintado.',
    question: 'O lugar da obra muda o que ela significa?',
    related: 'regra',
  },
]

const explore = [
  {
    id: 'dicas',
    title: 'Dicas',
    description: 'Leia melhor, argumente com clareza e prepare-se para o vestibular.',
    items: [
      { title: 'Encontre a tese', text: 'Depois de ler, escreva em uma frase o que o autor está tentando defender.' },
      {
        title: 'Teste o argumento',
        text: 'Procure um exemplo em que a conclusão falhe e releia as razões apresentadas.',
      },
    ],
  },
  {
    id: 'videos',
    title: 'Vídeos',
    description: 'Aulas curtas sobre questões de filosofia.',
    items: [],
  },
  {
    id: 'carreiras',
    title: 'Carreiras',
    description: 'Conecte pensamento crítico e formação técnica.',
    items: [
      {
        title: 'Desenvolvimento de sistemas',
        text: 'Ao projetar um sistema, pense em quais dados ele realmente precisa coletar e quem terá acesso a eles.',
      },
      {
        title: 'Comunicação',
        text: 'Compare fontes e observe quais pontos de vista ficaram de fora antes de publicar uma informação.',
      },
    ],
  },
  {
    id: 'estagio',
    title: 'Estágio',
    description: 'Prepare seus próximos passos no mundo do trabalho.',
    items: [
      {
        title: 'Organize seus projetos',
        text: 'Escolha um trabalho da escola e descreva o problema, sua contribuição e o resultado.',
      },
      {
        title: 'Prepare-se para a conversa',
        text: 'Leve um exemplo de como resolveu um problema em equipe e uma pergunta sobre a rotina da vaga.',
      },
    ],
  },
]

export async function getLibrary() {
  return subjects
}

export async function getExplore() {
  return explore
}

export async function getLessons() {
  const topics = [
    ['etica', 'Ética no dia a dia', 'Virtude, dever e consequências a partir de uma escolha na escola.', aprendizado],
    [
      'argumentacao',
      'Como construir um argumento',
      'Identifique a tese, as razões que a sustentam e uma possível objeção.',
      responsabilidade,
    ],
    ['politica', 'Justiça e participação', 'Pense em quem decide as regras e em quem é afetado por elas.', privacidade],
    [
      'conhecimento',
      'O que conta como evidência?',
      'Compare fontes e examine o que sustenta uma afirmação.',
      aprendizado,
    ],
    ['estetica', 'Arte e interpretação', 'Observe como a forma e o contexto mudam o sentido de uma obra.', privacidade],
    [
      'tecnologia',
      'Quem decide sobre a tecnologia?',
      'Uma conversa sobre regras, escolhas e responsabilidade.',
      responsabilidade,
    ],
    [
      'virtude',
      'Aristóteles e os hábitos',
      'Reflita sobre a relação entre as escolhas de hoje e o caráter.',
      aprendizado,
    ],
    [
      'privacidade',
      'Privacidade na escola',
      'Discuta o que muda quando uma foto da turma circula na internet.',
      privacidade,
    ],
  ]

  return topics.map(([id, title, description, image]) => ({
    id,
    title,
    description,
    image,
    webm: id === 'etica' ? `${import.meta.env.BASE_URL}aulas/etica-no-dia-a-dia.webm` : null,
    src: id === 'etica' ? `${import.meta.env.BASE_URL}aulas/etica-no-dia-a-dia.mp4` : null,
  }))
}

export const quiz_questions = [
  {
    prompt: 'Ao respeitar uma regra que poderia valer para todos, de qual perspectiva o estudante se aproxima?',
    options: [
      'Buscar apenas prazer imediato.',
      'Agir por dever, segundo Kant.',
      'Obedecer por medo de punição.',
      'Seguir a preferência da maioria.',
    ],
    correct: 1,
  },
  {
    prompt: 'Qual alternativa apresenta uma razão para defender a tese de que a escola deve incentivar o debate?',
    options: [
      'A escola deve incentivar o debate.',
      'O debate é assunto desta semana.',
      'O debate ajuda a avaliar argumentos e a ouvir objeções.',
      'Todo mundo concorda comigo.',
    ],
    correct: 2,
  },
  {
    prompt:
      'A escola precisa escolher entre ampliar a biblioteca e reformar a quadra. Qual decisão amplia a participação?',
    options: [
      'Ouvir as turmas, publicar os critérios e explicar a decisão.',
      'Ouvir apenas quem usa a quadra.',
      'Escolher em segredo para evitar discussão.',
      'Pedir que uma pessoa decida por todos.',
    ],
    correct: 0,
  },
]
