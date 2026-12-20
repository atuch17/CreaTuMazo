import React, { useEffect, useMemo, useRef, useState } from 'react';

type TemplateId = 'fantasia' | 'fiesta' | 'minimal' | 'retro' | 'neon' | 'bosque' | 'oceano' | 'dulce';
type Rarity = 'comun' | 'rara' | 'epica' | 'legendaria';
type StyleId = 'coleccionable' | 'baraja' | 'explosivo' | 'fiesta' | 'minimal' | 'colores' | 'cromos';
type BackMargin = 'none' | 'thin' | 'wide';
interface CardData {
  id: string;
  title: string;
  subtitle: string;
  cost: string;
  text: string;
  emoji: string;
  image: string;
  template: TemplateId;
  backText: string;
  backEmoji: string;
  backTemplate: TemplateId;
  backImage: string;
  ownBack: boolean;
  backMargin: BackMargin;
  rarity: Rarity;
  qty: number;
  accent: string;
  rating?: string;
  position?: string;
  badge?: string;
  stats?: string[];
}
interface BackData { text: string; emoji: string; image: string; template: TemplateId; margin: BackMargin; }
interface PrintCfg { cols: number; rows: number; gap: number; margin: boolean; cutMarks: boolean; size: 'poker' | 'euro' | 'mini'; }

const TEMPLATES: Record<TemplateId, { name: string; bg: string; flat: string; panel: string; accent: string; ink: string; soft: string }> = {
  fantasia: { flat: '#6d28d9', name: 'Fantasía', bg: 'linear-gradient(160deg,#312e81,#7c3aed 55%,#db2777)', panel: 'rgba(255,255,255,.92)', accent: '#f59e0b', ink: '#1e1b4b', soft: '#ede9fe' },
  fiesta: { flat: '#ec4899', name: 'Fiesta', bg: 'linear-gradient(160deg,#f97316,#ec4899 55%,#8b5cf6)', panel: 'rgba(255,255,255,.94)', accent: '#fde047', ink: '#500724', soft: '#fce7f3' },
  minimal: { flat: '#e2e8f0', name: 'Minimal', bg: 'linear-gradient(160deg,#f8fafc,#e2e8f0)', panel: '#ffffff', accent: '#0f172a', ink: '#0f172a', soft: '#f1f5f9' },
  retro: { flat: '#b45309', name: 'Retro', bg: 'linear-gradient(160deg,#78350f,#b45309 55%,#f59e0b)', panel: '#fffbeb', accent: '#92400e', ink: '#451a03', soft: '#fef3c7' },
  neon: { flat: '#0891b2', name: 'Neón', bg: 'linear-gradient(160deg,#020617,#164e63 55%,#22d3ee)', panel: 'rgba(255,255,255,.94)', accent: '#e879f9', ink: '#082f49', soft: '#cffafe' },
  bosque: { flat: '#15803d', name: 'Bosque', bg: 'linear-gradient(160deg,#052e16,#166534 55%,#65a30d)', panel: '#f0fdf4', accent: '#facc15', ink: '#052e16', soft: '#dcfce7' },
  oceano: { flat: '#0284c7', name: 'Océano', bg: 'linear-gradient(160deg,#0c4a6e,#0284c7 55%,#2dd4bf)', panel: 'rgba(255,255,255,.94)', accent: '#fb7185', ink: '#082f49', soft: '#e0f2fe' },
  dulce: { flat: '#f472b6', name: 'Dulce', bg: 'linear-gradient(160deg,#fdf2f8,#f9a8d4 55%,#c084fc)', panel: '#ffffff', accent: '#db2777', ink: '#500724', soft: '#fce7f3' },
};
const SIZES = { poker: { name: 'Póker 63×88 mm', w: 63, h: 88 }, euro: { name: 'Euro 59×92 mm', w: 59, h: 92 }, mini: { name: 'Mini 44×68 mm', w: 44, h: 68 } };
const uid = () => Math.random().toString(36).slice(2, 9);
const mk = (p: Partial<CardData>): CardData => ({ id: uid(), title: 'Nueva carta', subtitle: 'Tipo', cost: '1', text: 'Escribe aquí el efecto de la carta.', emoji: '🃏', image: '', template: 'fantasia', backText: '', backEmoji: '✨', backTemplate: 'fantasia', backImage: '', ownBack: false, backMargin: 'thin', rarity: 'comun', qty: 1, accent: '', rating: '90', position: 'DC', badge: '🇪🇸', stats: ['90','85','80','88','40','75'], ...p });

const SAMPLE: CardData[] = [
  mk({ title: 'Dragón de la siesta', subtitle: 'Criatura legendaria', cost: '7', emoji: '🐉', text: 'Duerme 20 horas. Si alguien lo despierta, roba 3 cartas y pide perdón.', template: 'fantasia' }),
  mk({ title: 'Bizum inesperado', subtitle: 'Evento', cost: '2', emoji: '💸', text: 'Un amigo te devuelve lo de la cena sin que se lo pidas. Ganas 5 de moral.', template: 'fiesta' }),
  mk({ title: 'Café perfecto', subtitle: 'Poción', cost: '1', emoji: '☕', text: 'Recuperas toda tu energía. No funciona antes de las 7:00, nadie es perfecto.', template: 'minimal' }),
  mk({ title: 'Abuela Encarna', subtitle: 'Aliada', cost: '3', emoji: '🍅', text: 'Su salsa de tomate cura 4 puntos y hace que todos repitan.', template: 'retro' }),
  mk({ title: 'Pato legendario', subtitle: 'Criatura acuática', cost: '5', emoji: '🦆', text: 'Cuac. Todos los patos del estanque ganan +1/+1 y mucha autoestima.', template: 'fiesta' }),
  mk({ title: 'WiFi caído', subtitle: 'Maldición', cost: '4', emoji: '📵', text: 'El jugador objetivo mira al router. El router no responde. Pierde un turno.', template: 'minimal' }),
  mk({ title: 'Espada de cartón', subtitle: 'Objeto', cost: '2', emoji: '🗡️', text: '+3 de imaginación. Se rompe si llueve o si tu madre la tira.', template: 'fantasia' }),
  mk({ title: 'Última croqueta', subtitle: 'Tesoro', cost: '6', emoji: '🍽️', text: 'Todos la miran. Nadie se atreve. Quien la coja gana la partida y el respeto eterno.', template: 'retro' }),
  mk({ title: 'Modo avión', subtitle: 'Hechizo', cost: '3', emoji: '✈️', text: 'Desconectas del mundo 1 turno. Vuelves con 27 notificaciones.', template: 'minimal' }),
];
const SAMPLE_BACK: BackData = { text: 'CreaTuMazo', emoji: '🃏', image: '', template: 'fantasia', margin: 'thin' };
const STYLES: Record<StyleId,{name:string;desc:string;icon:string}> = {
  coleccionable:{name:'Coleccionable',desc:'Coste, rareza y caja de texto',icon:'🐉'},
  baraja:{name:'Baraja',desc:'Número y palo en las esquinas',icon:'♠️'},
  explosivo:{name:'Explosivo',desc:'Título enorme y dibujo gigante',icon:'💥'},
  fiesta:{name:'Fiesta / preguntas',desc:'La pregunta manda',icon:'🎉'},
  minimal:{name:'Minimal',desc:'Blanco, elegante y con aire',icon:'◐'},
  colores:{name:'Colores',desc:'Óvalo blanco y número enorme',icon:'🔴'},
  cromos:{name:'Cromos',desc:'Valoración, posición y estadísticas',icon:'⚽'},
};
const CARD_COLORS = [
  { name:'Rojo', hex:'#e53935' }, { name:'Amarillo', hex:'#f9a825' }, { name:'Verde', hex:'#43a047' },
  { name:'Azul', hex:'#1e88e5' }, { name:'Negro', hex:'#212121' }, { name:'Morado', hex:'#8e24aa' },
];
const STAT_LABELS = ['RIT','TIR','PAS','REG','DEF','FIS'];
const DEFAULT_STATS = ['90','85','80','88','40','75'];
const BACK_MARGINS: Record<BackMargin,{name:string;mm:number}> = { none:{name:'Sin margen',mm:0}, thin:{name:'Fino',mm:4}, wide:{name:'Ancho',mm:8} };

