import type { GiftMode, ThemeKey } from './types'

export interface EventType {
  id: string
  label: string
  emoji: string
  /** Como o tipo entra na sugestão de título: "Chá de bebê de …". */
  template: keyof typeof TEMPLATES
}

export const EVENT_TYPES: EventType[] = [
  { id: 'casa-nova', label: 'Chá de casa nova', emoji: '🏡', template: 'casa' },
  { id: 'cha-de-bebe', label: 'Chá de bebê', emoji: '👶', template: 'bebe' },
  { id: 'casamento', label: 'Casamento', emoji: '💍', template: 'casamento' },
  { id: 'aniversario', label: 'Aniversário', emoji: '🎂', template: 'aniversario' },
  { id: 'cha-de-panela', label: 'Chá de panela', emoji: '🍳', template: 'casa' },
  { id: 'cha-de-cozinha', label: 'Chá de cozinha', emoji: '🍽️', template: 'casa' },
  { id: 'noivado', label: 'Noivado', emoji: '💑', template: 'casamento' },
  { id: 'cha-de-fraldas', label: 'Chá de fraldas', emoji: '🍼', template: 'bebe' },
  { id: 'cha-revelacao', label: 'Chá revelação', emoji: '💛', template: 'bebe' },
  { id: 'quinze-anos', label: 'Quinze anos', emoji: '👑', template: 'aniversario' },
  { id: 'formatura', label: 'Formatura', emoji: '🎓', template: 'aniversario' },
  { id: 'festa-infantil', label: 'Festa infantil', emoji: '🎈', template: 'aniversario' },
  { id: 'bodas', label: 'Bodas', emoji: '💎', template: 'casamento' },
  { id: 'natal', label: 'Natal', emoji: '🎄', template: 'generico' },
  { id: 'dia-dos-namorados', label: 'Dia dos namorados', emoji: '❤️', template: 'generico' },
  { id: 'festa-do-pet', label: 'Festinha do pet', emoji: '🐾', template: 'generico' },
  { id: 'material-escolar', label: 'Material escolar', emoji: '📚', template: 'generico' },
  { id: 'outro', label: 'Outra ocasião', emoji: '✨', template: 'generico' },
]

export const eventTypeById = (id: string) =>
  EVENT_TYPES.find((t) => t.id === id) ?? EVENT_TYPES[EVENT_TYPES.length - 1]

export interface ModeInfo {
  id: GiftMode
  label: string
  emoji: string
  action: string
  description: string
}

export const MODES: ModeInfo[] = [
  {
    id: 'dinheiro',
    label: 'Em dinheiro',
    emoji: '💸',
    action: 'Presentear',
    description:
      'O convidado escolhe o presente e paga o valor por Pix ou cartão. Você recebe o dinheiro e compra quando quiser.',
  },
  {
    id: 'vaquinha',
    label: 'Vaquinha',
    emoji: '🤝',
    action: 'Contribuir',
    description:
      'Para os presentes maiores: cada convidado dá uma parte e a lista mostra quanto falta para fechar a meta.',
  },
  {
    id: 'loja',
    label: 'Comprar na loja',
    emoji: '🛍️',
    action: 'Ver na loja',
    description:
      'Você cola o link do produto em qualquer loja. O convidado compra lá e avisa na lista que já comprou.',
  },
  {
    id: 'livre',
    label: 'Presente livre',
    emoji: '🎀',
    action: 'Vou dar este',
    description:
      'Você só descreve o que gostaria de ganhar. O convidado compra onde preferir e marca o presente como reservado.',
  },
]

export const modeById = (id: GiftMode) => MODES.find((m) => m.id === id) ?? MODES[0]

export interface ThemeInfo {
  id: ThemeKey
  label: string
  color: string
  wash: string
}

export const THEMES: ThemeInfo[] = [
  { id: 'framboesa', label: 'Framboesa', color: '#D92B63', wash: '#FDECF2' },
  { id: 'oceano', label: 'Oceano', color: '#2F62D8', wash: '#E8EFFD' },
  { id: 'floresta', label: 'Floresta', color: '#0F7F68', wash: '#E3F5F0' },
  { id: 'ameixa', label: 'Ameixa', color: '#7A3FC4', wash: '#F1E9FB' },
  { id: 'tangerina', label: 'Tangerina', color: '#C24E18', wash: '#FDEEE4' },
]

export const themeById = (id: ThemeKey) => THEMES.find((t) => t.id === id) ?? THEMES[0]

export const GIFT_EMOJIS = [
  '🎁', '🍳', '🍽️', '🥂', '☕', '🛏️', '🛋️', '🧺', '🪴', '🖼️',
  '🧸', '🍼', '👕', '🛁', '📚', '🎧', '🎮', '👟', '🧳', '✈️',
  '📸', '💐', '🍫', '🚲', '💡', '🧹',
]

interface TemplateGift {
  name: string
  emoji: string
  price: number
  mode: GiftMode
}

