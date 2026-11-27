import responsabilidade from '../assets/responsabilidade.webp'
import aprendizado from '../assets/aprendizado.webp'
import privacidade from '../assets/privacidade.webp'

export const ethics = {
  category: 'Lição em destaque',
  title: 'Ética: como escolher quando não é simples?',
  description: 'Entenda virtude, dever e consequências com exemplos da vida real.',
  body: [
    'Imagine que um amigo pede a resposta de uma atividade que será avaliada. O que vale mais nessa situação: ajudar o amigo, respeitar a regra ou pensar no que pode acontecer com a turma?',
    'A ética das virtudes pergunta que tipo de pessoa você quer ser. A ética do dever olha para as regras que orientam a decisão. Já o consequencialismo avalia os efeitos da ação. Como cada perspectiva responderia ao pedido do seu amigo?',
  ],
}

export const debate = {
  category: 'Ponto de debate',
  title: 'IA na escola: ajuda ou atalho?',
  description: 'Escolha uma posição. Comece o debate.',
  body: [
    'Quando uma ferramenta de IA explica um conceito difícil, ela pode ajudar no estudo. Quando entrega uma resposta inteira, vale perguntar quanto daquela atividade o estudante conseguiu fazer por conta própria.',
    'Em duplas, escolham um uso de IA na escola e proponham uma regra para ele. Depois, pensem em uma situação em que essa regra seria difícil de aplicar.',
  ],
}

export const practice = {
  category: 'Atividade',
  title: 'Praticar argumentação',
  body: [
    'Escolha uma pergunta da home e escreva sua resposta em uma frase. Dê um motivo para defendê-la e um exemplo concreto.',
    'Agora escreva a melhor objeção que você conseguir imaginar. Releia sua resposta e veja se mudaria alguma parte dela.',
  ],
}

export const news = [
  {
    id: 'responsabilidade',
    category: 'Tecnologia e sociedade',
    title: 'Quem decide o que a IA pode fazer?',
    description: 'Entre inovação e responsabilidade, surgem novas perguntas sobre as regras que orientam a tecnologia.',
    image: responsabilidade,
    body: ['Uma escola, uma empresa e um estudante podem ter ideias diferentes sobre os limites da IA. Uma forma de discutir a questão é perguntar quem toma a decisão e quem vive as consequências dela.'],
  },
  {
    id: 'aprendizado',
    category: 'Vida escolar',
    title: 'Colar com IA ou aprender com IA?',
    description: 'A mesma ferramenta pode servir para revisar a matéria ou pular uma atividade.',
    image: aprendizado,
    body: ['Depois de usar uma ferramenta de IA, tente explicar o conteúdo com suas palavras e resolver um exemplo novo. Se você ainda depende da resposta pronta, volte ao ponto em que teve dificuldade.'],
  },
  {
    id: 'privacidade',
    category: 'Cidadania digital',
    title: 'Privacidade também se aprende na escola',
    description: 'Consentimento, dados e escolhas no cotidiano escolar.',
    image: privacidade,
    body: ['Antes de postar uma foto da turma, pergunte às pessoas que aparecem se elas concordam com a publicação. A conversa ajuda a entender quem pode decidir como aquela imagem será usada.'],
  },
]