interface DeckTemplate { id: string; name: string; desc: string; icon: string; deckName: string; style: StyleId; back: BackData; cards: Array<Partial<CardData>>; }
const DECK_TEMPLATES: DeckTemplate[] = [
  {
    id: 'tpl-colores', name: 'Colores', icon: '🔴', desc: 'Números y acciones en 4 colores, listo para jugar',
    deckName: 'Colores en familia', style: 'colores',
    back: { text: 'COLORES', emoji: '🎨', image: '', template: 'fiesta', margin: 'thin' },
    cards: CARD_COLORS.slice(0, 4).flatMap(c => [
      ...['0','1','2','3','4','5','6','7','8','9'].map(n => ({ title: n + ' ' + c.name.toLowerCase(), cost: n, text: '', accent: c.hex, emoji: '🎨', qty: n === '0' ? 1 : 2 })),
      { title: 'Salta turno ' + c.name.toLowerCase(), cost: '🚫', text: '¡Salta turno!', accent: c.hex, emoji: '🚫', qty: 2 },
      { title: 'Cambio de sentido ' + c.name.toLowerCase(), cost: '🔄', text: 'Cambio de sentido', accent: c.hex, emoji: '🔄', qty: 2 },
      { title: 'Roba dos ' + c.name.toLowerCase(), cost: '+2', text: 'Roba 2', accent: c.hex, emoji: '🃏', qty: 2 },
    ]).concat([
      { title: 'Comodín de color', cost: '🌈', text: 'Elige color', accent: '#212121', emoji: '🌈', qty: 4 },
      { title: 'Comodín roba cuatro', cost: '+4', text: 'Elige color y roba 4', accent: '#212121', emoji: '🌈', qty: 4 },
    ]),
  },
  {
    id: 'tpl-baraja', name: 'Baraja reducida', icon: '♠️', desc: '32 cartas: del 7 al as en los 4 palos',
    deckName: 'Mi baraja', style: 'baraja',
    back: { text: 'Mi baraja', emoji: '♠️', image: '', template: 'bosque', margin: 'thin' },
    cards: [['♠️','Picas'],['♥️','Corazones'],['♦️','Diamantes'],['♣️','Tréboles']].flatMap(([suit, name]) =>
      ['7','8','9','10','J','Q','K','A'].map(rank => ({
        title: ({ A:'As', K:'Rey', Q:'Reina', J:'Jota' } as Record<string,string>)[rank] ? ({ A:'As', K:'Rey', Q:'Reina', J:'Jota' } as Record<string,string>)[rank] + ' de ' + name.toLowerCase() : rank + ' de ' + name.toLowerCase(),
        subtitle: name, cost: rank, emoji: suit, text: '', template: 'minimal' as TemplateId,
      }))),
  },
  {
    id: 'tpl-cromos', name: 'Cromos de fútbol', icon: '⚽', desc: '9 jugadores inventados con sus estadísticas',
    deckName: 'Mi equipo de cromos', style: 'cromos',
    back: { text: 'CROMOS', emoji: '⚽', image: '', template: 'retro', margin: 'thin' },
    cards: [
      { title: 'Leo Volador', subtitle: 'FC Inventado', rating: '94', position: 'DC', badge: '🇦🇷', emoji: '⚽', stats: ['92','95','90','96','35','70'], template: 'retro' as TemplateId },
      { title: 'Cristina Gol', subtitle: 'Real Imaginario', rating: '93', position: 'EI', badge: '🇵🇹', emoji: '🏃‍♀️', stats: ['94','93','82','91','38','78'], template: 'retro' as TemplateId },
      { title: 'Marco Muro', subtitle: 'Atlético de Ejemplo', rating: '89', position: 'DFC', badge: '🇮🇹', emoji: '🧱', stats: ['62','55','70','60','94','90'], template: 'oceano' as TemplateId },
      { title: 'Sara Guantes', subtitle: 'FC Inventado', rating: '91', position: 'POR', badge: '🇪🇸', emoji: '🧤', stats: ['45','30','78','55','92','84'], template: 'bosque' as TemplateId },
      { title: 'Tomás Motor', subtitle: 'Unión de Prueba', rating: '88', position: 'MC', badge: '🇩🇪', emoji: '⚙️', stats: ['78','74','91','85','72','86'], template: 'neon' as TemplateId },
      { title: 'Nico Flecha', subtitle: 'Real Imaginario', rating: '90', position: 'ED', badge: '🇫🇷', emoji: '🚀', stats: ['97','84','80','92','36','68'], template: 'fiesta' as TemplateId },
      { title: 'Lucía Capitana', subtitle: 'FC Inventado', rating: '92', position: 'MCO', badge: '🇪🇸', emoji: '©️', stats: ['80','86','94','93','58','72'], template: 'retro' as TemplateId },
      { title: 'Pablo Tanque', subtitle: 'Atlético de Ejemplo', rating: '87', position: 'DC', badge: '🇧🇷', emoji: '💪', stats: ['74','89','68','78','45','95'], template: 'fantasia' as TemplateId },
      { title: 'Elena Lateral', subtitle: 'Unión de Prueba', rating: '86', position: 'LI', badge: '🇳🇱', emoji: '🛡️', stats: ['88','62','84','80','85','80'], template: 'dulce' as TemplateId },
    ],
  },
  {
    id: 'tpl-explosivo', name: 'Mazo explosivo', icon: '💥', desc: 'Gatos, bombas y cartas para no explotar',
    deckName: '¡No explotes!', style: 'explosivo',
    back: { text: '¡NO EXPLOTES!', emoji: '💥', image: '', template: 'fiesta', margin: 'thin' },
    cards: [
      { title: '¡Gato bomba!', subtitle: 'Peligro', emoji: '🙀', text: 'Si la robas y no la desactivas, explotas.', qty: 4, template: 'fiesta' as TemplateId },
      { title: 'Desactivar', subtitle: 'Salvación', emoji: '✂️', text: 'Corta el cable correcto. Esconde la bomba donde quieras.', qty: 6, template: 'bosque' as TemplateId },
      { title: 'Saltar turno', subtitle: 'Acción', emoji: '⏭️', text: 'Termina tu turno sin robar carta.', qty: 4, template: 'oceano' as TemplateId },
      { title: 'Atacar', subtitle: 'Acción', emoji: '⚔️', text: 'El siguiente jugador juega dos turnos seguidos.', qty: 4, template: 'retro' as TemplateId },
      { title: 'Ver el futuro', subtitle: 'Acción', emoji: '🔮', text: 'Mira en secreto las 3 primeras cartas del mazo.', qty: 5, template: 'fantasia' as TemplateId },
      { title: 'Barajar', subtitle: 'Acción', emoji: '🔀', text: 'Baraja el mazo sin mirar. Suerte.', qty: 4, template: 'neon' as TemplateId },
      { title: 'Favor', subtitle: 'Acción', emoji: '🙏', text: 'Pide una carta a otro jugador. Él elige cuál darte.', qty: 4, template: 'dulce' as TemplateId },
      { title: 'Nope', subtitle: 'Reacción', emoji: '🚫', text: 'Cancela la acción anterior. No vale contra un gato bomba.', qty: 5, template: 'minimal' as TemplateId },
      { title: 'Gato tacogato', subtitle: 'Pareja', emoji: '🌮', text: 'Con otra igual, roba una carta al azar a quien quieras.', qty: 4, template: 'fiesta' as TemplateId },
      { title: 'Gato arcoíris', subtitle: 'Pareja', emoji: '🌈', text: 'Con otra igual, roba una carta al azar a quien quieras.', qty: 4, template: 'dulce' as TemplateId },
    ],
  },
  {
    id: 'tpl-fiesta', name: 'Preguntas de fiesta', icon: '🎉', desc: '12 preguntas para romper el hielo',
    deckName: 'Preguntas de fiesta', style: 'fiesta',
    back: { text: 'Preguntas de fiesta', emoji: '🎉', image: '', template: 'fiesta', margin: 'thin' },
    cards: [
      '¿Cuál es tu talento más inútil?', '¿Qué harías con un millón mañana?',
      '¿Cuál fue tu peor cita o plan?', 'Si pudieras cenar con quien sea, ¿con quién?',
      '¿Qué canción te sabes entera sin querer?', '¿Cuál es tu mayor manía?',
      '¿Qué superpoder elegirías y para qué tontería lo usarías?', '¿Cuál es la comida que más odias?',
      '¿Qué harías si fueras invisible un día?', '¿Cuál es tu recuerdo favorito con este grupo?',
      '¿Qué app borrarías para siempre?', '¿Quién de aquí sobreviviría más en una isla desierta?',
    ].map((q, i) => ({ title: q, subtitle: 'Pregunta ' + (i + 1), emoji: ['🎤','💸','🙈','🍽️','🎵','🤪','🦸','🤢','👻','💛','📱','🏝️'][i], text: 'Responde en 30 segundos. El grupo vota la mejor respuesta.', template: (['fiesta','fantasia','oceano','retro','neon','dulce'] as TemplateId[])[i % 6] })),
  },
];
const TEMPLATES_KEY = 'creatumazo:plantillas:v1';
interface UserTemplate { id: string; name: string; deckName: string; style: StyleId; back: BackData; cards: CardData[]; }

const KEY = 'creatumazo:v1';

function load<T>(fallback: T): T {
  try { const raw = localStorage.getItem(KEY); return raw ? { ...fallback, ...JSON.parse(raw) } : fallback; } catch { return fallback; }
}

const CardFace: React.FC<{ card: CardData; back: BackData; side: 'front' | 'back'; small?: boolean; style?: StyleId; deckName?: string }> = ({ card, back, side, small, style = 'coleccionable', deckName }) => {
  const t = TEMPLATES[side === 'back' ? (card.ownBack ? (card.backTemplate ?? card.template) : back.template) : card.template];
  if (side === 'back') {
    const img = card.ownBack ? (card.backImage ?? '') : back.image;
    const margin: BackMargin = (card.ownBack ? card.backMargin : back.margin) ?? 'thin';
    return (
      <div className={`card-face card-back back-margin-${margin} back-style-${style}`} style={{ background: t.bg, color: '#fff' }}>
        <div className="back-mat">
          {img ? <img className="back-img" src={img} alt="" /> : (
            <div className="back-frame">
              <div className="back-emoji">{card.ownBack ? card.backEmoji : back.emoji}</div>
              <div className="back-title">{card.ownBack ? (card.backText || card.title) : back.text}</div>
              {!small && <div className="back-sub">hecho en casa con CreaTuMazo</div>}
            </div>
          )}
        </div>
      </div>
    );
  }
  const art = card.image ? <img src={card.image} alt="" /> : <span className="card-emoji">{card.emoji || '🃏'}</span>;
  if (style === 'baraja') {
    const red = ['♥️','♦️','♥','♦','🍅'].includes(card.emoji);
    return (
      <div className={'card-face style-baraja' + (red ? ' red' : '')}>
        <div className="corner tl"><strong>{card.cost || 'A'}</strong><span>{card.emoji || '♠️'}</span></div>
        <div className="baraja-art">{art}</div>
        <div className="baraja-title">{card.title || 'Sin título'}</div>
        {card.subtitle && <div className="baraja-sub">{card.subtitle}</div>}
        <div className="corner br"><strong>{card.cost || 'A'}</strong><span>{card.emoji || '♠️'}</span></div>
      </div>
    );
  }
  if (style === 'explosivo') {
    return (
      <div className="card-face style-explosivo" style={{ background: t.flat }}>
        {card.subtitle && <div className="boom-kicker">{card.subtitle}</div>}
        <div className="boom-title">{card.title || '¡BOOM!'}</div>
        <div className="boom-art">{art}</div>
        <div className="boom-text">{card.text}</div>
      </div>
    );
  }
  if (style === 'fiesta') {
    return (
      <div className="card-face style-fiesta" style={{ background: t.bg }}>
        <div className="party-logo">{card.subtitle || deckName || 'CreaTuMazo'}</div>
        <div className="party-emoji">{card.image ? art : <span>{card.emoji || '🎉'}</span>}</div>
        <div className="party-question">{card.title || '¿Pregunta?'}</div>
        {card.text && <div className="party-text">{card.text}</div>}
        <div className="party-foot">{deckName || 'CreaTuMazo'}</div>
      </div>
    );
  }
  if (style === 'minimal') {
    return (
      <div className="card-face style-minimal">
        <div className="min-kicker">{card.subtitle || deckName || ''}</div>
        <div className="min-title">{card.title || 'Sin título'}</div>
        <div className="min-line" style={{ background: t.flat }} />
        <div className="min-art">{art}</div>
        <div className="min-text">{card.text}</div>
        <div className="min-foot">{deckName || ''}</div>
      </div>
    );
  }
  if (style === 'colores') {
    const color = card.accent || t.flat;
    const symbol = card.cost || '0';
    const action = card.text && card.text !== 'Escribe aquí el efecto de la carta.' ? card.text : '';
    return (
      <div className="card-face style-colores" style={{ background: color }}>
        <div className="color-corner tl">{symbol}</div>
        <div className="color-oval" aria-hidden="true" />
        <div className="color-symbol" style={{ color }}>{symbol}</div>
        {action && <div className="color-action">{action}</div>}
        <div className="color-corner br">{symbol}</div>
      </div>
    );
  }
  if (style === 'cromos') {
    const stats = card.stats?.length === 6 ? card.stats : DEFAULT_STATS;
    return (
      <div className="card-face style-cromos" style={{ background: t.bg }}>
        <div className="cromo-top">
          <div className="cromo-rating">
            <strong>{card.rating || '90'}</strong>
            <span>{card.position || 'DC'}</span>
            <span className="cromo-badge">{card.badge || '⚽'}</span>
          </div>
          <div className="cromo-art">{art}</div>
        </div>
        <div className="cromo-name">{card.title || 'Jugador'}</div>
        {card.subtitle && <div className="cromo-club">{card.subtitle}</div>}
        <div className="cromo-stats">
          {stats.map((v, i) => <span key={i}><strong>{v}</strong> {STAT_LABELS[i]}</span>)}
        </div>
      </div>
    );
  }
  return (
    <div className={'card-face rarity-' + (card.rarity ?? 'comun')} style={{ background: t.bg, color: t.ink }}>
      <div className="card-head">
        <span className="card-title">{card.title || 'Sin título'}</span>
        <span className="card-cost" style={{ background: card.accent || t.accent }}>{card.cost}</span>
      </div>
      <div className="card-art" style={{ background: t.soft }}>{art}</div>
      <div className="card-type" style={{ background: t.panel }}>{card.subtitle}{card.rarity && card.rarity !== 'comun' ? ' · ' + ({ rara: '★ Rara', epica: '★★ Épica', legendaria: '★★★ Legendaria' } as Record<string,string>)[card.rarity] : ''}</div>
      <div className="card-text" style={{ background: t.panel }}>{card.text}</div>
    </div>
  );
};

