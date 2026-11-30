import aprendizado from '../assets/aprendizado.webp'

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
  return { debate }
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

export async function getLibrary() {
  return subjects
}