export const TEMPLATES = {
  casa: [
    { name: 'Jogo de panelas antiaderentes', emoji: '🍳', price: 389.9, mode: 'dinheiro' },
    { name: 'Aparelho de jantar 20 peças', emoji: '🍽️', price: 329, mode: 'dinheiro' },
    { name: 'Jogo de cama queen', emoji: '🛏️', price: 249.9, mode: 'dinheiro' },
    { name: 'Jogo de toalhas', emoji: '🧺', price: 139.9, mode: 'dinheiro' },
    { name: 'Cafeteira', emoji: '☕', price: 219, mode: 'dinheiro' },
    { name: 'Sofá da sala', emoji: '🛋️', price: 2400, mode: 'vaquinha' },
    { name: 'Luminária de mesa', emoji: '💡', price: 159.9, mode: 'dinheiro' },
    { name: 'Uma planta para a varanda', emoji: '🪴', price: 0, mode: 'livre' },
  ],
  bebe: [
    { name: 'Berço', emoji: '🛏️', price: 1290, mode: 'vaquinha' },
    { name: 'Kit de mamadeiras', emoji: '🍼', price: 119.9, mode: 'dinheiro' },
    { name: 'Banheira com suporte', emoji: '🛁', price: 229, mode: 'dinheiro' },
    { name: 'Kit de bodies 0 a 3 meses', emoji: '👕', price: 99.9, mode: 'dinheiro' },
    { name: 'Móbile para o berço', emoji: '🧸', price: 149.9, mode: 'dinheiro' },
    { name: 'Livrinhos de pano', emoji: '📚', price: 59.9, mode: 'dinheiro' },
    { name: 'Pacote de fraldas tamanho P', emoji: '🎁', price: 0, mode: 'livre' },
  ],
  casamento: [
    { name: 'Passagens da lua de mel', emoji: '✈️', price: 3500, mode: 'vaquinha' },
    { name: 'Jantar a dois na viagem', emoji: '🥂', price: 350, mode: 'dinheiro' },
    { name: 'Jogo de malas', emoji: '🧳', price: 799, mode: 'dinheiro' },
    { name: 'Cafeteira expresso', emoji: '☕', price: 649, mode: 'dinheiro' },
    { name: 'Aparelho de jantar', emoji: '🍽️', price: 489, mode: 'dinheiro' },
    { name: 'Enxoval de cama', emoji: '🛏️', price: 420, mode: 'dinheiro' },
    { name: 'Álbum de fotos', emoji: '📸', price: 280, mode: 'dinheiro' },
    { name: 'Quadro para a sala', emoji: '🖼️', price: 0, mode: 'livre' },
  ],
  aniversario: [
    { name: 'Fone bluetooth', emoji: '🎧', price: 299, mode: 'dinheiro' },
    { name: 'Tênis de corrida', emoji: '👟', price: 499, mode: 'vaquinha' },
    { name: 'Jogo novo', emoji: '🎮', price: 249, mode: 'dinheiro' },
    { name: 'Vale-livros', emoji: '📚', price: 120, mode: 'dinheiro' },
    { name: 'Caixa de chocolates', emoji: '🍫', price: 79.9, mode: 'dinheiro' },
    { name: 'Uma surpresa', emoji: '🎁', price: 0, mode: 'livre' },
  ],
  generico: [
    { name: 'Vaquinha da festa', emoji: '🎁', price: 600, mode: 'vaquinha' },
    { name: 'Buquê de flores', emoji: '💐', price: 90, mode: 'dinheiro' },
    { name: 'Caixa de chocolates', emoji: '🍫', price: 79.9, mode: 'dinheiro' },
    { name: 'Um livro que você ama', emoji: '📚', price: 0, mode: 'livre' },
  ],
} satisfies Record<string, TemplateGift[]>

export const FAQ = [
  {
    q: 'Preciso pagar para criar uma lista?',
    a: 'Não. Criar, editar e compartilhar a lista não tem custo.',
  },
  {
    q: 'Posso colocar presentes de lojas diferentes?',
    a: 'Pode. Cada presente é independente: um pode levar para uma loja, outro pode ser recebido em dinheiro e outro pode ser uma vaquinha, tudo na mesma lista.',
  },
  {
    q: 'Como recebo o dinheiro dos presentes?',
    a: 'Cadastre sua chave Pix nos ajustes da lista. Quem escolher Pix vê um QR code com o valor certo e paga direto para a sua conta: o site não recebe nem guarda o dinheiro, então confira os pagamentos no extrato do seu banco.',
  },
  {
    q: 'O convidado precisa criar conta?',
    a: 'Não. Quem recebe o link escolhe o presente, informa o nome e, se quiser, deixa um recado.',
  },
  {
    q: 'Como a lista evita presentes repetidos?',
    a: 'Assim que alguém escolhe um presente, ele aparece como já presenteado para os próximos convidados. Nas vaquinhas, a lista mostra quanto já foi arrecadado e quanto falta.',
  },
  {
    q: 'O que é o modo surpresa?',
    a: 'Com ele ligado, o painel mostra que o presente foi dado, mas esconde o nome de quem deu até você decidir revelar.',
  },
  {
    q: 'Dá para confirmar presença pela lista?',
    a: 'Dá. Se você ativar a confirmação de presença, a página dos convidados ganha um formulário e o painel soma quantas pessoas vão.',
  },
  {
    q: 'Posso mudar a lista depois de compartilhar?',
    a: 'Pode mudar título, data, cor, descrição e presentes a qualquer momento. O link continua o mesmo.',
  },
]