export default function App() {
  const saved = useMemo(() => load({ cards: SAMPLE, back: SAMPLE_BACK, deckName: 'Mi primer mazo', deckStyle: 'coleccionable' as StyleId }), []);
  const [cards, setCards] = useState<CardData[]>(saved.cards?.length ? saved.cards : SAMPLE);
  const [back, setBack] = useState<BackData>(saved.back ?? SAMPLE_BACK);
  const [deckName, setDeckName] = useState<string>(saved.deckName ?? 'Mi primer mazo');
  const [deckStyle, setDeckStyle] = useState<StyleId>((saved as any).deckStyle ?? 'coleccionable');
  const [selId, setSelId] = useState<string>(cards[0]?.id ?? '');
  const [flipped, setFlipped] = useState(false);
  const [tab, setTab] = useState<'front' | 'back'>('front');
  const showSide = (side: 'front' | 'back') => { setTab(side); setFlipped(side === 'back'); };
  const toggleFlip = () => showSide(flipped ? 'front' : 'back');
  const [sheetSide, setSheetSide] = useState<'front' | 'back'>('front');
  const [cfg, setCfg] = useState<PrintCfg>({ cols: 3, rows: 3, gap: 4, margin: true, cutMarks: true, size: 'poker' });
  const [toast, setToast] = useState('');
  const [presenting, setPresenting] = useState(false);
  const [presentIdx, setPresentIdx] = useState(0);
  const [presentFlip, setPresentFlip] = useState(false);
  const [query, setQuery] = useState('');
  const [font, setFont] = useState('system');
  const [paperPrice, setPaperPrice] = useState(0.15);
  const [savedAt, setSavedAt] = useState('');
  const historyRef = useRef<string[]>([]);
  const importRef = useRef<HTMLInputElement>(null);
  const [warn, setWarn] = useState('');
  const [userTemplates, setUserTemplates] = useState<UserTemplate[]>(() => { try { return JSON.parse(localStorage.getItem(TEMPLATES_KEY) ?? '[]'); } catch { return []; } });
  const [templateName, setTemplateName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const backFileRef = useRef<HTMLInputElement>(null);
  const ownBackFileRef = useRef<HTMLInputElement>(null);
  const card = cards.find(c => c.id === selId) ?? cards[0];

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ cards, back, deckName, deckStyle })); setWarn(''); setSavedAt(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })); }
    catch { setWarn('⚠️ Tu mazo pesa demasiado para guardarlo en el navegador (probablemente una imagen grande). Sigue funcionando, pero al recargar puede perderse.'); }
  }, [cards, back, deckName, deckStyle]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);

  const patch = (p: Partial<CardData>) => setCards(cs => cs.map(c => c.id === card.id ? { ...c, ...p } : c));
  const addCard = () => { const c = mk({ template: card?.template ?? 'fantasia' }); setCards(cs => [...cs, c]); setSelId(c.id); showSide('front'); };
  const dupCard = () => { const c = { ...card, id: uid(), title: card.title + ' (copia)' }; setCards(cs => [...cs, c]); setSelId(c.id); showSide('front'); };
  const delCard = () => { if (cards.length <= 1) return; snapshot(); const rest = cards.filter(c => c.id !== card.id); setCards(rest); setSelId(rest[0].id); };
  const move = (dir: -1 | 1) => {
    const i = cards.findIndex(c => c.id === card.id); const j = i + dir;
    if (j < 0 || j >= cards.length) return;
    const cs = [...cards]; [cs[i], cs[j]] = [cs[j], cs[i]]; setCards(cs);
  };
  const readImage = (file: File, apply: (url: string) => void) => {
    if (file.size > 1_500_000) setToast('Imagen grande: puede que no quepa en el guardado del navegador.');
    const r = new FileReader(); r.onload = () => { const url = String(r.result); const img = new Image(); img.onload = () => { if (img.naturalWidth < 700) setToast('⚠️ Imagen pequeña (' + img.naturalWidth + 'px): al imprimir puede verse borrosa. Ideal: 750px o más de ancho.'); }; img.src = url; apply(url); }; r.readAsDataURL(file);
  };

  const printCards = useMemo(() => cards.flatMap(c => Array.from({ length: Math.max(1, c.qty || 1) }, () => c)), [cards]);
  const perSheet = cfg.cols * cfg.rows;
  const sheets = Math.ceil(printCards.length / perSheet);
  const size = SIZES[cfg.size];
  const gridW = cfg.cols * size.w + (cfg.cols - 1) * cfg.gap;
  const gridH = cfg.rows * size.h + (cfg.rows - 1) * cfg.gap;
  const fits = gridW <= 210 && gridH <= 297;
  const originX = cfg.margin ? (210 - gridW) / 2 : Math.max(0, (210 - gridW) / 2);
  const originY = cfg.margin ? (297 - gridH) / 2 : Math.max(0, (297 - gridH) / 2);
  const sheetCards = printCards.slice(0, perSheet);
  // Dorso espejado por filas (borde largo): la columna se invierte.
  const posFor = (i: number, side: 'front' | 'back') => {
    const col = i % cfg.cols, row = Math.floor(i / cfg.cols);
    const c = side === 'back' ? cfg.cols - 1 - col : col;
    return { x: originX + c * (size.w + cfg.gap), y: originY + row * (size.h + cfg.gap) };
  };


  const snapshot = () => { historyRef.current.push(JSON.stringify({ cards, back, deckName, deckStyle })); if (historyRef.current.length > 40) historyRef.current.shift(); };
  const undo = () => { const prev = historyRef.current.pop(); if (!prev) { setToast('Nada que deshacer'); return; } const d = JSON.parse(prev); setCards(d.cards); setBack(d.back); setDeckName(d.deckName); if (d.deckStyle) setDeckStyle(d.deckStyle); setSelId(d.cards[0]?.id ?? ''); setToast('Deshecho ↩️'); };
  const exportJson = () => { const blob = new Blob([JSON.stringify({ deckName, deckStyle, cards, back }, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (deckName || 'mazo').replace(/\s+/g, '-') + '.json'; a.click(); URL.revokeObjectURL(a.href); };
  const importJson = (file: File) => { const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(String(r.result)); if (!Array.isArray(d.cards) || !d.cards.length) throw new Error('sin cartas'); snapshot(); setCards(d.cards.map((c: CardData) => ({ ...mk({}), ...c, id: uid() }))); if (d.back) setBack(d.back); if (d.deckName) setDeckName(d.deckName); if (d.deckStyle) setDeckStyle(d.deckStyle); setToast('Mazo importado 🎉'); } catch { setToast('Ese archivo no parece un mazo de CreaTuMazo 😬'); } }; r.readAsText(file); };
  const shareDeck = async () => {
    const slim = { deckName, deckStyle, back: { ...back, image: '' }, cards: cards.map(c => ({ ...c, image: '', backImage: '' })) };
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(slim))));
    const url = location.origin + location.pathname + '#mazo=' + code;
    try { await navigator.clipboard.writeText(url); setToast('Enlace del mazo copiado 🔗 (sin imágenes subidas, para que quepa)'); } catch { setToast('No pude copiar el enlace 😬'); }
  };
  const randomCard = () => {
    const ideas: Array<Partial<CardData>> = [
      { title: 'Siesta táctica', subtitle: 'Maniobra', cost: '2', emoji: '😴', text: 'Duermes 20 minutos. Despiertas sabiendo la respuesta.', template: 'minimal' },
      { title: 'Croqueta infinita', subtitle: 'Tesoro', cost: '8', emoji: '♾️', text: 'Cada turno aparece una croqueta. Nadie sabe de dónde. Nadie pregunta.', template: 'retro', rarity: 'legendaria' },
      { title: 'Grupo de WhatsApp', subtitle: 'Caos', cost: '3', emoji: '💬', text: '214 mensajes sin leer. Todos pierden un turno buscando el importante.', template: 'fiesta' },
      { title: 'Dragón becario', subtitle: 'Criatura', cost: '4', emoji: '🐲', text: 'Escupe fuego y hace fotocopias. Cobra en experiencia.', template: 'fantasia', rarity: 'rara' },
      { title: 'Pato con gafas', subtitle: 'Criatura elegante', cost: '5', emoji: '🦆', text: 'Su cuac suena en estéreo. Los demás patos le siguen.', template: 'neon', rarity: 'epica' },
    ];
    snapshot(); const c = mk(ideas[Math.floor(Math.random() * ideas.length)]); setCards(cs => [...cs, c]); setSelId(c.id); showSide('front'); setToast('Carta sorpresa creada 🎲');
  };
  const loadDeck = (name: string, style: StyleId, newBack: BackData, newCards: Array<Partial<CardData>>, label: string) => {
    if (!window.confirm('La plantilla «' + label + '» sustituirá tu mazo actual (' + cards.length + ' cartas). Podrás deshacerlo con Ctrl+Z. ¿Seguir?')) return;
    snapshot();
    const cs = newCards.map(c => mk({ ...c, id: uid() }));
    setCards(cs); setBack({ ...newBack }); setDeckName(name); setDeckStyle(style);
    setSelId(cs[0]?.id ?? ''); showSide('front'); setQuery('');
    setToast('Plantilla «' + label + '» cargada 🎉 Ahora cambia textos e imágenes a tu gusto.');
  };
  const saveAsTemplate = () => {
    const name = (templateName || deckName || 'Mi plantilla').trim();
    const tpl: UserTemplate = { id: uid(), name, deckName, style: deckStyle, back, cards };
    const next = [tpl, ...userTemplates.filter(t => t.name !== name)];
    try { localStorage.setItem(TEMPLATES_KEY, JSON.stringify(next)); setUserTemplates(next); setTemplateName(''); setToast('Plantilla «' + name + '» guardada en este navegador 📌'); }
    catch { setToast('No cabe en el navegador (¿imágenes muy grandes?) 😬 Prueba sin imágenes subidas.'); }
  };
  const deleteUserTemplate = (id: string) => {
    const next = userTemplates.filter(t => t.id !== id);
    try { localStorage.setItem(TEMPLATES_KEY, JSON.stringify(next)); } catch { /* nada */ }
    setUserTemplates(next);
  };
  const alignmentPdf = async () => {
    const { jsPDF } = await import('jspdf'); const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.setFontSize(14); doc.text('Test de alineación CreaTuMazo — FRENTE', 105, 20, { align: 'center' });
    doc.setFontSize(10); doc.text('Imprime a doble cara (borde largo, 100%) y mira el folio a contraluz.', 105, 28, { align: 'center' });
    doc.setDrawColor(0); doc.rect(20, 40, 170, 217);
    doc.line(105, 40, 105, 257); doc.line(20, 148.5, 190, 148.5);
    doc.addPage(); doc.setFontSize(14); doc.text('DORSO', 105, 20, { align: 'center' });
    doc.setDrawColor(220, 38, 38); doc.rect(20, 40, 170, 217); doc.line(105, 40, 105, 257); doc.line(20, 148.5, 190, 148.5);
    doc.setFontSize(10); doc.text('Si el marco rojo coincide con el negro a contraluz, tu impresora alinea perfecto.', 105, 270, { align: 'center' });
    doc.save('test-alineacion.pdf'); setToast('Test de alineación descargado 🎯');
  };
  const tuckBoxPdf = async () => {
    const { jsPDF } = await import('jspdf'); const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const w = size.w + 4, h = size.h + 4, d = Math.min(45, 8 + printCards.length * 0.55);
    const x0 = (210 - (2 * w + 2 * d)) / 2, y0 = 30;
    doc.setFontSize(13); doc.text('Caja para tu mazo: ' + deckName, 105, 18, { align: 'center' });
    doc.setFontSize(9); doc.text('Recorta por el contorno, dobla por las líneas discontinuas y pega las pestañas.', 105, 24, { align: 'center' });
    const panels: Array<[number, number, number, number, string]> = [
      [x0 + d, y0, w, h, deckName], [x0 + d + w, y0, d, h, ''], [x0 + d + w + d, y0, w, h, back.text], [x0, y0, d, h, ''],
      [x0 + d, y0 + h, w, d, ''], [x0 + d, y0 - d, w, d, ''],
    ];
    panels.forEach(([x, y, pw, ph, label], i) => {
      doc.setDrawColor(90); doc.setLineDashPattern(i < 4 ? [2, 2] : [], 0); doc.rect(x, y, pw, ph);
      if (label) { doc.setFontSize(14); doc.text(doc.splitTextToSize(label, pw - 8), x + pw / 2, y + ph / 2, { align: 'center' }); }
    });
    doc.setLineDashPattern([], 0); doc.setFontSize(9);
    doc.text('Profundidad de caja: ' + d.toFixed(0) + ' mm para ' + printCards.length + ' cartas.', 105, y0 + h + d + 12, { align: 'center' });
    doc.save('caja-' + (deckName || 'mazo').replace(/\s+/g, '-').toLowerCase() + '.pdf'); setToast('Caja imprimible descargada 📦');
  };
  useEffect(() => {
    const m = location.hash.match(/#mazo=([A-Za-z0-9+/=]+)/);
    if (m) { try { const d = JSON.parse(decodeURIComponent(escape(atob(m[1])))); if (Array.isArray(d.cards) && d.cards.length) { setCards(d.cards.map((c: CardData) => ({ ...mk({}), ...c, id: uid() }))); if (d.back) setBack(d.back); if (d.deckName) setDeckName(d.deckName); if (d.deckStyle) setDeckStyle(d.deckStyle); setToast('Mazo cargado desde el enlace 🔗'); } } catch { /* enlace roto */ } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'f' || e.key === 'F') toggleFlip();
      if (e.key === 'n' || e.key === 'N') addCard();
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (e.altKey) { move(e.key === 'ArrowRight' ? 1 : -1); return; }
        const i = cards.findIndex(c => c.id === selId); const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length;
        setSelId(cards[j].id); showSide('front');
      }
      if (e.key === 'Escape') setPresenting(false);
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });

  const exportPdf = async () => {
    const { jsPDF } = await import('jspdf');
    // A4 exacto en mm; todo se dibuja en mm para que el tamaño físico sea el elegido.
    const doc = new jsPDF({ unit: 'mm', format: [210, 297], orientation: 'portrait', compress: true, putOnlyUsedFonts: true });
    const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] as const;
    const slug = (deckName || 'creatumazo').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'creatumazo';

    // Imagen recortada tipo "cover" (sin deformar) y con esquinas redondeadas, a ~300 dpi.
    const coverImage = (src: string, wMm: number, hMm: number, radiusMm: number): Promise<string | null> => new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = 300 / 25.4; // px por mm a 300 dpi
          const W = Math.max(2, Math.round(wMm * scale)), H = Math.max(2, Math.round(hMm * scale));
          const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
          const ctx = canvas.getContext('2d'); if (!ctx) return resolve(null);
          const r = Math.min(radiusMm * scale, W / 2, H / 2);
          ctx.beginPath();
          ctx.moveTo(r, 0); ctx.arcTo(W, 0, W, H, r); ctx.arcTo(W, H, 0, H, r); ctx.arcTo(0, H, 0, 0, r); ctx.arcTo(0, 0, W, 0, r); ctx.closePath();
          ctx.clip();
          const sRatio = img.naturalWidth / img.naturalHeight, tRatio = W / H;
          let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
          if (sRatio > tRatio) { sw = img.naturalHeight * tRatio; sx = (img.naturalWidth - sw) / 2; }
          else { sh = img.naturalWidth / tRatio; sy = (img.naturalHeight - sh) / 2; }
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
          resolve(canvas.toDataURL('image/png'));
        } catch { resolve(null); }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    // Emoji como imagen (las fuentes del PDF no traen emojis y salían como símbolos raros).
    const emojiImage = (emoji: string): string | null => {
      try {
        const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
        const ctx = canvas.getContext('2d'); if (!ctx) return null;
        ctx.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(emoji || '🃏', 128, 138);
        return canvas.toDataURL('image/png');
      } catch { return null; }
    };
    const emojiCache = new Map<string, string | null>();
    const emojiPng = (e: string) => { if (!emojiCache.has(e)) emojiCache.set(e, emojiImage(e)); return emojiCache.get(e) ?? null; };
    const imageCache = new Map<string, string | null>();
    const cachedCover = async (src: string, w: number, h: number, r: number) => {
      const k = src.slice(0, 64) + '|' + src.length + '|' + w.toFixed(1) + 'x' + h.toFixed(1);
      if (!imageCache.has(k)) imageCache.set(k, await coverImage(src, w, h, r));
      return imageCache.get(k) ?? null;
    };

    // Fondo degradado vertical por franjas, recortado a la carta redondeada.
    const cardBackground = (x: number, y: number, bg: string) => {
      const cols = (bg.match(/#[0-9a-f]{6}/gi) ?? ['#7c3aed', '#db2777']).map(hex);
      doc.saveGraphicsState();
      doc.roundedRect(x, y, size.w, size.h, 3, 3, null as unknown as string);
      doc.clip();
      const strips = 48;
      for (let i = 0; i < strips; i++) {
        const t = i / (strips - 1), seg = Math.min(cols.length - 2, Math.floor(t * (cols.length - 1)));
        const lt = cols.length > 1 ? t * (cols.length - 1) - seg : 0;
        const a = cols[seg], b = cols[Math.min(cols.length - 1, seg + 1)];
        doc.setFillColor(Math.round(a[0] + (b[0] - a[0]) * lt), Math.round(a[1] + (b[1] - a[1]) * lt), Math.round(a[2] + (b[2] - a[2]) * lt));
        doc.rect(x, y + (size.h * i) / strips, size.w, size.h / strips + 0.3, 'F');
      }
      doc.restoreGraphicsState();
    };
    // Texto que siempre cabe: reduce la fuente hasta que entra en la caja; si ni así, recorta con …
    const fitText = (text: string, x: number, y: number, w: number, maxH: number, startSize: number, style: string, align: 'left' | 'center' = 'left', fontName = 'helvetica') => {
      let fs = startSize;
      doc.setFont(fontName, style);
      let lines: string[] = [];
      while (fs >= 5) {
        doc.setFontSize(fs);
        lines = doc.splitTextToSize(text, w) as string[];
        if (lines.length * fs * 0.42 <= maxH) break;
        fs -= 0.5;
      }
      doc.setFontSize(fs);
      const maxLines = Math.max(1, Math.floor(maxH / (fs * 0.42)));
      if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
      doc.text(lines, align === 'center' ? x + w / 2 : x, y, { align, lineHeightFactor: 1.18 });
      return lines.length;
    };

    const drawCard = async (c: CardData, x: number, y: number, side: 'front' | 'back') => {
      const t = TEMPLATES[side === 'back' ? (c.ownBack ? (c.backTemplate ?? c.template) : back.template) : c.template];
      cardBackground(x, y, t.bg);
      if (side === 'back') {
        const img = c.ownBack ? (c.backImage ?? '') : back.image;
        const marginMm = BACK_MARGINS[((c.ownBack ? c.backMargin : back.margin) ?? 'thin') as BackMargin].mm;
        // Patrón de fondo a juego con el estilo, recortado a la carta
        doc.saveGraphicsState();
        doc.roundedRect(x, y, size.w, size.h, 3, 3, null as unknown as string); doc.clip();
        doc.setFillColor(255, 255, 255);
        if (deckStyle === 'baraja') {
          doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.25);
          for (let d = -size.h; d < size.w + size.h; d += 4) { doc.line(x + d, y, x + d + size.h, y + size.h); doc.line(x + d + size.h, y, x + d, y + size.h); }
        } else if (deckStyle === 'explosivo' || deckStyle === 'colores') {
          for (let d = -size.h; d < size.w; d += 9) { doc.saveGraphicsState(); doc.setGState(new (doc as any).GState({ opacity: 0.22 })); doc.triangle(x + d, y + size.h, x + d + 5, y + size.h, x + d + size.h, y, 'F'); doc.restoreGraphicsState(); }
        } else if (deckStyle !== 'minimal') {
          for (let gy = y + 5; gy < y + size.h; gy += 7) for (let gx = x + 5; gx < x + size.w; gx += 7) doc.circle(gx, gy, 0.45, 'F');
        }
        doc.restoreGraphicsState();
        const mx = x + marginMm, my = y + marginMm * (size.h / size.w), mw = size.w - marginMm * 2, mh = size.h - marginMm * 2 * (size.h / size.w);
        if (img) {
          const png = await cachedCover(img, mw, mh, marginMm ? 2.5 : 3);
          if (png) {
            doc.addImage(png, 'PNG', mx, my, mw, mh);
            if (marginMm) { doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.7); doc.roundedRect(mx, my, mw, mh, 2.5, 2.5, 'S'); }
            return;
          }
        }
        doc.setFillColor(0, 0, 0); doc.saveGraphicsState(); doc.setGState(new (doc as any).GState({ opacity: 0.16 }));
        doc.roundedRect(mx, my, mw, mh, 2.5, 2.5, 'F'); doc.restoreGraphicsState();
        doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.7);
        doc.roundedRect(mx, my, mw, mh, 2.5, 2.5, 'S');
        const em = emojiPng(c.ownBack ? c.backEmoji : back.emoji);
        const emSize = mw * 0.46;
        if (em) doc.addImage(em, 'PNG', x + (size.w - emSize) / 2, y + size.h / 2 - emSize * 0.82, emSize, emSize);
        doc.setTextColor(255, 255, 255);
        fitText(c.ownBack ? (c.backText || c.title) : back.text, mx + 3, y + size.h / 2 + mw * 0.24, mw - 6, mh * 0.26, Math.max(10, mw / 4.4), 'bold', 'center');
        return;
      }
      const [ir, ig, ib] = hex(t.ink);
      const flat = hex(t.flat);
      const artImage = async (ax: number, ay: number, aw: number, ah: number, radius: number, emojiScale = 0.85) => {
        if (c.image) { const png = await cachedCover(c.image, aw, ah, radius); if (png) { doc.addImage(png, 'PNG', ax, ay, aw, ah); return; } }
        const em = emojiPng(c.emoji || '🃏'); const emSize = Math.min(aw, ah) * emojiScale;
        if (em) doc.addImage(em, 'PNG', ax + (aw - emSize) / 2, ay + (ah - emSize) / 2, emSize, emSize);
      };
      if (deckStyle === 'baraja') {
        doc.setFillColor(255, 253, 247); doc.roundedRect(x, y, size.w, size.h, 3, 3, 'F');
        doc.setDrawColor(214, 211, 205); doc.setLineWidth(0.35); doc.roundedRect(x + 1.6, y + 1.6, size.w - 3.2, size.h - 3.2, 2.4, 2.4, 'S');
        const red = ['♥️','♦️','♥','♦','🍅'].includes(c.emoji);
        doc.setTextColor(red ? 185 : 28, red ? 28 : 25, red ? 28 : 23);
        doc.setFont('times', 'bold'); doc.setFontSize(Math.max(13, size.w / 3.4));
        doc.text(String(c.cost || 'A'), x + 5.5, y + 9, { align: 'center' });
        doc.text(String(c.cost || 'A'), x + size.w - 5.5, y + size.h - 4.5, { align: 'center', angle: 180 });
        const suit = emojiPng(c.emoji || '♠️'); const suitSize = size.w * 0.13;
        if (suit) { doc.addImage(suit, 'PNG', x + 5.5 - suitSize / 2, y + 10.5, suitSize, suitSize); doc.addImage(suit, 'PNG', x + size.w - 5.5 - suitSize / 2, y + size.h - 10.5 - suitSize, suitSize, suitSize); }
        await artImage(x + 9, y + 15, size.w - 18, size.h - 34, 2.5, 0.95);
        doc.setFont('times', 'bold');
        fitText(c.title || 'Sin título', x + 8, y + size.h - 13, size.w - 16, 7, Math.max(9, size.w / 5.4), 'bold', 'center', 'times');
        if (c.subtitle) { doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.text(c.subtitle.toUpperCase(), x + size.w / 2, y + size.h - 7.5, { align: 'center' }); }
        return;
      }
      if (deckStyle === 'explosivo') {
        doc.setFillColor(flat[0], flat[1], flat[2]); doc.roundedRect(x, y, size.w, size.h, 3, 3, 'F');
        doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.6); doc.roundedRect(x + 2.2, y + 2.2, size.w - 4.4, size.h - 4.4, 2.4, 2.4, 'S');
        doc.setTextColor(255, 255, 255);
        if (c.subtitle) { doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.text(c.subtitle.toUpperCase(), x + size.w / 2, y + 8, { align: 'center' }); }
        fitText((c.title || '¡BOOM!').toUpperCase(), x + 5, y + 17, size.w - 10, size.h * 0.26, Math.max(15, size.w / 3.1), 'bold', 'center');
        await artImage(x + 7, y + size.h * 0.34, size.w - 14, size.h * 0.40, 3, 0.98);
        doc.setFillColor(255, 255, 255); doc.roundedRect(x + 5, y + size.h - 19, size.w - 10, 14, 2.5, 2.5, 'F');
        doc.setTextColor(28, 25, 23);
        fitText(c.text || '', x + 8, y + size.h - 13.5, size.w - 16, 11, Math.max(8, size.w / 6.4), 'bold', 'center');
        return;
      }
      if (deckStyle === 'fiesta') {
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
        doc.text((c.subtitle || deckName || 'CREATUMAZO').toUpperCase(), x + size.w / 2, y + 9, { align: 'center' });
        await artImage(x + size.w * 0.22, y + 13, size.w * 0.56, size.h * 0.24, 3, 0.95);
        fitText(c.title || '¿Pregunta?', x + 6, y + size.h * 0.50, size.w - 12, size.h * 0.30, Math.max(13, size.w / 3.8), 'bold', 'center');
        if (c.text) {
          doc.setFillColor(0, 0, 0); doc.saveGraphicsState(); doc.setGState(new (doc as any).GState({ opacity: 0.28 }));
          doc.roundedRect(x + 5, y + size.h - 21, size.w - 10, 13, 2.5, 2.5, 'F'); doc.restoreGraphicsState();
          doc.setTextColor(255, 255, 255);
          fitText(c.text, x + 8, y + size.h - 15.5, size.w - 16, 10, Math.max(7.5, size.w / 7), 'normal', 'center');
        }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(6);
        doc.text((deckName || 'CreaTuMazo').toUpperCase(), x + size.w / 2, y + size.h - 4.5, { align: 'center' });
        return;
      }
      if (deckStyle === 'minimal') {
        doc.setFillColor(255, 255, 255); doc.roundedRect(x, y, size.w, size.h, 3, 3, 'F');
        doc.setTextColor(107, 114, 128); doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5);
        doc.text((c.subtitle || deckName || '').toUpperCase(), x + size.w / 2, y + 10, { align: 'center' });
        doc.setTextColor(17, 24, 39); doc.setFont('times', 'normal');
        fitText(c.title || 'Sin título', x + 7, y + 19, size.w - 14, size.h * 0.18, Math.max(12, size.w / 4.2), 'normal', 'center', 'times');
        doc.setFillColor(flat[0], flat[1], flat[2]); doc.roundedRect(x + size.w * 0.33, y + size.h * 0.30, size.w * 0.34, 0.9, 0.45, 0.45, 'F');
        await artImage(x + 8, y + size.h * 0.36, size.w - 16, size.h * 0.36, 2, 0.9);
        doc.setTextColor(55, 65, 81); doc.setFont('times', 'normal');
        fitText(c.text || '', x + 8, y + size.h * 0.80, size.w - 16, size.h * 0.14, Math.max(8, size.w / 6.8), 'normal', 'center', 'times');
        doc.setTextColor(156, 163, 175); doc.setFont('helvetica', 'normal'); doc.setFontSize(5.5);
        doc.text((deckName || '').toUpperCase(), x + size.w / 2, y + size.h - 5, { align: 'center' });
        return;
      }
      if (deckStyle === 'colores') {
        const colorHex = c.accent && /^#[0-9a-f]{6}$/i.test(c.accent) ? c.accent : t.flat;
        const col = hex(colorHex);
        doc.setFillColor(col[0], col[1], col[2]); doc.roundedRect(x, y, size.w, size.h, 3, 3, 'F');
        doc.setDrawColor(255, 255, 255); doc.setLineWidth(1.1); doc.roundedRect(x + 1.6, y + 1.6, size.w - 3.2, size.h - 3.2, 2.6, 2.6, 'S');
        // Óvalo blanco diagonal (polígono aproximado, jsPDF no rota elipses)
        const cx = x + size.w / 2, cy = y + size.h / 2, rx = size.w * 0.41, ry = size.h * 0.31, ang = -24 * Math.PI / 180;
        const pts: Array<[number, number]> = [];
        for (let i = 0; i <= 48; i++) {
          const th = (i / 48) * Math.PI * 2, ex = Math.cos(th) * rx, ey = Math.sin(th) * ry;
          pts.push([cx + ex * Math.cos(ang) - ey * Math.sin(ang), cy + ex * Math.sin(ang) + ey * Math.cos(ang)]);
        }
        doc.setFillColor(255, 255, 255);
        doc.lines(pts.slice(1).map((pt, i) => [pt[0] - pts[i][0], pt[1] - pts[i][1]] as [number, number]), pts[0][0], pts[0][1], [1, 1], 'F', true);
        const symbol = c.cost || '0';
        const isEmojiSymbol = /[^\d+\-A-Za-z]/.test(symbol);
        if (isEmojiSymbol) {
          const em = emojiPng(symbol); const emSize = size.w * 0.52;
          if (em) doc.addImage(em, 'PNG', cx - emSize / 2, cy - emSize / 2, emSize, emSize);
        } else {
          doc.setTextColor(col[0], col[1], col[2]);
          fitText(symbol, x + 6, cy + size.w * 0.16, size.w - 12, size.h * 0.4, Math.max(34, size.w / 1.15), 'bolditalic', 'center');
        }
        doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bolditalic');
        doc.setFontSize(Math.max(11, size.w / 4.6));
        if (!isEmojiSymbol) {
          doc.text(symbol, x + 6.5, y + 10, { align: 'center' });
          doc.text(symbol, x + size.w - 6.5, y + size.h - 5, { align: 'center', angle: 180 });
        } else {
          const em = emojiPng(symbol); const cs = size.w * 0.16;
          if (em) { doc.addImage(em, 'PNG', x + 6.5 - cs / 2, y + 4, cs, cs); doc.addImage(em, 'PNG', x + size.w - 6.5 - cs / 2, y + size.h - 4 - cs, cs, cs); }
        }
        const action = c.text && c.text !== 'Escribe aquí el efecto de la carta.' ? c.text : '';
        if (action) fitText(action.toUpperCase(), x + 7, y + size.h - 12, size.w - 14, 9, Math.max(9, size.w / 5.2), 'bold', 'center');
        return;
      }
      if (deckStyle === 'cromos') {
        doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.7); doc.roundedRect(x + 1.8, y + 1.8, size.w - 3.6, size.h - 3.6, 2.6, 2.6, 'S');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        fitText(c.rating || '90', x + 3, y + size.h * 0.20, size.w * 0.30, 12, Math.max(20, size.w / 2.6), 'bold', 'center');
        doc.setFontSize(Math.max(9, size.w / 5.6));
        doc.text((c.position || 'DC').toUpperCase(), x + size.w * 0.18, y + size.h * 0.27, { align: 'center' });
        const badge = emojiPng(c.badge || '⚽'); const badgeSize = size.w * 0.17;
        if (badge) doc.addImage(badge, 'PNG', x + size.w * 0.18 - badgeSize / 2, y + size.h * 0.30, badgeSize, badgeSize);
        await artImage(x + size.w * 0.36, y + 5, size.w * 0.58, size.h * 0.42, 3, 0.95);
        doc.setFillColor(0, 0, 0); doc.saveGraphicsState(); doc.setGState(new (doc as any).GState({ opacity: 0.38 }));
        doc.roundedRect(x + 4, y + size.h * 0.52, size.w - 8, size.h * 0.11, 2, 2, 'F'); doc.restoreGraphicsState();
        doc.setTextColor(255, 255, 255);
        fitText((c.title || 'Jugador').toUpperCase(), x + 6, y + size.h * 0.52 + size.h * 0.075, size.w - 12, size.h * 0.09, Math.max(11, size.w / 4.4), 'bold', 'center');
        if (c.subtitle) { doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.text(c.subtitle.toUpperCase(), x + size.w / 2, y + size.h * 0.685, { align: 'center' }); }
        doc.setFillColor(255, 255, 255); doc.saveGraphicsState(); doc.setGState(new (doc as any).GState({ opacity: 0.18 }));
        doc.roundedRect(x + 4, y + size.h * 0.72, size.w - 8, size.h * 0.24, 2.5, 2.5, 'F'); doc.restoreGraphicsState();
        doc.setTextColor(255, 255, 255);
        const stats = c.stats?.length === 6 ? c.stats : DEFAULT_STATS;
        doc.setFontSize(Math.max(9.5, size.w / 5.4));
        stats.forEach((v, i) => {
          const colX = x + (i < 3 ? size.w * 0.14 : size.w * 0.56);
          const rowY = y + size.h * (0.795 + (i % 3) * 0.075);
          doc.setFont('helvetica', 'bold'); doc.text(String(v), colX, rowY);
          doc.setFont('helvetica', 'normal'); doc.text(STAT_LABELS[i], colX + size.w * 0.13, rowY);
        });
        return;
      }
      const accentHex = c.accent && /^#[0-9a-f]{6}$/i.test(c.accent) ? c.accent : (t.accent.startsWith('#') ? t.accent : '#f59e0b');
      const [ar, ag, ab] = hex(accentHex);
      const pad = 3, innerW = size.w - pad * 2;
      // Cabecera con título que cabe en una línea
      doc.setFillColor(255, 255, 255); doc.roundedRect(x + pad, y + pad, innerW, 9, 2, 2, 'F');
      doc.setTextColor(ir, ig, ib);
      fitText(c.title || 'Sin título', x + pad + 2, y + pad + 6.2, innerW - 13, 5, Math.max(8, size.w / 5.6), 'bold');
      doc.setFillColor(ar, ag, ab); doc.circle(x + size.w - pad - 4.5, y + pad + 4.5, 4.2, 'F');
      doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold');
      doc.setFontSize(String(c.cost).length > 2 ? 8 : 11);
      doc.text(String(c.cost), x + size.w - pad - 4.5, y + pad + 6.1, { align: 'center' });
      // Arte: imagen cover sin deformar o emoji como imagen
      const artY = y + pad + 11, artH = size.h * 0.40;
      const [sr, sg, sb] = hex(t.soft);
      doc.setFillColor(sr, sg, sb); doc.roundedRect(x + pad, artY, innerW, artH, 2, 2, 'F');
      if (c.image) {
        const png = await cachedCover(c.image, innerW, artH, 2);
        if (png) doc.addImage(png, 'PNG', x + pad, artY, innerW, artH);
      } else {
        const em = emojiPng(c.emoji || '🃏');
        const emSize = Math.min(innerW, artH) * 0.82;
        if (em) doc.addImage(em, 'PNG', x + (size.w - emSize) / 2, artY + (artH - emSize) / 2, emSize, emSize);
      }
      // Tipo + rareza y texto, siempre dentro de la carta
      const typeY = artY + artH + 2, textY = typeY + 9;
      const textH = y + size.h - pad - textY;
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x + pad, typeY, innerW, 7, 2, 2, 'F');
      doc.roundedRect(x + pad, textY, innerW, textH, 2, 2, 'F');
      doc.setTextColor(ir, ig, ib);
      const rarityLabel = c.rarity && c.rarity !== 'comun' ? ' · ' + ({ rara: '★ Rara', epica: '★★ Épica', legendaria: '★★★ Legendaria' } as Record<string, string>)[c.rarity] : '';
      fitText((c.subtitle || '') + rarityLabel, x + pad + 2, typeY + 4.9, innerW - 4, 4.5, Math.max(7, size.w / 7.6), 'bolditalic');
      fitText(c.text || '', x + pad + 2, textY + 5.2, innerW - 4, textH - 4, Math.max(7.5, size.w / 7), 'normal');
      // Borde de rareza
      if (c.rarity && c.rarity !== 'comun') {
        const rc = hex(c.rarity === 'legendaria' ? '#facc15' : c.rarity === 'epica' ? '#c084fc' : '#60a5fa');
        doc.setDrawColor(rc[0], rc[1], rc[2]); doc.setLineWidth(0.8);
        doc.roundedRect(x + 0.4, y + 0.4, size.w - 0.8, size.h - 0.8, 3, 3, 'S');
      }
    };
    const marks = (x: number, y: number) => {
      if (!cfg.cutMarks) return;
      doc.setDrawColor(120, 120, 120); doc.setLineWidth(0.2);
      const L = 4, off = 1.5;
      ([[x, y, -1, -1], [x + size.w, y, 1, -1], [x, y + size.h, -1, 1], [x + size.w, y + size.h, 1, 1]] as const).forEach(([cx, cy, dx, dy]) => {
        const hx1 = Math.max(0, Math.min(210, cx + dx * off)), hx2 = Math.max(0, Math.min(210, cx + dx * (off + L)));
        const vy1 = Math.max(0, Math.min(297, cy + dy * off)), vy2 = Math.max(0, Math.min(297, cy + dy * (off + L)));
        doc.line(hx1, cy, hx2, cy); doc.line(cx, vy1, cx, vy2);
      });
    };
    if (!printCards.length) { setToast('No hay cartas para imprimir 😬'); return; }
    let first = true;
    for (let s = 0; s < sheets; s++) {
      const chunk = printCards.slice(s * perSheet, (s + 1) * perSheet);
      for (const side of ['front', 'back'] as const) {
        if (!first) doc.addPage([210, 297], 'portrait'); first = false;
        for (let i = 0; i < chunk.length; i++) {
          const p = posFor(i, side);
          await drawCard(chunk[i], p.x, p.y, side);
          marks(p.x, p.y);
        }
      }
    }
    doc.save(slug + '-para-imprimir.pdf');
    setToast('PDF descargado 🖨️ Imprímelo a doble cara, girando por el borde largo, al 100%.');
  };

  const share = async () => {
    const url = 'https://atuch17.github.io/CreaTuMazo/';
    try { if (navigator.share) await navigator.share({ title: 'CreaTuMazo', text: 'Diseña tu propio juego de cartas e imprímelo en casa 🃏', url }); else { await navigator.clipboard.writeText(url); setToast('Enlace copiado 📋'); } }
    catch { /* cancelado */ }
  };

  if (!card) return null;
  return (
    <div className="app" style={{ fontFamily: font === 'serif' ? 'Georgia,serif' : font === 'mono' ? 'ui-monospace,monospace' : font === 'round' ? '"Comic Sans MS","Chalkboard SE",system-ui' : undefined }}>
      <header className="top">
        <div>
          <h1>🃏 CreaTuMazo</h1>
          <p>Diseña, gira e imprime tu juego de cartas.</p>
        </div>
        <div className="top-actions">
          <button className="btn ghost" onClick={undo} title="Ctrl+Z">↩️ Deshacer</button>
          <button className="btn ghost" onClick={() => { setPresentIdx(Math.max(0, cards.findIndex(c => c.id === card.id))); setPresentFlip(false); setPresenting(true); }}>▶️ Presentar</button>
        </div>
      </header>
      {warn && <div className="warn">{warn}</div>}
      {toast && <div className="toast" role="status" aria-live="polite">{toast}</div>}

      <main className="layout">
        <section className="panel editor" aria-label="Editor de cartas">
          <label className="field deck-name"><span>Nombre del mazo</span>
            <input value={deckName} onChange={e => setDeckName(e.target.value)} maxLength={60} /></label>
          <p className="deck-meta">{cards.length} diseños · {printCards.length} cartas · {sheets} folio{sheets > 1 ? 's' : ''} a doble cara</p>
          {cards.length > 12 && <label className="field"><span>Buscar carta</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="dragón, pato, croqueta…" /></label>}
          <div className="gallery" aria-label="Cartas del mazo">
            {cards.filter(c => (c.title + c.subtitle + c.text).toLowerCase().includes(query.toLowerCase())).map(c => (
              <button key={c.id} className={'thumb' + (c.id === card.id ? ' sel' : '')} onClick={() => { setSelId(c.id); showSide('front'); }} title={c.title}>
                <CardFace card={c} back={back} side="front" small style={deckStyle} deckName={deckName} />
              </button>
            ))}
            <button className="thumb add" onClick={addCard} aria-label="Añadir carta">＋</button>
          </div>
          <div className="row wrap card-actions">
            <button className="btn" onClick={addCard}>＋ Añadir</button>
            <button className="btn" onClick={dupCard}>⧉ Duplicar</button>
            <button className="btn" onClick={randomCard} title="Carta sorpresa">🎲 Sorpresa</button>
            <button className="btn danger" onClick={delCard} disabled={cards.length <= 1}>🗑 Borrar</button>
          </div>

          <div className="tabs" role="tablist" aria-label="Cara de la carta que estás editando">
            <button role="tab" aria-selected={tab === 'front'} className={'tab' + (tab === 'front' ? ' sel' : '')} onClick={() => showSide('front')}>🃏 Frente</button>
            <button role="tab" aria-selected={tab === 'back'} className={'tab' + (tab === 'back' ? ' sel' : '')} onClick={() => showSide('back')}>🎴 Dorso{card.ownBack ? ' · propio' : ''}</button>
          </div>
          {tab === 'front' ? (
            <div role="tabpanel" aria-label="Editar el frente de la carta">
          <label className="field"><span>{deckStyle === 'fiesta' ? 'Pregunta' : deckStyle === 'explosivo' ? 'Título enorme' : deckStyle === 'cromos' ? 'Nombre del jugador' : deckStyle === 'colores' ? 'Nombre de la carta (para encontrarla)' : 'Título'}</span><input value={card.title} onChange={e => patch({ title: e.target.value })} maxLength={40} /></label>
          <div className="row">
            {deckStyle !== 'colores' && <label className="field grow"><span>{deckStyle === 'baraja' ? 'Palo / familia' : deckStyle === 'fiesta' ? 'Categoría / logo' : deckStyle === 'cromos' ? 'Equipo / club' : deckStyle === 'coleccionable' ? 'Tipo / subtítulo' : 'Etiqueta pequeña'}</span><input value={card.subtitle} onChange={e => patch({ subtitle: e.target.value })} maxLength={40} /></label>}
            {(deckStyle === 'coleccionable' || deckStyle === 'baraja' || deckStyle === 'colores') && <label className="field cost"><span>{deckStyle === 'baraja' ? 'Número' : deckStyle === 'colores' ? 'Número / símbolo' : 'Coste'}</span><input value={card.cost} onChange={e => patch({ cost: e.target.value })} maxLength={deckStyle === 'colores' ? 4 : 3} /></label>}
            {deckStyle !== 'colores' && <label className="field cost"><span>{deckStyle === 'baraja' ? 'Palo' : deckStyle === 'cromos' ? 'Emoji / foto' : 'Emoji'}</span><input value={card.emoji} onChange={e => patch({ emoji: e.target.value })} maxLength={4} /></label>}
          </div>
          {deckStyle !== 'cromos' && <label className="field"><span>{deckStyle === 'fiesta' ? 'Aclaración / regla (opcional)' : deckStyle === 'baraja' ? 'Texto (no se ve en baraja clásica)' : deckStyle === 'colores' ? 'Acción (opcional, abajo de la carta)' : 'Texto de la carta'}</span>
            <textarea value={card.text} onChange={e => patch({ text: e.target.value })} rows={deckStyle === 'colores' ? 1 : 3} maxLength={220} /></label>}
          {deckStyle === 'cromos' && (<>
            <div className="row">
              <label className="field cost"><span>Valoración</span><input value={card.rating ?? '90'} onChange={e => patch({ rating: e.target.value })} maxLength={3} inputMode="numeric" /></label>
              <label className="field cost"><span>Posición</span><input value={card.position ?? 'DC'} onChange={e => patch({ position: e.target.value.toUpperCase() })} maxLength={4} /></label>
              <label className="field grow"><span>Bandera / escudo (emoji)</span><input value={card.badge ?? '⚽'} onChange={e => patch({ badge: e.target.value })} maxLength={6} /></label>
            </div>
            <div className="field"><span>Estadísticas</span>
              <div className="stats-editor">
                {STAT_LABELS.map((label, i) => (
                  <label key={label} className="field"><span>{label}</span>
                    <input value={(card.stats?.length === 6 ? card.stats : DEFAULT_STATS)[i]} inputMode="numeric" maxLength={3}
                      onChange={e => { const stats = [...(card.stats?.length === 6 ? card.stats : DEFAULT_STATS)]; stats[i] = e.target.value; patch({ stats }); }} /></label>
                ))}
              </div>
              <p className="hint">RIT ritmo · TIR tiro · PAS pase · REG regate · DEF defensa · FIS físico.</p>
            </div>
          </>)}
          {deckStyle === 'colores' ? (
            <div className="field"><span>Color de la carta</span>
              <div className="row wrap">{CARD_COLORS.map(c => (
                <button key={c.hex} className={'chip' + ((card.accent || '') === c.hex ? ' sel' : '')} style={{ background: c.hex }} onClick={() => patch({ accent: c.hex })}>{c.name}</button>
              ))}</div>
              <p className="hint">El número o símbolo va en el óvalo blanco. Para acciones usa 🚫, 🔄, +2, +4 o 🌈.</p>
            </div>
          ) : (
          <div className="field"><span>{deckStyle === 'coleccionable' ? 'Plantilla' : deckStyle === 'cromos' ? 'Color del cromo (dorado = Retro)' : 'Color'}</span>
            <div className="row wrap">{(Object.keys(TEMPLATES) as TemplateId[]).map(id => (
              <button key={id} className={'chip' + (card.template === id ? ' sel' : '')} style={{ background: TEMPLATES[id].bg }} onClick={() => patch({ template: id })}>{TEMPLATES[id].name}</button>
            ))}</div></div>)}
          <div className="row">
            {deckStyle === 'coleccionable' && <label className="field grow"><span>Rareza</span>
              <select value={card.rarity ?? 'comun'} onChange={e => patch({ rarity: e.target.value as Rarity })}>
                <option value="comun">Común</option><option value="rara">★ Rara</option><option value="epica">★★ Épica</option><option value="legendaria">★★★ Legendaria (brillo holográfico)</option>
              </select></label>}
            <label className="field cost"><span>Copias</span><input type="number" min={1} max={20} value={card.qty ?? 1} onChange={e => patch({ qty: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} /></label>
            {deckStyle === 'coleccionable' && <label className="field cost"><span>Color coste</span><input type="color" value={card.accent || '#f59e0b'} onChange={e => patch({ accent: e.target.value })} /></label>}
          </div>
          <div className="row wrap">
            <button className="btn" onClick={() => fileRef.current?.click()}>🖼️ Subir imagen a la carta</button>
            {card.image && <button className="btn ghost" onClick={() => patch({ image: '' })}>Quitar imagen</button>}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readImage(f, url => patch({ image: url })); e.target.value = ''; }} />
          </div>

            </div>
          ) : (
            <div role="tabpanel" aria-label="Editar el dorso de la carta">
              <p className="hint">Todas comparten dorso, como una baraja. O dale a esta carta el suyo:</p>
          <div className="row wrap" role="group" aria-label="Tipo de dorso de esta carta">
            <button className={'btn' + (!card.ownBack ? ' primary' : '')} onClick={() => patch({ ownBack: false })}>Usar dorso común</button>
            <button className={'btn' + (card.ownBack ? ' primary' : '')} onClick={() => patch({ ownBack: true, backTemplate: card.backTemplate ?? card.template })}>Dorso propio para esta carta</button>
          </div>
          {card.ownBack ? (<>
            <p className="hint">🎴 Solo «{card.title}» llevará este dorso. Las demás siguen con el común.</p>
            <div className="row">
              <label className="field grow"><span>Texto del dorso</span><input value={card.backText} onChange={e => patch({ backText: e.target.value })} maxLength={40} placeholder={card.title} /></label>
              <label className="field cost"><span>Emoji</span><input value={card.backEmoji} onChange={e => patch({ backEmoji: e.target.value })} maxLength={4} /></label>
            </div>
            <div className="field"><span>Plantilla del dorso</span>
              <div className="row wrap">{(Object.keys(TEMPLATES) as TemplateId[]).map(id => (
                <button key={id} className={'chip' + ((card.backTemplate ?? card.template) === id ? ' sel' : '')} style={{ background: TEMPLATES[id].bg }} onClick={() => patch({ backTemplate: id })}>{TEMPLATES[id].name}</button>
              ))}</div></div>
            <div className="field"><span>Margen del dorso</span>
              <div className="row wrap" role="group" aria-label="Margen del dorso propio">
                {(Object.keys(BACK_MARGINS) as BackMargin[]).map(id => (
                  <button key={id} className={'btn' + (((card.backMargin ?? 'thin') === id) ? ' primary' : '')} onClick={() => patch({ backMargin: id })}>{BACK_MARGINS[id].name}</button>
                ))}
              </div>
              <p className="hint">Con margen, la imagen queda enmarcada como en una baraja.</p>
            </div>
            <div className="row wrap">
              <button className="btn" onClick={() => ownBackFileRef.current?.click()}>🖼️ Imagen para este dorso</button>
              {card.backImage && <button className="btn ghost" onClick={() => patch({ backImage: '' })}>Quitar imagen</button>}
              <input ref={ownBackFileRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readImage(f, url => patch({ backImage: url })); e.target.value = ''; }} />
            </div>
          </>) : (<>
            <div className="row">
              <label className="field grow"><span>Texto del dorso común</span><input value={back.text} onChange={e => setBack({ ...back, text: e.target.value })} maxLength={40} /></label>
              <label className="field cost"><span>Emoji</span><input value={back.emoji} onChange={e => setBack({ ...back, emoji: e.target.value })} maxLength={4} /></label>
            </div>
            <div className="row wrap">{(Object.keys(TEMPLATES) as TemplateId[]).map(id => (
              <button key={id} className={'chip' + (back.template === id ? ' sel' : '')} style={{ background: TEMPLATES[id].bg }} onClick={() => setBack({ ...back, template: id })}>{TEMPLATES[id].name}</button>
            ))}</div>
            <div className="field"><span>Margen del dorso</span>
              <div className="row wrap" role="group" aria-label="Margen del dorso común">
                {(Object.keys(BACK_MARGINS) as BackMargin[]).map(id => (
                  <button key={id} className={'btn' + (((back.margin ?? 'thin') === id) ? ' primary' : '')} onClick={() => setBack({ ...back, margin: id })}>{BACK_MARGINS[id].name}</button>
                ))}
              </div>
              <p className="hint">Con margen, la imagen queda enmarcada como en una baraja.</p>
            </div>
            <div className="row wrap">
              <button className="btn" onClick={() => backFileRef.current?.click()}>🖼️ Imagen para el dorso común</button>
              {back.image && <button className="btn ghost" onClick={() => setBack({ ...back, image: '' })}>Quitar</button>}
              <input ref={backFileRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readImage(f, url => setBack({ ...back, image: url })); e.target.value = ''; }} />
            </div>
          </>)}
            </div>
          )}

          <details className="section">
            <summary><span>🎨 Estilo y plantillas</span><small>{STYLES[deckStyle].name}</small></summary>
            <div className="section-body">
          <div className="field"><span>Estilo de las cartas</span>
            <div className="style-grid" role="radiogroup" aria-label="Estilo de las cartas">
              {(Object.keys(STYLES) as StyleId[]).map(id => (
                <button key={id} role="radio" aria-checked={deckStyle === id} className={'style-card' + (deckStyle === id ? ' sel' : '')} onClick={() => { setDeckStyle(id); showSide('front'); }}>
                  <span className="style-icon">{STYLES[id].icon}</span>
                  <strong>{STYLES[id].name}</strong>
                  <small>{STYLES[id].desc}</small>
                </button>
              ))}
            </div>
            
          </div>
          <div className="field"><span>Empezar desde una plantilla</span>
            <div className="style-grid" aria-label="Plantillas de mazo listas para editar">
              {DECK_TEMPLATES.map(tpl => (
                <button key={tpl.id} className="style-card" onClick={() => loadDeck(tpl.deckName, tpl.style, tpl.back, tpl.cards, tpl.name)}>
                  <span className="style-icon">{tpl.icon}</span>
                  <strong>{tpl.name}</strong>
                  <small>{tpl.desc} · {tpl.cards.reduce((n, c) => n + (c.qty ?? 1), 0)} cartas</small>
                </button>
              ))}
            </div>
            <p className="hint">Carga un mazo completo y cambia solo lo que quieras. Puedes deshacer con Ctrl+Z.</p>
            {userTemplates.length > 0 && (
              <div className="user-templates" aria-label="Tus plantillas guardadas">
                <p className="hint"><strong>Tus plantillas guardadas:</strong></p>
                {userTemplates.map(tpl => (
                  <div key={tpl.id} className="row wrap user-template">
                    <span>📌 {tpl.name} <small>({tpl.cards.length} cartas · {STYLES[tpl.style]?.name ?? tpl.style})</small></span>
                    <button className="btn" onClick={() => loadDeck(tpl.deckName, tpl.style, tpl.back, tpl.cards, tpl.name)}>Cargar</button>
                    <button className="btn ghost danger" onClick={() => deleteUserTemplate(tpl.id)} aria-label={'Borrar plantilla ' + tpl.name}>Borrar</button>
                  </div>
                ))}
              </div>
            )}
            <div className="row wrap">
              <label className="field grow"><span>Guardar mi mazo como plantilla</span>
                <input value={templateName} onChange={e => setTemplateName(e.target.value)} placeholder={deckName} maxLength={50} /></label>
              <button className="btn" onClick={saveAsTemplate}>📌 Guardar plantilla</button>
            </div>
            
          </div>
              <label className="field"><span>Fuente del mazo</span>
                <select value={font} onChange={e => setFont(e.target.value)}>
                  <option value="system">Moderna</option><option value="serif">Clásica (serif)</option><option value="round">Redonda y divertida</option><option value="mono">Máquina de escribir</option>
                </select></label>
            </div>
          </details>

          <details className="section">
            <summary><span>💾 Guardar y compartir</span><small>{savedAt ? 'guardado ' + savedAt : 'automático'}</small></summary>
            <div className="section-body">
          <div className="save-inner">
            <p>💾 <strong>Se guarda solo en este navegador</strong>{savedAt ? ' (última vez a las ' + savedAt + ')' : ''}. Para otro dispositivo u otro día, cópiate el enlace:</p>
            <button className="btn" onClick={shareDeck}>🔗 Guardar para otro día / compartir</button>
            <p className="hint">El enlace lleva el mazo dentro (sin imágenes subidas).</p>
<div className="row wrap">
                <button className="btn ghost" onClick={exportJson}>⬇️ Descargar copia del mazo</button>
                <button className="btn ghost" onClick={() => importRef.current?.click()}>⬆️ Cargar una copia</button>
                <input ref={importRef} type="file" accept="application/json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ''; }} />
                <button className="btn ghost" onClick={share}>📣 Compartir CreaTuMazo</button>
              </div>
          </div>
            </div>
          </details>
        </section>

        <section className="panel stage" aria-label="Vista 3D e impresión">
          <div className="flip-wrap">
            <button className={'flip' + (flipped ? ' flipped' : '')} onClick={toggleFlip} aria-label={flipped ? 'Ver el frente de la carta' : 'Girar la carta para ver el dorso'}>
              <span className="flip-inner">
                <span className="flip-side front"><CardFace card={card} back={back} side="front" style={deckStyle} deckName={deckName} /></span>
                <span className="flip-side backside"><CardFace card={card} back={back} side="back" style={deckStyle} deckName={deckName} /></span>
              </span>
            </button>
            <p className="hint center">{flipped ? '🎴 Estás editando el dorso · toca para volver' : '👆 Toca la carta para ver el dorso'}</p>
          </div>
          {!fits && <div className="warn">⚠️ Las cartas no caben en el A4 con ese tamaño y hueco. Ajusta «Folio e impresión».</div>}
          <button className="btn primary big" onClick={exportPdf} disabled={!fits}>⬇️ Descargar PDF para imprimir ({sheets * 2} páginas)</button>

          <details className="section">
            <summary><span>🖨️ Folio e impresión</span><small>{perSheet} por folio · {size.name.split(' ')[0]}</small></summary>
            <div className="section-body">
          <div className="controls">
            <label className="field"><span>Cartas por folio</span>
              <select value={`${cfg.cols}x${cfg.rows}`} onChange={e => { const [c, r] = e.target.value.split('x').map(Number); setCfg({ ...cfg, cols: c, rows: r }); }}>
                <option value="3x3">9 cartas (3×3)</option><option value="2x4">8 cartas (2×4)</option>
                <option value="3x2">6 cartas (3×2)</option><option value="2x2">4 cartas (2×2)</option><option value="4x4">16 cartas (4×4)</option>
              </select></label>
            <label className="field"><span>Tamaño de carta</span>
              <select value={cfg.size} onChange={e => setCfg({ ...cfg, size: e.target.value as PrintCfg['size'] })}>
                {Object.entries(SIZES).map(([id, s]) => <option key={id} value={id}>{s.name}</option>)}
              </select></label>
            <label className="field"><span>Hueco para recortar: {cfg.gap} mm</span>
              <input type="range" min={0} max={12} step={1} value={cfg.gap} onChange={e => setCfg({ ...cfg, gap: Number(e.target.value) })} /></label>
            <label className="check"><input type="checkbox" checked={cfg.margin} onChange={e => setCfg({ ...cfg, margin: e.target.checked })} /> Dejar margen alrededor</label>
            <label className="check"><input type="checkbox" checked={cfg.cutMarks} onChange={e => setCfg({ ...cfg, cutMarks: e.target.checked })} /> Marcas de corte</label>
            <div className="row" role="group" aria-label="Cara del folio">
              <button className={'btn' + (sheetSide === 'front' ? ' primary' : '')} onClick={() => setSheetSide('front')}>Frente</button>
              <button className={'btn' + (sheetSide === 'back' ? ' primary' : '')} onClick={() => setSheetSide('back')}>Dorso (espejado)</button>
            </div>
          </div>
          <div className="sheet" aria-label={`Vista previa del folio, ${sheetSide === 'front' ? 'frente' : 'dorso'}`}>
            {sheetCards.map((c, i) => {
              const p = posFor(i, sheetSide);
              return (
                <div key={c.id} className="sheet-card" style={{ left: `${p.x / 210 * 100}%`, top: `${p.y / 297 * 100}%`, width: `${size.w / 210 * 100}%`, height: `${size.h / 297 * 100}%` }}>
                  <CardFace card={c} back={back} side={sheetSide} small style={deckStyle} deckName={deckName} />
                  {cfg.cutMarks && <span className="cut" aria-hidden="true" />}
                </div>
              );
            })}
          </div>
          <p className="hint">🖨️ Imprime a <strong>doble cara, borde largo, 100%</strong>. El dorso ya va espejado para caer detrás de su carta.</p>
          <div className="row wrap">
            <button className="btn ghost" onClick={alignmentPdf}>🎯 Test de alineación</button>
            <button className="btn ghost" onClick={tuckBoxPdf}>📦 Caja para el mazo</button>
            <label className="field cost"><span>€/folio</span><input type="number" step="0.01" min={0} value={paperPrice} onChange={e => setPaperPrice(Number(e.target.value) || 0)} /></label>
          </div>
          <p className="hint">🧾 {sheets} folio{sheets > 1 ? 's' : ''} A4, mejor cartulina 250-300 g · papel ≈ {(sheets * paperPrice).toFixed(2).replace('.', ',')} €</p>
              <p className="hint">Atajos: ←/→ cambiar de carta · Alt+←/→ reordenar · F girar · N nueva · Ctrl+Z deshacer.</p>
            </div>
          </details>
        </section>
      </main>
      {presenting && cards[presentIdx] && (
        <div className="present" role="dialog" aria-label="Presentación del mazo">
          <button className="btn ghost present-close" onClick={() => setPresenting(false)}>✕ Salir (Esc)</button>
          <button className={'flip present-card' + (presentFlip ? ' flipped' : '')} onClick={() => setPresentFlip(f => !f)} aria-label="Girar carta">
            <span className="flip-inner">
              <span className="flip-side front"><CardFace card={cards[presentIdx]} back={back} side="front" style={deckStyle} deckName={deckName} /></span>
              <span className="flip-side backside"><CardFace card={cards[presentIdx]} back={back} side="back" style={deckStyle} deckName={deckName} /></span>
            </span>
          </button>
          <div className="row present-nav">
            <button className="btn" onClick={() => { setPresentIdx((presentIdx - 1 + cards.length) % cards.length); setPresentFlip(false); }}>← Anterior</button>
            <span>{presentIdx + 1} / {cards.length} · toca la carta para girarla</span>
            <button className="btn" onClick={() => { setPresentIdx((presentIdx + 1) % cards.length); setPresentFlip(false); }}>Siguiente →</button>
          </div>
        </div>
      )}
      <footer>Hecho con CreaTuMazo · Tu mazo se guarda en este navegador, sin cuentas ni servidores.</footer>
    </div>
  );
}
