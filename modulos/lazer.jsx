(function () {
const { useState, useEffect, useMemo } = React;
const {
    CB, Icon, NavBtn, DesktopNavBtn,
    fmtLocal, hojeISO, normalizar, comprimirImagem
} = window;

// ==================== TEMAS & CONSTANTES ====================
const ARTES_LAZER = {
    comic: { lazer: 'art/lazer.jpg', social: 'art/social.jpg' },
    aventura: { lazer: 'art/aventura/lazer.jpg', social: 'art/aventura/social.jpg' },
    gumball: { lazer: 'art/gumball/lazer.jpg', social: 'art/gumball/social.jpg' }
};

const LAZER_THEMES = {
    comic: {
        isComic: true,
        isAventura: false,
        accent: '#F5B800',
        accentInk: '#141619',
        secondary: '#00D8FF',
        secondaryInk: '#141619',
        danger: '#FF4D2E',
        dangerInk: '#141619',
        warn: '#F5B800',
        warnInk: '#141619',
        ok: '#4ADE80',
        okInk: '#141619',
        muted: '#A6ADBA',
        stroke: '#08090B',
        chipBg: '#272C35',
        chipInk: '#F4F1E8',
        ticketBg: '#141619',
        ticketInk: '#F4F1E8',
        ticketMuted: '#B8BFC9',
        ticketBtnBg: '#F5B800',
        ticketBtnInk: '#141619'
    },
    aventura: {
        isComic: false,
        isAventura: true,
        accent: '#29A8DF',
        accentInk: '#FFFDF5',
        secondary: '#FF7EB6',
        secondaryInk: '#1F3A5F',
        danger: '#FF7B72',
        dangerInk: '#1F3A5F',
        warn: '#F7C631',
        warnInk: '#1F3A5F',
        ok: '#6BCB77',
        okInk: '#1F3A5F',
        muted: '#4A6384',
        stroke: '#1F3A5F',
        chipBg: '#FFF4C2',
        chipInk: '#1F3A5F',
        ticketBg: '#1F3A5F',
        ticketInk: '#FFFDF5',
        ticketMuted: '#CFE3F5',
        ticketBtnBg: '#F7C631',
        ticketBtnInk: '#1F3A5F'
    },
    gumball: {
        isComic: false,
        isAventura: false,
        isGumball: true,
        accent: '#00A8E8',
        accentInk: '#FFFFFF',
        secondary: '#FF5C8D',
        secondaryInk: '#FFFFFF',
        danger: '#EF4444',
        dangerInk: '#FFFFFF',
        warn: '#FFD60A',
        warnInk: '#141B2D',
        ok: '#22C55E',
        okInk: '#141B2D',
        muted: '#475569',
        stroke: '#141B2D',
        chipBg: '#FFF8D6',
        chipInk: '#141B2D',
        ticketBg: '#141B2D',
        ticketInk: '#FFFFFF',
        ticketMuted: '#CBD5E1',
        ticketBtnBg: '#FFD60A',
        ticketBtnInk: '#141B2D'
    },
    padrao: {
        isComic: false,
        isAventura: false,
        accent: 'var(--primary)',
        accentInk: '#FFFFFF',
        secondary: '#2B6CB0',
        secondaryInk: '#FFFFFF',
        danger: '#C53030',
        dangerInk: '#FFFFFF',
        warn: '#D49B2A',
        warnInk: '#FFFFFF',
        ok: '#2F855A',
        okInk: '#FFFFFF',
        muted: '#526260',
        stroke: '#CBD5E1',
        chipBg: '#E6EEED',
        chipInk: '#1C3332',
        ticketBg: '#1C3332',
        ticketInk: '#F5F7F6',
        ticketMuted: '#C7D7D4',
        ticketBtnBg: '#FFFFFF',
        ticketBtnInk: '#1C3332'
    }
};

const METAS_PADRAO = {
    filmes_mes: 4,
    series_mes: 1,
    livros_mes: 1,
    mensagens_semana: 3,
    roles_mes: 2,
    gameplay_mes: 2
};

const SERPER_STORAGE_KEY = 'casa_serper_api_key';
const TMDB_STORAGE_KEY = 'lazer_tmdb_api_key';

const CATEGORIAS_ROLE = [
    { id: 'bar_restaurante', label: 'Bar / Restaurante' },
    { id: 'evento_show', label: 'Show / Evento' },
    { id: 'parque_ar_livre', label: 'Parque / Ar livre' },
    { id: 'cinema_cultura', label: 'Cinema / Cultura' },
    { id: 'bate_volta', label: 'Bate-volta' },
    { id: 'outro', label: 'Outro' }
];

const CATEGORIAS_RESTAURANTE = [
    'Hambúrguer', 'Japonês', 'Italiana', 'Bar / Petiscos', 'Café / Padaria',
    'Churrasco / Carnes', 'Pizzaria', 'Brasileira / Regional', 'Doceria', 'Outro'
];

const FILTROS_CATEGORIA = [
    { id: 'todos', label: 'Todos' },
    { id: 'assistir', label: 'Assistir' },
    { id: 'ler', label: 'Ler' },
    { id: 'comer', label: 'Comer' },
    { id: 'ir', label: 'Ir' },
    { id: 'jogar', label: 'Jogar' }
];

const TIPOS_ADICAO_RAPIDA = [
    { id: 'filme', label: 'Filme', cat: 'assistir' },
    { id: 'serie', label: 'Série', cat: 'assistir' },
    { id: 'livro', label: 'Livro', cat: 'ler' },
    { id: 'restaurante', label: 'Comer', cat: 'comer' },
    { id: 'role', label: 'Ir', cat: 'ir' },
    { id: 'jogo', label: 'Jogo', cat: 'jogar' }
];

const PRIORIDADES = [
    { id: '', label: 'Sem prioridade' },
    { id: 'alta', label: 'Alta' },
    { id: 'media', label: 'Média' },
    { id: 'baixa', label: 'Baixa' }
];

const PRIORIDADE_LABEL = { alta: 'Prioridade alta', media: 'Prioridade média', baixa: 'Prioridade baixa' };
const CAT_LABEL = { assistir: 'Assistir', ler: 'Ler', comer: 'Comer', ir: 'Ir', jogar: 'Jogar' };
const MESES_PT = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

const TIPOS_AVALIAR_NOVO = [
    { id: 'filme', label: 'Filme', origem: 'lazer_midia' },
    { id: 'serie', label: 'Série', origem: 'lazer_midia' },
    { id: 'livro', label: 'Livro', origem: 'lazer_midia' },
    { id: 'jogo', label: 'Jogo', origem: 'lazer_midia' },
    { id: 'restaurante', label: 'Restaurante', origem: 'lazer_restaurantes' },
    { id: 'role', label: 'Rolê', origem: 'lazer_roles' }
];

const CRITERIOS_POR_TIPO = {
    restaurante: [
        ['nota_comida', 'Comida'],
        ['nota_atendimento', 'Atendimento'],
        ['nota_ambiente', 'Ambiente'],
        ['nota_custo', 'Custo-benefício']
    ],
    filme: [
        ['historia', 'História / roteiro'],
        ['atuacao', 'Atuação / personagens'],
        ['visual', 'Visual / fotografia'],
        ['ritmo', 'Ritmo / envolvimento']
    ],
    serie: [
        ['historia', 'História / roteiro'],
        ['atuacao', 'Atuação / personagens'],
        ['visual', 'Visual / fotografia'],
        ['ritmo', 'Ritmo / envolvimento']
    ],
    livro: [
        ['historia', 'História / conteúdo'],
        ['escrita', 'Escrita / estilo'],
        ['ritmo', 'Fluidez / ritmo'],
        ['impacto', 'Impacto / reflexão']
    ],
    jogo: [
        ['jogabilidade', 'Jogabilidade'],
        ['diversao', 'Diversão / replay'],
        ['visual_som', 'Visual e som'],
        ['historia', 'História / desafio']
    ],
    role: [
        ['ambiente', 'Clima / ambiente'],
        ['companhia', 'Companhia / vibe'],
        ['organizacao', 'Local / acesso'],
        ['custo', 'Custo-benefício']
    ]
};

function parseCustoPorPessoa(raw) {
    if (raw === null || raw === undefined) return { ok: true, valor: null };
    const txt = String(raw).replace(/R\$\s*/gi, '').trim();
    if (!txt) return { ok: true, valor: null };
    let norm = txt;
    if (norm.includes(',') && norm.includes('.')) {
        norm = norm.replace(/\./g, '').replace(',', '.');
    } else if (norm.includes(',')) {
        norm = norm.replace(',', '.');
    }
    const n = Number(norm);
    if (!Number.isFinite(n) || n < 0) return { ok: false, valor: null };
    return { ok: true, valor: Math.round(n * 100) / 100 };
}

function temCustoValido(v) {
    return v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0;
}

function formatarReaisBR(v) {
    return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarInputCusto(v) {
    return temCustoValido(v) ? Number(v).toFixed(2).replace('.', ',') : '';
}

function perguntaRepetir(tipo) {
    if (tipo === 'restaurante' || tipo === 'role') return 'Voltaria?';
    if (tipo === 'filme' || tipo === 'serie') return 'Assistiria de novo?';
    if (tipo === 'livro') return 'Leria de novo?';
    if (tipo === 'jogo') return 'Jogaria de novo?';
    return 'Faria de novo?';
}

function obterCriteriosDoDoc(origem, doc) {
    if (!doc) return [];
    const tipo = origem === 'lazer_restaurantes' ? 'restaurante' : (origem === 'lazer_roles' ? 'role' : (doc.tipo || 'filme'));
    const defs = CRITERIOS_POR_TIPO[tipo] || CRITERIOS_POR_TIPO.filme;
    const fonte = origem === 'lazer_restaurantes' ? doc : (doc.criterios || {});
    return defs
        .map(([k, label]) => ({ key: k, label, valor: Number(fonte[k] || 0) }))
        .filter((c) => c.valor > 0);
}

// ==================== HELPERS DE DATA & CLASSIFICAÇÃO ====================
function parseISOData(iso) {
    if (!iso) return null;
    const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
}

function diasDesdeISO(iso) {
    const dt = parseISOData(iso);
    if (!dt) return 999;
    const agora = new Date();
    const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    return Math.max(0, Math.round((hoje - dt) / (1000 * 60 * 60 * 24)));
}

function formatarDataCurtaBR(iso) {
    if (!iso) return '—';
    const p = String(iso).slice(0, 10).split('-');
    if (p.length !== 3) return iso;
    return `${p[2]}/${p[1]}`;
}

function formatarTempoRelativo(ms) {
    const n = Number(ms || 0);
    if (!n) return '';
    const dias = Math.max(0, Math.floor((Date.now() - n) / 86400000));
    if (dias === 0) return 'hoje';
    if (dias === 1) return 'há 1 dia';
    if (dias < 7) return `há ${dias} dias`;
    const sem = Math.floor(dias / 7);
    if (dias < 30) return sem === 1 ? 'há 1 semana' : `há ${sem} semanas`;
    const meses = Math.floor(dias / 30);
    return meses === 1 ? 'há 1 mês' : `há ${meses} meses`;
}

function chaveMesAtual(dt = new Date()) {
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function inicioSemanaSegISO() {
    const agora = new Date();
    const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    const dow = d.getDay();
    const diff = dow === 0 ? -6 : 1 - dow;
    d.setDate(d.getDate() + diff);
    return fmtLocal(d);
}

function diasParaAniversario(mmdd) {
    if (!mmdd || !/^\d{2}-\d{2}$/.test(mmdd)) return null;
    const [mm, dd] = mmdd.split('-').map(Number);
    const agora = new Date();
    const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    let prox = new Date(agora.getFullYear(), mm - 1, dd);
    if (prox < hoje) prox = new Date(agora.getFullYear() + 1, mm - 1, dd);
    return Math.round((prox - hoje) / (1000 * 60 * 60 * 24));
}

function categoriaDeMidia(tipo) {
    if (tipo === 'livro') return 'ler';
    if (tipo === 'jogo') return 'jogar';
    return 'assistir';
}

function rotuloTipoMidia(tipo) {
    if (tipo === 'serie') return 'Série';
    if (tipo === 'livro') return 'Livro';
    if (tipo === 'jogo') return 'Jogo';
    return 'Filme';
}

function mapearAbaInicial(aba) {
    if (!aba) return 'agora';
    if (aba === 'agora' || aba === 'panorama' || aba === 'gameplay') return 'agora';
    if (aba === 'quero' || aba === 'midia') return 'quero';
    if (aba === 'ja_fiz' || aba === 'restaurantes') return 'ja_fiz';
    if (aba === 'galera' || aba === 'social') return 'galera';
    return 'agora';
}

function statusLegivel(origem, status) {
    if (status === 'watchlist' || status === 'wishlist') return 'Quero';
    if (status === 'em_andamento') return 'Em andamento';
    if (status === 'agendado') return 'Agendado';
    if (status === 'concluido' || status === 'avaliado' || status === 'feito') return 'Já fiz';
    return origem === 'lazer_midia' ? 'Mídia' : 'Lista';
}

// ==================== COMPONENTES AUXILIARES ====================
function MiniArte({ cat, escuro = false, tamanho = 'w-12 h-14' }) {
    const stroke = escuro ? '#E4ECEA' : 'currentColor';
    const accent = '#D49B2A';
    const bg = escuro ? 'rgba(255,255,255,0.12)' : 'rgba(43,76,75,0.08)';
    return (
        <div
            className={`${tamanho} rounded-xl shrink-0 overflow-hidden flex items-center justify-center`}
            style={{ background: bg, border: `1px solid ${escuro ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)'}` }}
            aria-hidden="true"
        >
            {cat === 'ler' ? (
                <svg viewBox="0 0 48 56" className="w-full h-full">
                    <rect x="0" y="0" width="8" height="56" fill={stroke} opacity="0.85" />
                    <rect x="14" y="15" width="24" height="3" rx="1.5" fill={stroke} opacity="0.3" />
                    <rect x="14" y="23" width="18" height="3" rx="1.5" fill={stroke} opacity="0.22" />
                    <path d="M31 0h8v20l-4-3.5L31 20V0z" fill={accent} />
                </svg>
            ) : cat === 'comer' ? (
                <svg viewBox="0 0 48 56" className="w-full h-full">
                    <circle cx="24" cy="28" r="14" fill="none" stroke={stroke} strokeWidth="2.2" opacity="0.85" />
                    <circle cx="24" cy="28" r="8" fill={accent} opacity="0.4" />
                    <line x1="24" y1="8" x2="24" y2="12" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
                </svg>
            ) : cat === 'ir' ? (
                <svg viewBox="0 0 48 56" className="w-full h-full">
                    <circle cx="24" cy="30" r="10" fill={accent} opacity="0.9" />
                    <rect x="0" y="33" width="48" height="23" fill={stroke} opacity="0.16" />
                    <line x1="9" y1="38" x2="39" y2="38" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
                </svg>
            ) : cat === 'jogar' ? (
                <svg viewBox="0 0 48 56" className="w-full h-full">
                    <rect x="0" y="0" width="24" height="19" fill={stroke} opacity="0.14" />
                    <rect x="24" y="19" width="24" height="18" fill={stroke} opacity="0.14" />
                    <rect x="0" y="37" width="24" height="19" fill={stroke} opacity="0.14" />
                    <circle cx="24" cy="28" r="7" fill={accent} />
                </svg>
            ) : (
                <svg viewBox="0 0 48 56" className="w-full h-full">
                    <rect x="9" y="9" width="30" height="38" rx="4" fill="none" stroke={stroke} strokeWidth="2" opacity="0.75" />
                    <circle cx="24" cy="25" r="8" fill="none" stroke={accent} strokeWidth="2.4" />
                    <line x1="15" y1="40" x2="33" y2="40" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.4" />
                </svg>
            )}
        </div>
    );
}

function formatarNotaBR(v) {
    return Number(v || 0).toFixed(1).replace('.', ',');
}

function obterNotaUnificada(origem, doc) {
    if (!doc) return 0;
    if (origem === 'lazer_restaurantes') {
        const n = Number(doc.nota || 0);
        return n > 0 ? n : Number(doc.nota_media || 0);
    }
    return Number(doc.nota || 0);
}

function rotuloVeredito(veredito, tipoOuCat) {
    if (tipoOuCat === 'restaurante' || tipoOuCat === 'role' || tipoOuCat === 'comer' || tipoOuCat === 'ir') {
        if (veredito === 'voltaria') return 'Voltaria';
        if (veredito === 'talvez') return 'Talvez';
        if (veredito === 'nao_voltaria') return 'Não voltaria';
        return '';
    }
    if (tipoOuCat === 'filme' || tipoOuCat === 'serie' || tipoOuCat === 'assistir') {
        if (veredito === 'voltaria') return 'Assistiria de novo';
        if (veredito === 'talvez') return 'Talvez';
        if (veredito === 'nao_voltaria') return 'Não assistiria';
        return '';
    }
    if (tipoOuCat === 'livro' || tipoOuCat === 'ler') {
        if (veredito === 'voltaria') return 'Leria de novo';
        if (veredito === 'talvez') return 'Talvez';
        if (veredito === 'nao_voltaria') return 'Não leria de novo';
        return '';
    }
    if (tipoOuCat === 'jogo' || tipoOuCat === 'jogar') {
        if (veredito === 'voltaria') return 'Jogaria de novo';
        if (veredito === 'talvez') return 'Talvez';
        if (veredito === 'nao_voltaria') return 'Não jogaria de novo';
        return '';
    }
    if (veredito === 'voltaria') return 'Faria de novo';
    if (veredito === 'talvez') return 'Talvez';
    if (veredito === 'nao_voltaria') return 'Não faria de novo';
    return '';
}

function EstrelasMeiaInput({ valor, onChange, palette, idPrefix = 'star', compacto = false }) {
    const atual = Number(valor || 0);
    const pathD = 'M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z';
    const boxCls = compacto
        ? 'relative w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0'
        : 'relative w-12 h-12 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0';
    const svgSize = compacto ? 24 : 34;
    return (
        <div className={`flex items-center ${compacto ? 'gap-0' : 'justify-between gap-1'}`} role="group" aria-label="Nota de 0,5 a 5 estrelas em passos de meia estrela">
            {[1, 2, 3, 4, 5].map((i) => {
                const cheia = atual >= i;
                const meia = !cheia && atual >= i - 0.5;
                const gradId = `${idPrefix}_half_${i}`;
                return (
                    <div key={i} className={boxCls}>
                        <svg width={svgSize} height={svgSize} viewBox="0 0 24 24" aria-hidden="true">
                            {meia && (
                                <defs>
                                    <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="50%" stopColor={palette.warn} />
                                        <stop offset="50%" stopColor="rgba(148,163,184,0.28)" />
                                    </linearGradient>
                                </defs>
                            )}
                            <path
                                d={pathD}
                                fill={cheia ? palette.warn : (meia ? `url(#${gradId})` : 'rgba(148,163,184,0.25)')}
                                stroke={cheia || meia ? palette.warn : 'rgba(100,116,139,0.5)'}
                                strokeWidth="1.4"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <button
                            type="button"
                            onClick={() => onChange && onChange(i - 0.5)}
                            className="absolute inset-y-0 left-0 w-1/2 bg-transparent cursor-pointer"
                            aria-label={`Dar nota ${formatarNotaBR(i - 0.5)}`}
                        />
                        <button
                            type="button"
                            onClick={() => onChange && onChange(i)}
                            className="absolute inset-y-0 right-0 w-1/2 bg-transparent cursor-pointer"
                            aria-label={`Dar nota ${formatarNotaBR(i)}`}
                        />
                    </div>
                );
            })}
        </div>
    );
}

function EstrelasInput({ valor, onChange, palette, tamanho = 'w-4 h-4' }) {
    return (
        <div className="inline-flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => {
                const ativo = n <= Number(valor || 0);
                return (
                    <button
                        key={n}
                        type="button"
                        onClick={() => onChange && onChange(n)}
                        className={`p-1 min-w-[32px] min-h-[32px] flex items-center justify-center transition ${onChange ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
                        style={{ color: ativo ? palette.warn : palette.muted, opacity: ativo ? 1 : 0.4 }}
                        aria-label={`${n} estrela(s)`}
                        title={`${n} estrela(s)`}
                    >
                        <Icon name="star" className={tamanho} />
                    </button>
                );
            })}
        </div>
    );
}

function BarraMeta({ label, atual, meta, cor, palette }) {
    const m = Math.max(1, Number(meta || 1));
    const a = Number(atual || 0);
    const pct = Math.min(100, Math.round((a / m) * 100));
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="truncate">{label}</span>
                <span className="tabular-nums" style={{ color: a >= m ? palette.ok : 'inherit' }}>{a}/{m}</span>
            </div>
            <div className="lazer-bar-track">
                <div className="lazer-bar-fill" style={{ width: `${pct}%`, background: a >= m ? palette.ok : cor }} />
            </div>
        </div>
    );
}

// ==================== MÓDULO PRINCIPAL ====================
function ModuloLazer({ user, temaAtivo, mostrarToast, executar, sair, subAbaInicial }) {
    const uid = user && user.uid;
    const modoLocal = CB.mode === 'local';
    const escopoPessoal = useMemo(() => (uid ? { escopo: 'pessoal', uid } : null), [uid]);
    const palette = LAZER_THEMES[temaAtivo] || LAZER_THEMES.padrao;
    const arteTema = ARTES_LAZER[temaAtivo] || null;

    const [abaAtiva, setAbaAtiva] = useState(() => mapearAbaInicial(subAbaInicial && subAbaInicial.aba));
    const [gameplayAberto, setGameplayAberto] = useState(() => Boolean(subAbaInicial && subAbaInicial.aba === 'gameplay'));
    const [descobrirAberto, setDescobrirAberto] = useState(false);
    const [opcionaisAberto, setOpcionaisAberto] = useState(false);
    const [modalRegistrarMsg, setModalRegistrarMsg] = useState(false);
    const [msgAvulsaNome, setMsgAvulsaNome] = useState('');

    useEffect(() => {
        if (subAbaInicial && subAbaInicial.aba) {
            setAbaAtiva(mapearAbaInicial(subAbaInicial.aba));
            if (subAbaInicial.aba === 'gameplay') setGameplayAberto(true);
        }
    }, [subAbaInicial]);

    const [loading, setLoading] = useState(true);
    const [erroNuvem, setErroNuvem] = useState('');

    // Dados Pessoais
    const [configDoc, setConfigDoc] = useState({
        id: 'principal',
        seed_aplicado: false,
        metas: { ...METAS_PADRAO },
        modo_pausa_ativo: false,
        modo_pausa_desde: '',
        jogo_atual: '',
        cidade: ''
    });
    const [midias, setMidias] = useState([]);
    const [contatos, setContatos] = useState([]);
    const [mensagensLog, setMensagensLog] = useState([]);
    const [roles, setRoles] = useState([]);
    const [restaurantes, setRestaurantes] = useState([]);
    const [gameplayDias, setGameplayDias] = useState([]);

    // Agora: filtro & item sorteado
    const [humorLivre, setHumorLivre] = useState('casa'); // 'casa' | 'sair'
    const [sorteadoChave, setSorteadoChave] = useState('');

    // Quero: adição rápida & filtro
    const [filtroQuero, setFiltroQuero] = useState('todos'); // todos|assistir|ler|comer|ir|jogar
    const [rapidoNome, setRapidoNome] = useState('');
    const [rapidoTipo, setRapidoTipo] = useState('filme'); // filme|serie|livro|restaurante|role|jogo
    const [rapidoIndicado, setRapidoIndicado] = useState('');
    const [rapidoPrioridade, setRapidoPrioridade] = useState('');
    const [rapidoObs, setRapidoObs] = useState('');
    const [rapidoLocal, setRapidoLocal] = useState('');
    const [rapidoCatRest, setRapidoCatRest] = useState('Outro');

    // Modais globais
    const [modalMetasAberto, setModalMetasAberto] = useState(false);
    const [formMetas, setFormMetas] = useState({ ...METAS_PADRAO });
    const [modalApisAberto, setModalApisAberto] = useState(false);
    const [cidadeInput, setCidadeInput] = useState('');
    const [serperInput, setSerperInput] = useState(() => { try { return localStorage.getItem(SERPER_STORAGE_KEY) || ''; } catch (e) { return ''; } });
    const [tmdbInput, setTmdbInput] = useState(() => { try { return localStorage.getItem(TMDB_STORAGE_KEY) || ''; } catch (e) { return ''; } });

    // Modal Mídia (inclui Google Books & TMDB opcionais + tipo 'jogo')
    const [modalMidia, setModalMidia] = useState(null);
    const [buscaApiMidia, setBuscaApiMidia] = useState('');
    const [resultadosApiMidia, setResultadosApiMidia] = useState([]);
    const [buscandoApiMidia, setBuscandoApiMidia] = useState(false);
    const [formMidia, setFormMidia] = useState({
        tipo: 'filme', titulo: '', autor_diretor: '', capa_url: '', ano: '', genero: '',
        status: 'watchlist', pagina_atual: 0, paginas_total: 0, temporada_atual: 1, episodio_atual: 1,
        partidas: 0, nota: 0, indicado_por: '', prioridade: '', observacao: ''
    });

    // Social / Galera estados
    const [modalContato, setModalContato] = useState(null);
    const [formContato, setFormContato] = useState({ nome: '', grupo_relacao: 'Amigo(a)', ultimo_contato: '', aniversario_mmdd: '', notas: '' });
    const [modalRole, setModalRole] = useState(null);
    const [formRole, setFormRole] = useState({ titulo: '', categoria: 'bar_restaurante', local: '', data: '', com_quem: '', status: 'wishlist', link: '', indicado_por: '', prioridade: '', observacao: '' });

    // Restaurantes / Descobrir estados
    const [modalRest, setModalRest] = useState(null);
    const [formRest, setFormRest] = useState({
        nome: '', bairro: '', categoria: 'Hambúrguer', faixa_preco: '$$', endereco: '', link_maps: '',
        status: 'avaliado', prato_pedido: '', foto_prato: '',
        nota_comida: 5, nota_atendimento: 5, nota_ambiente: 4, nota_custo: 4,
        veredito: 'voltaria', dica_proxima: '', visitado_em: hojeISO(), contar_role: true,
        custo_por_pessoa: '',
        indicado_por: '', prioridade: '', observacao: ''
    });
    const [buscaLugarRest, setBuscaLugarRest] = useState('');
    const [resultadosLugarRest, setResultadosLugarRest] = useState([]);
    const [buscandoLugarRest, setBuscandoLugarRest] = useState(false);

    // Já fiz: filtro, busca & ordenação
    const [filtroJaFiz, setFiltroJaFiz] = useState('todos');
    const [buscaJaFiz, setBuscaJaFiz] = useState('');
    const [ordemJaFiz, setOrdemJaFiz] = useState('data'); // 'data' | 'nota'

    // Modal unificado de Avaliação (meia estrela 0,5 a 5)
    const [modalAvaliar, setModalAvaliar] = useState(null); // { origem, doc, novo: bool }
    const [detalhesAvaliarAberto, setDetalhesAvaliarAberto] = useState(false);
    const [erroAvaliar, setErroAvaliar] = useState('');
    const [formAvaliar, setFormAvaliar] = useState({
        tipoNovo: 'filme',
        nota: 0, veredito: '', comentario: '', data: hojeISO(),
        custo_por_pessoa: '',
        criterios: {},
        // restaurante
        nome: '', bairro: '', categoria: 'Outro', faixa_preco: '$$',
        prato_pedido: '', foto_prato: '',
        nota_comida: 0, nota_atendimento: 0, nota_ambiente: 0, nota_custo: 0,
        contar_role: false,
        // mídia / jogo
        autor_diretor: '', ano: '', genero: '', partidas: 0,
        // rolê
        local: '', com_quem: '', categoria_role: 'bar_restaurante'
    });

    // Gameplay estados
    const [mesGameplay, setMesGameplay] = useState(() => {
        const d = new Date();
        return { ano: d.getFullYear(), mes: d.getMonth() };
    });
    const [jogoInput, setJogoInput] = useState('');

    // ==================== ASSINATURAS FIRESTORE ====================
    useEffect(() => {
        if (!uid || !escopoPessoal) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setErroNuvem('');
        const prontos = new Set();
        const marcar = (k) => {
            prontos.add(k);
            if (prontos.size >= 5) setLoading(false);
        };
        const falha = (err) => {
            console.error('Erro Aba Lazer:', err);
            setErroNuvem(
                err && err.code === 'permission-denied'
                    ? 'Sem permissão no Firestore para a área pessoal de Lazer & Social.'
                    : 'Erro ao sincronizar Lazer & Social: ' + ((err && err.message) || 'desconhecido')
            );
            setLoading(false);
        };

        const unsubs = [
            CB.subscribeCollection('lazer_config', (docs) => {
                const doc = docs.find((d) => d.id === 'principal');
                if (doc) {
                    setConfigDoc((prev) => ({
                        ...prev,
                        ...doc,
                        metas: { ...METAS_PADRAO, ...(doc.metas || {}) },
                        cidade: doc.cidade || ''
                    }));
                    setJogoInput(doc.jogo_atual || '');
                    setCidadeInput(doc.cidade || '');
                }
                marcar('config');
            }, falha, escopoPessoal),
            CB.subscribeCollection('lazer_midia', (docs) => { setMidias(docs); marcar('midia'); }, falha, escopoPessoal),
            CB.subscribeCollection('lazer_contatos', (docs) => { setContatos(docs); marcar('contatos'); }, falha, escopoPessoal),
            CB.subscribeCollection('lazer_mensagens_log', (docs) => { setMensagensLog(docs); }, (e) => console.warn(e), escopoPessoal),
            CB.subscribeCollection('lazer_roles', (docs) => { setRoles(docs); marcar('roles'); }, falha, escopoPessoal),
            CB.subscribeCollection('lazer_restaurantes', (docs) => { setRestaurantes(docs); marcar('rest'); }, falha, escopoPessoal),
            CB.subscribeCollection('lazer_gameplay', (docs) => { setGameplayDias(docs); }, (e) => console.warn(e), escopoPessoal)
        ];

        return () => unsubs.forEach((u) => u && u());
    }, [uid, escopoPessoal]);

    // ==================== LIMPEZA SEGURA DE EXEMPLOS ANTIGOS ====================
    const ehSeedIntocado = (doc, col, logs) => {
        if (!doc || !String(doc.id || '').includes('_seed_')) return false;
        if (col === 'lazer_contatos') {
            if (doc.atualizado_em) return false;
            if ((doc.aniversario_mmdd || '').trim() || (doc.notas || '').trim()) return false;
            if (!['Grupo da Galera', 'Família'].includes(doc.nome)) return false;
            if ((logs || []).some((l) => l.contato_id === doc.id)) return false;
            return true;
        }
        if (Number(doc.atualizado_em || 0) > Number(doc.criado_em || 0)) return false;
        if (['concluido', 'avaliado', 'feito'].includes(doc.status)) return false;
        return true;
    };

    const itensSeedIntocados = useMemo(() => {
        const lista = [];
        midias.forEach((d) => { if (ehSeedIntocado(d, 'lazer_midia', mensagensLog)) lista.push({ col: 'lazer_midia', id: d.id }); });
        contatos.forEach((d) => { if (ehSeedIntocado(d, 'lazer_contatos', mensagensLog)) lista.push({ col: 'lazer_contatos', id: d.id }); });
        roles.forEach((d) => { if (ehSeedIntocado(d, 'lazer_roles', mensagensLog)) lista.push({ col: 'lazer_roles', id: d.id }); });
        restaurantes.forEach((d) => { if (ehSeedIntocado(d, 'lazer_restaurantes', mensagensLog)) lista.push({ col: 'lazer_restaurantes', id: d.id }); });
        return lista;
    }, [midias, contatos, roles, restaurantes, mensagensLog]);

    const apagarExemplos = async () => {
        const qtd = itensSeedIntocados.length;
        if (!qtd) return;
        if (!confirm(`Apagar ${qtd} item(ns) de exemplo ainda não editados? Itens que você criou ou editou serão mantidos.`)) return;
        await executar(async () => {
            const ops = itensSeedIntocados.map((it) => ({ type: 'delete', col: it.col, id: it.id }));
            await CB.batchOps(ops, escopoPessoal);
            mostrarToast(`${qtd} exemplo(s) removido(s)!`);
        }, 'Erro ao apagar exemplos.');
    };

    // ==================== LISTAS UNIFICADAS & MÉTRICAS ====================
    const mesAtualChave = chaveMesAtual();
    const inicioSemana = inicioSemanaSegISO();
    const cidadeUsuario = (configDoc.cidade || '').trim();

    const itensQuero = useMemo(() => {
        const m = midias
            .filter((x) => x.status === 'watchlist')
            .map((x) => ({
                chave: `lazer_midia:${x.id}`,
                origem: 'lazer_midia',
                id: x.id,
                cat: categoriaDeMidia(x.tipo),
                titulo: x.titulo || '',
                sub: [rotuloTipoMidia(x.tipo), x.genero, x.ano].filter(Boolean).join(' · '),
                onde: 'casa',
                indicado_por: x.indicado_por || '',
                prioridade: x.prioridade || '',
                observacao: x.observacao || '',
                capa_url: x.capa_url || '',
                criado_em: Number(x.criado_em || x.atualizado_em || 0),
                atualizado_em: Number(x.atualizado_em || x.criado_em || 0),
                raw: x
            }));
        const r = restaurantes
            .filter((x) => x.status === 'wishlist')
            .map((x) => ({
                chave: `lazer_restaurantes:${x.id}`,
                origem: 'lazer_restaurantes',
                id: x.id,
                cat: 'comer',
                titulo: x.nome || '',
                sub: [x.categoria, x.bairro || cidadeUsuario].filter(Boolean).join(', ') || 'Restaurante',
                onde: 'sair',
                indicado_por: x.indicado_por || '',
                prioridade: x.prioridade || '',
                observacao: x.observacao || x.dica_proxima || '',
                capa_url: x.foto_prato || '',
                criado_em: Number(x.criado_em || x.atualizado_em || 0),
                atualizado_em: Number(x.atualizado_em || x.criado_em || 0),
                raw: x
            }));
        const rl = roles
            .filter((x) => x.status === 'wishlist')
            .map((x) => ({
                chave: `lazer_roles:${x.id}`,
                origem: 'lazer_roles',
                id: x.id,
                cat: 'ir',
                titulo: x.titulo || '',
                sub: [(CATEGORIAS_ROLE.find((c) => c.id === x.categoria) || {}).label || 'Passeio', x.local].filter(Boolean).join(' · '),
                onde: 'sair',
                indicado_por: x.indicado_por || '',
                prioridade: x.prioridade || '',
                observacao: x.observacao || '',
                capa_url: '',
                criado_em: Number(x.criado_em || x.atualizado_em || 0),
                atualizado_em: Number(x.atualizado_em || x.criado_em || 0),
                raw: x
            }));
        const ordemPrio = { alta: 0, media: 1, baixa: 2, '': 3 };
        return [...m, ...r, ...rl].sort((a, b) =>
            (ordemPrio[a.prioridade] ?? 3) - (ordemPrio[b.prioridade] ?? 3) ||
            b.atualizado_em - a.atualizado_em
        );
    }, [midias, restaurantes, roles, cidadeUsuario]);

    const queroFiltrados = useMemo(() => {
        return itensQuero.filter((it) => filtroQuero === 'todos' || it.cat === filtroQuero);
    }, [itensQuero, filtroQuero]);

    const poolSorteio = useMemo(() => {
        return itensQuero.filter((it) => it.onde === humorLivre);
    }, [itensQuero, humorLivre]);

    const itemSorteado = useMemo(() => {
        if (!poolSorteio.length) return null;
        return poolSorteio.find((it) => it.chave === sorteadoChave) || poolSorteio[0];
    }, [poolSorteio, sorteadoChave]);

    useEffect(() => {
        if (poolSorteio.length > 0 && !poolSorteio.some((it) => it.chave === sorteadoChave)) {
            setSorteadoChave(poolSorteio[0].chave);
        }
    }, [poolSorteio, sorteadoChave]);

    const emAndamentoMidia = useMemo(() => {
        return midias
            .filter((m) => m.status === 'em_andamento')
            .sort((a, b) => Number(b.atualizado_em || 0) - Number(a.atualizado_em || 0));
    }, [midias]);

    const rolesAgendados = useMemo(() => {
        return roles
            .filter((r) => r.status === 'agendado')
            .sort((a, b) => String(a.data || '9999').localeCompare(String(b.data || '9999')));
    }, [roles]);

    // Detector de duplicados na adição rápida
    const duplicadosDetectados = useMemo(() => {
        const q = normalizar(rapidoNome);
        if (q.length < 2) return [];
        const hits = [];
        midias.forEach((m) => {
            if (normalizar(m.titulo) === q) hits.push(`${m.titulo} (${statusLegivel('lazer_midia', m.status)})`);
        });
        restaurantes.forEach((r) => {
            if (normalizar(r.nome) === q) hits.push(`${r.nome} (${statusLegivel('lazer_restaurantes', r.status)})`);
        });
        roles.forEach((r) => {
            if (normalizar(r.titulo) === q) hits.push(`${r.titulo} (${statusLegivel('lazer_roles', r.status)})`);
        });
        return hits;
    }, [rapidoNome, midias, restaurantes, roles]);

    const metricas = useMemo(() => {
        const filmesMes = midias.filter((m) => m.tipo === 'filme' && m.status === 'concluido' && String(m.concluido_em || '').startsWith(mesAtualChave)).length;
        const seriesMes = midias.filter((m) => m.tipo === 'serie' && m.status === 'concluido' && String(m.concluido_em || '').startsWith(mesAtualChave)).length;
        const livrosMes = midias.filter((m) => m.tipo === 'livro' && m.status === 'concluido' && String(m.concluido_em || '').startsWith(mesAtualChave)).length;
        const msgsSemana = mensagensLog.filter((l) => String(l.data || '') >= inicioSemana).length;
        const rolesMes = roles.filter((r) => r.status === 'feito' && String(r.data || '').startsWith(mesAtualChave)).length;
        const gameplayMes = gameplayDias.filter((g) => String(g.data || '').startsWith(mesAtualChave)).length;
        return { filmesMes, seriesMes, livrosMes, msgsSemana, rolesMes, gameplayMes };
    }, [midias, mensagensLog, roles, gameplayDias, mesAtualChave, inicioSemana]);

    const contatosOrdenados = useMemo(() => {
        return [...contatos]
            .map((c) => ({ ...c, diasSemFalar: diasDesdeISO(c.ultimo_contato) }))
            .sort((a, b) => b.diasSemFalar - a.diasSemFalar);
    }, [contatos]);

    const aniversariosProximos = useMemo(() => {
        return contatos
            .map((c) => ({ ...c, diasAniv: diasParaAniversario(c.aniversario_mmdd) }))
            .filter((c) => c.diasAniv !== null && c.diasAniv <= 30)
            .sort((a, b) => a.diasAniv - b.diasAniv);
    }, [contatos]);

    const itensJaFiz = useMemo(() => {
        const m = midias
            .filter((x) => x.status === 'concluido')
            .map((x) => ({
                chave: `lazer_midia:${x.id}`, origem: 'lazer_midia', id: x.id,
                cat: categoriaDeMidia(x.tipo), tipoAvaliar: x.tipo || 'filme', titulo: x.titulo || '',
                sub: [rotuloTipoMidia(x.tipo), x.genero, x.ano].filter(Boolean).join(' · '),
                nota: obterNotaUnificada('lazer_midia', x),
                veredito: x.veredito || '',
                data: x.concluido_em || '',
                custo_por_pessoa: temCustoValido(x.custo_por_pessoa) ? Number(x.custo_por_pessoa) : null,
                criteriosAvaliados: obterCriteriosDoDoc('lazer_midia', x),
                comentario: x.observacao || '',
                capa_url: x.capa_url || '',
                raw: x
            }));
        const r = restaurantes
            .filter((x) => x.status === 'avaliado')
            .map((x) => ({
                chave: `lazer_restaurantes:${x.id}`, origem: 'lazer_restaurantes', id: x.id,
                cat: 'comer', tipoAvaliar: 'restaurante', titulo: x.nome || '',
                sub: [x.categoria, x.bairro || cidadeUsuario, x.faixa_preco].filter(Boolean).join(', ') || 'Restaurante',
                nota: obterNotaUnificada('lazer_restaurantes', x),
                veredito: x.veredito || '',
                data: x.visitado_em || '',
                custo_por_pessoa: temCustoValido(x.custo_por_pessoa) ? Number(x.custo_por_pessoa) : null,
                criteriosAvaliados: obterCriteriosDoDoc('lazer_restaurantes', x),
                comentario: x.dica_proxima || x.observacao || '',
                capa_url: x.foto_prato || '',
                raw: x
            }));
        const rl = roles
            .filter((x) => x.status === 'feito' && !String(x.id || '').startsWith('rol_rst_'))
            .map((x) => ({
                chave: `lazer_roles:${x.id}`, origem: 'lazer_roles', id: x.id,
                cat: 'ir', tipoAvaliar: 'role', titulo: x.titulo || '',
                sub: [x.local, x.com_quem ? `com ${x.com_quem}` : ''].filter(Boolean).join(' · ') || 'Passeio',
                nota: obterNotaUnificada('lazer_roles', x),
                veredito: x.veredito || '',
                data: x.data || '',
                custo_por_pessoa: temCustoValido(x.custo_por_pessoa) ? Number(x.custo_por_pessoa) : null,
                criteriosAvaliados: obterCriteriosDoDoc('lazer_roles', x),
                comentario: x.observacao || '',
                capa_url: '',
                raw: x
            }));
        return [...m, ...r, ...rl].sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));
    }, [midias, restaurantes, roles, cidadeUsuario]);

    const jaFizFiltrados = useMemo(() => {
        const q = normalizar(buscaJaFiz);
        const lista = itensJaFiz
            .filter((it) => filtroJaFiz === 'todos' || it.cat === filtroJaFiz)
            .filter((it) => {
                if (!q) return true;
                const extra = it.raw && it.raw.prato_pedido ? ` ${it.raw.prato_pedido}` : '';
                return normalizar(`${it.titulo} ${it.sub} ${it.comentario}${extra}`).includes(q);
            });
        if (ordemJaFiz === 'nota') {
            return [...lista].sort((a, b) => (b.nota - a.nota) || String(b.data || '').localeCompare(String(a.data || '')));
        }
        return [...lista].sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));
    }, [itensJaFiz, filtroJaFiz, buscaJaFiz, ordemJaFiz]);

    const resumoMesJaFiz = useMemo(() => {
        const doMes = itensJaFiz.filter((it) => String(it.data || '').startsWith(mesAtualChave));
        const comNota = doMes.filter((it) => it.nota > 0);
        const media = comNota.length > 0
            ? comNota.reduce((s, it) => s + it.nota, 0) / comNota.length
            : 0;
        const comCusto = doMes.filter((it) => it.custo_por_pessoa !== null);
        const totalCustoMes = comCusto.reduce((s, it) => s + it.custo_por_pessoa, 0);
        const porCat = { assistir: 0, ler: 0, comer: 0, ir: 0, jogar: 0 };
        doMes.forEach((it) => { if (porCat[it.cat] !== undefined) porCat[it.cat] += 1; });
        const melhorObra = midias
            .filter((m) => m.status === 'concluido' && String(m.concluido_em || '').startsWith(mesAtualChave) && Number(m.nota || 0) > 0)
            .sort((a, b) => Number(b.nota || 0) - Number(a.nota || 0))[0] || null;
        const melhorRest = restaurantes
            .filter((r) => r.status === 'avaliado' && obterNotaUnificada('lazer_restaurantes', r) > 0)
            .sort((a, b) => obterNotaUnificada('lazer_restaurantes', b) - obterNotaUnificada('lazer_restaurantes', a))[0] || null;
        return { total: doMes.length, media, totalCustoMes, qtdComCustoMes: comCusto.length, porCat, melhorObra, melhorRest };
    }, [itensJaFiz, mesAtualChave, midias, restaurantes]);

    // ==================== AÇÕES CONFIG & METAS ====================
    const salvarConfigParcial = async (patch, msg) => {
        const novo = { ...configDoc, ...patch, id: 'principal' };
        setConfigDoc(novo);
        await executar(async () => {
            await CB.saveDoc('lazer_config', 'principal', novo, escopoPessoal);
            if (msg) mostrarToast(msg);
        }, 'Erro ao salvar configuração.');
    };

    const salvarMetas = async (e) => {
        e.preventDefault();
        await salvarConfigParcial({
            metas: {
                filmes_mes: Math.max(1, Number(formMetas.filmes_mes) || 1),
                series_mes: Math.max(1, Number(formMetas.series_mes) || 1),
                livros_mes: Math.max(1, Number(formMetas.livros_mes) || 1),
                mensagens_semana: Math.max(1, Number(formMetas.mensagens_semana) || 1),
                roles_mes: Math.max(1, Number(formMetas.roles_mes) || 1),
                gameplay_mes: Math.max(1, Number(formMetas.gameplay_mes) || 1)
            }
        }, 'Metas atualizadas!');
        setModalMetasAberto(false);
    };

    const salvarApisLocais = async (e) => {
        e.preventDefault();
        try {
            if (serperInput.trim()) localStorage.setItem(SERPER_STORAGE_KEY, serperInput.trim());
            else localStorage.removeItem(SERPER_STORAGE_KEY);
            if (tmdbInput.trim()) localStorage.setItem(TMDB_STORAGE_KEY, tmdbInput.trim());
            else localStorage.removeItem(TMDB_STORAGE_KEY);
        } catch (err) {}
        await salvarConfigParcial({ cidade: cidadeInput.trim() });
        setModalApisAberto(false);
        mostrarToast('Configurações e chaves salvas!');
    };

    // ==================== AÇÕES AGORA (SORTEIO) ====================
    const sortearOutro = () => {
        if (poolSorteio.length === 0) return;
        if (poolSorteio.length === 1) {
            setSorteadoChave(poolSorteio[0].chave);
            return;
        }
        const candidatos = poolSorteio.filter((it) => it.chave !== (itemSorteado && itemSorteado.chave));
        const escolhido = candidatos[Math.floor(Math.random() * candidatos.length)] || poolSorteio[0];
        setSorteadoChave(escolhido.chave);
    };

    // ==================== MODAL UNIFICADO DE AVALIAÇÃO ====================
    const abrirAvaliarNova = (tipoInicial = 'filme') => {
        setErroAvaliar('');
        setDetalhesAvaliarAberto(false);
        const meta = TIPOS_AVALIAR_NOVO.find((t) => t.id === tipoInicial) || TIPOS_AVALIAR_NOVO[0];
        setFormAvaliar({
            tipoNovo: meta.id,
            nota: 0, veredito: '', comentario: '', data: hojeISO(),
            custo_por_pessoa: '',
            criterios: {},
            nome: '', bairro: '', categoria: 'Outro', faixa_preco: '$$',
            prato_pedido: '', foto_prato: '',
            nota_comida: 0, nota_atendimento: 0, nota_ambiente: 0, nota_custo: 0,
            contar_role: meta.id === 'restaurante',
            autor_diretor: '', ano: '', genero: '', partidas: 0,
            local: cidadeUsuario || '', com_quem: '', categoria_role: 'bar_restaurante'
        });
        setModalAvaliar({ origem: meta.origem, doc: null, novo: true });
    };

    const abrirAvaliar = (origem, doc = null) => {
        if (!doc) {
            const tipoPadrao = origem === 'lazer_restaurantes' ? 'restaurante' : (origem === 'lazer_roles' ? 'role' : 'filme');
            abrirAvaliarNova(tipoPadrao);
            return;
        }
        setErroAvaliar('');
        setDetalhesAvaliarAberto(false);
        const jaAvaliado = ['concluido', 'avaliado', 'feito'].includes(doc.status);
        const notaExistente = obterNotaUnificada(origem, doc);
        const dataExistente = origem === 'lazer_restaurantes'
            ? doc.visitado_em
            : origem === 'lazer_midia'
                ? doc.concluido_em
                : doc.data;
        const tipoExistente = origem === 'lazer_restaurantes' ? 'restaurante' : (origem === 'lazer_roles' ? 'role' : (doc.tipo || 'filme'));
        setFormAvaliar({
            tipoNovo: tipoExistente,
            nota: notaExistente,
            veredito: jaAvaliado ? (doc.veredito || '') : '',
            comentario: origem === 'lazer_restaurantes'
                ? (doc.dica_proxima || doc.observacao || '')
                : (doc.observacao || ''),
            data: dataExistente || hojeISO(),
            custo_por_pessoa: formatarInputCusto(doc.custo_por_pessoa),
            criterios: { ...(doc.criterios || {}) },
            nome: doc.nome || doc.titulo || '',
            bairro: doc.bairro || '',
            categoria: doc.categoria || 'Outro',
            faixa_preco: doc.faixa_preco || '$$',
            prato_pedido: doc.prato_pedido || '',
            foto_prato: doc.foto_prato || '',
            nota_comida: Number(doc.nota_comida || 0),
            nota_atendimento: Number(doc.nota_atendimento || 0),
            nota_ambiente: Number(doc.nota_ambiente || 0),
            nota_custo: Number(doc.nota_custo || 0),
            contar_role: origem === 'lazer_restaurantes' && !jaAvaliado,
            autor_diretor: doc.autor_diretor || '',
            ano: doc.ano || '',
            genero: doc.genero || '',
            partidas: Number(doc.partidas || 0),
            local: doc.local || '',
            com_quem: doc.com_quem || '',
            categoria_role: doc.categoria || 'bar_restaurante'
        });
        setModalAvaliar({ origem, doc, novo: false });
    };

    const handleUploadFotoAvaliar = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            const b64 = await comprimirImagem(file, 720, 0.72);
            setFormAvaliar((prev) => ({ ...prev, foto_prato: b64 }));
        } catch (err) {
            mostrarToast('Erro ao processar imagem do prato.', 'erro');
        }
    };

    const obterTipoAvaliarAtual = () => {
        if (!modalAvaliar) return 'filme';
        if (modalAvaliar.novo) return formAvaliar.tipoNovo || 'filme';
        if (modalAvaliar.origem === 'lazer_restaurantes') return 'restaurante';
        if (modalAvaliar.origem === 'lazer_roles') return 'role';
        return (modalAvaliar.doc && modalAvaliar.doc.tipo) || 'filme';
    };

    const aplicarMedia4Criterios = () => {
        const tipoAtual = obterTipoAvaliarAtual();
        const defs = CRITERIOS_POR_TIPO[tipoAtual] || CRITERIOS_POR_TIPO.filme;
        const vals = defs
            .map(([k]) => tipoAtual === 'restaurante' ? Number(formAvaliar[k] || 0) : Number((formAvaliar.criterios && formAvaliar.criterios[k]) || 0))
            .filter((v) => v > 0);
        if (!vals.length) {
            setErroAvaliar('Preencha ao menos um critério para calcular a média.');
            return;
        }
        const raw = vals.reduce((a, b) => a + b, 0) / vals.length;
        const arred = Math.max(0.5, Math.min(5, Math.round(raw * 2) / 2));
        setFormAvaliar((p) => ({ ...p, nota: arred }));
        setErroAvaliar('');
    };

    const salvarAvaliacao = async (e) => {
        e.preventDefault();
        if (!modalAvaliar) return;
        const notaNum = Number(formAvaliar.nota || 0);
        if (notaNum < 0.5 || notaNum > 5) {
            setErroAvaliar('Escolha uma nota entre 0,5 e 5 estrelas para salvar.');
            return;
        }
        if (modalAvaliar.novo && !formAvaliar.nome.trim()) {
            setErroAvaliar('Informe o nome do item.');
            return;
        }
        const custoParsed = parseCustoPorPessoa(formAvaliar.custo_por_pessoa);
        if (!custoParsed.ok) {
            setErroAvaliar('Custo por pessoa inválido. Use apenas números (ex.: 45,50) ou deixe em branco.');
            return;
        }
        const custoValor = custoParsed.valor;
        const agora = Date.now();
        const { doc, novo } = modalAvaliar;
        const tipoAtual = obterTipoAvaliarAtual();
        const origemSalvar = tipoAtual === 'restaurante' ? 'lazer_restaurantes' : (tipoAtual === 'role' ? 'lazer_roles' : 'lazer_midia');
        const dataSalva = formAvaliar.data || hojeISO();

        const criteriosLimpos = {};
        if (tipoAtual !== 'restaurante') {
            (CRITERIOS_POR_TIPO[tipoAtual] || []).forEach(([k]) => {
                const v = Number((formAvaliar.criterios && formAvaliar.criterios[k]) || 0);
                if (v > 0) criteriosLimpos[k] = v;
            });
        }

        await executar(async () => {
            if (origemSalvar === 'lazer_restaurantes') {
                const id = doc ? doc.id : `rst_${agora}_${Math.floor(Math.random() * 1000)}`;
                const payload = {
                    ...(doc || {}),
                    id,
                    nome: (doc ? doc.nome : formAvaliar.nome).trim(),
                    bairro: formAvaliar.bairro.trim(),
                    categoria: formAvaliar.categoria,
                    faixa_preco: formAvaliar.faixa_preco,
                    endereco: (doc && doc.endereco) || '',
                    link_maps: (doc && doc.link_maps) || '',
                    status: 'avaliado',
                    prato_pedido: formAvaliar.prato_pedido.trim(),
                    foto_prato: formAvaliar.foto_prato || '',
                    nota_comida: Number(formAvaliar.nota_comida || 0),
                    nota_atendimento: Number(formAvaliar.nota_atendimento || 0),
                    nota_ambiente: Number(formAvaliar.nota_ambiente || 0),
                    nota_custo: Number(formAvaliar.nota_custo || 0),
                    nota: notaNum,
                    nota_media: notaNum,
                    custo_por_pessoa: custoValor,
                    veredito: formAvaliar.veredito || '',
                    dica_proxima: formAvaliar.comentario.trim(),
                    visitado_em: dataSalva,
                    criado_em: doc ? doc.criado_em : agora,
                    atualizado_em: agora
                };
                const ops = [{ col: 'lazer_restaurantes', id, data: payload }];
                if (formAvaliar.contar_role) {
                    const roleId = `rol_rst_${agora}`;
                    const localRole = payload.bairro
                        ? (cidadeUsuario ? `${payload.bairro}, ${cidadeUsuario}` : payload.bairro)
                        : (cidadeUsuario || 'Local não informado');
                    ops.push({
                        col: 'lazer_roles',
                        id: roleId,
                        data: {
                            id: roleId, titulo: `Restaurante: ${payload.nome}`, categoria: 'bar_restaurante',
                            local: localRole, data: dataSalva, com_quem: '', status: 'feito',
                            link: payload.link_maps || '', criado_em: agora, atualizado_em: agora
                        }
                    });
                }
                await CB.batchOps(ops, escopoPessoal);
            } else if (origemSalvar === 'lazer_midia') {
                const id = doc ? doc.id : `mid_${agora}_${Math.floor(Math.random() * 1000)}`;
                const payload = {
                    ...(doc || {}),
                    id,
                    tipo: tipoAtual,
                    titulo: (doc ? doc.titulo : formAvaliar.nome).trim(),
                    capa_url: (doc && doc.capa_url) || '',
                    pagina_atual: Number((doc && doc.pagina_atual) || 0),
                    paginas_total: Number((doc && doc.paginas_total) || 0),
                    temporada_atual: Number((doc && doc.temporada_atual) || 1),
                    episodio_atual: Number((doc && doc.episodio_atual) || 1),
                    status: 'concluido',
                    nota: notaNum,
                    veredito: formAvaliar.veredito || '',
                    observacao: formAvaliar.comentario.trim(),
                    custo_por_pessoa: custoValor,
                    criterios: criteriosLimpos,
                    concluido_em: dataSalva,
                    autor_diretor: formAvaliar.autor_diretor.trim(),
                    ano: formAvaliar.ano.trim(),
                    genero: formAvaliar.genero.trim(),
                    partidas: Number(formAvaliar.partidas || 0),
                    criado_em: doc ? doc.criado_em : agora,
                    atualizado_em: agora
                };
                await CB.saveDoc('lazer_midia', id, payload, escopoPessoal);
            } else {
                const id = doc ? doc.id : `rol_${agora}_${Math.floor(Math.random() * 1000)}`;
                const payload = {
                    ...(doc || {}),
                    id,
                    titulo: (doc ? doc.titulo : formAvaliar.nome).trim(),
                    status: 'feito',
                    nota: notaNum,
                    veredito: formAvaliar.veredito || '',
                    observacao: formAvaliar.comentario.trim(),
                    custo_por_pessoa: custoValor,
                    criterios: criteriosLimpos,
                    data: dataSalva,
                    local: formAvaliar.local.trim(),
                    com_quem: formAvaliar.com_quem.trim(),
                    categoria: formAvaliar.categoria_role,
                    link: (doc && doc.link) || '',
                    criado_em: doc ? doc.criado_em : agora,
                    atualizado_em: agora
                };
                await CB.saveDoc('lazer_roles', id, payload, escopoPessoal);
            }
            mostrarToast(`${novo ? 'Salvo em Já fiz' : 'Avaliação salva'}: ${formatarNotaBR(notaNum)} ★`);
            setModalAvaliar(null);
        }, 'Erro ao salvar avaliação.');
    };

    const aceitarSorteado = async (it) => {
        if (!it) return;
        if (it.origem === 'lazer_midia') {
            await avancarMidia(it.raw, { status: 'em_andamento' }, `"${it.titulo}" movido para Em andamento!`);
        } else if (it.origem === 'lazer_roles') {
            await executar(async () => {
                await CB.saveDoc('lazer_roles', it.id, { ...it.raw, status: 'agendado', atualizado_em: Date.now() }, escopoPessoal);
                mostrarToast(`"${it.titulo}" agendado em Em andamento!`);
            }, 'Erro ao aceitar rolê.');
        } else {
            abrirAvaliar('lazer_restaurantes', it.raw);
        }
    };

    // ==================== AÇÕES QUERO (ADIÇÃO RÁPIDA SEM API) ====================
    const selecionarFiltroQuero = (catId) => {
        setFiltroQuero(catId);
        if (catId === 'assistir' && rapidoTipo !== 'filme' && rapidoTipo !== 'serie') setRapidoTipo('filme');
        else if (catId === 'ler') setRapidoTipo('livro');
        else if (catId === 'comer') setRapidoTipo('restaurante');
        else if (catId === 'ir') setRapidoTipo('role');
        else if (catId === 'jogar') setRapidoTipo('jogo');
    };

    const adicionarRapido = async (e) => {
        e.preventDefault();
        const nome = rapidoNome.trim();
        if (!nome) return;
        if (duplicadosDetectados.length > 0) {
            const ok = confirm(`Já existe um item parecido:\n• ${duplicadosDetectados.join('\n• ')}\n\nAdicionar mesmo assim?`);
            if (!ok) return;
        }
        const agora = Date.now();
        const extras = {
            indicado_por: rapidoIndicado.trim(),
            prioridade: rapidoPrioridade,
            observacao: rapidoObs.trim()
        };
        await executar(async () => {
            if (rapidoTipo === 'restaurante') {
                const id = `rst_${agora}_${Math.floor(Math.random() * 1000)}`;
                await CB.saveDoc('lazer_restaurantes', id, {
                    id, nome, bairro: rapidoLocal.trim(), categoria: rapidoCatRest || 'Outro',
                    faixa_preco: '$$', endereco: '', link_maps: '', status: 'wishlist',
                    prato_pedido: '', foto_prato: '',
                    nota_comida: 0, nota_atendimento: 0, nota_ambiente: 0, nota_custo: 0, nota_media: 0,
                    veredito: '', dica_proxima: '', visitado_em: '',
                    ...extras, criado_em: agora, atualizado_em: agora
                }, escopoPessoal);
            } else if (rapidoTipo === 'role') {
                const id = `rol_${agora}_${Math.floor(Math.random() * 1000)}`;
                await CB.saveDoc('lazer_roles', id, {
                    id, titulo: nome, categoria: 'outro', local: rapidoLocal.trim() || cidadeUsuario,
                    data: '', com_quem: '', status: 'wishlist', link: '',
                    ...extras, criado_em: agora, atualizado_em: agora
                }, escopoPessoal);
            } else {
                const id = `mid_${agora}_${Math.floor(Math.random() * 1000)}`;
                await CB.saveDoc('lazer_midia', id, {
                    id, tipo: rapidoTipo, titulo: nome, autor_diretor: '', capa_url: '', ano: '', genero: '',
                    status: 'watchlist', pagina_atual: 0, paginas_total: 0,
                    temporada_atual: 1, episodio_atual: 1, partidas: 0,
                    nota: 0, concluido_em: '',
                    ...extras, criado_em: agora, atualizado_em: agora
                }, escopoPessoal);
            }
            setRapidoNome('');
            setRapidoIndicado('');
            setRapidoPrioridade('');
            setRapidoObs('');
            setRapidoLocal('');
            mostrarToast(`"${nome}" guardado na lista Quero!`);
        }, 'Erro ao guardar item.');
    };

    const comecarItemQuero = async (it) => {
        if (it.origem === 'lazer_midia') {
            await avancarMidia(it.raw, { status: 'em_andamento' }, `"${it.titulo}" em andamento!`);
        } else if (it.origem === 'lazer_roles') {
            await executar(async () => {
                await CB.saveDoc('lazer_roles', it.id, { ...it.raw, status: 'agendado', atualizado_em: Date.now() }, escopoPessoal);
                mostrarToast(`"${it.titulo}" agendado!`);
            }, 'Erro ao atualizar rolê.');
        } else {
            abrirReviewRestaurante('avaliar_wishlist', it.raw);
        }
    };

    const editarItem = (it) => {
        if (it.origem === 'lazer_midia') abrirModalMidia('editar', it.raw);
        else if (it.origem === 'lazer_restaurantes') abrirReviewRestaurante('editar', it.raw);
        else {
            const r = it.raw;
            setFormRole({
                titulo: r.titulo || '', categoria: r.categoria || 'bar_restaurante',
                local: r.local || '', data: r.data || '', com_quem: r.com_quem || '',
                status: r.status || 'wishlist', link: r.link || '',
                indicado_por: r.indicado_por || '', prioridade: r.prioridade || '', observacao: r.observacao || ''
            });
            setModalRole({ modo: 'editar', dados: r });
        }
    };

    const removerItem = async (it) => {
        if (!confirm(`Remover "${it.titulo}"?`)) return;
        await executar(async () => {
            await CB.removeDoc(it.origem, it.id, escopoPessoal);
            mostrarToast('Removido.');
        }, 'Erro ao remover.');
    };

    // ==================== AÇÕES MÍDIA ====================
    const abrirModalMidia = (modo, item = null, tipoDefault = 'filme') => {
        setBuscaApiMidia('');
        setResultadosApiMidia([]);
        if (modo === 'editar' && item) {
            setFormMidia({
                tipo: item.tipo || 'filme', titulo: item.titulo || '', autor_diretor: item.autor_diretor || '',
                capa_url: item.capa_url || '', ano: item.ano || '', genero: item.genero || '',
                status: item.status || 'watchlist', pagina_atual: Number(item.pagina_atual || 0),
                paginas_total: Number(item.paginas_total || 0), temporada_atual: Number(item.temporada_atual || 1),
                episodio_atual: Number(item.episodio_atual || 1), partidas: Number(item.partidas || 0),
                nota: Number(item.nota || 0), indicado_por: item.indicado_por || '',
                prioridade: item.prioridade || '', observacao: item.observacao || ''
            });
            setModalMidia({ modo: 'editar', dados: item });
        } else {
            setFormMidia({
                tipo: tipoDefault, titulo: '', autor_diretor: '', capa_url: '', ano: '', genero: '',
                status: 'watchlist', pagina_atual: 0, paginas_total: 0, temporada_atual: 1, episodio_atual: 1,
                partidas: 0, nota: 0, indicado_por: '', prioridade: '', observacao: ''
            });
            setModalMidia({ modo: 'criar', dados: null });
        }
    };

    const buscarGoogleBooks = async () => {
        const q = buscaApiMidia.trim();
        if (!q) return;
        setBuscandoApiMidia(true);
        try {
            const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=6&langRestrict=pt`);
            const data = await res.json();
            const lista = (data.items || []).map((it) => {
                const v = it.volumeInfo || {};
                return {
                    titulo: v.title || '',
                    autor_diretor: (v.authors || []).join(', '),
                    capa_url: (v.imageLinks && (v.imageLinks.thumbnail || v.imageLinks.smallThumbnail) || '').replace('http://', 'https://'),
                    ano: (v.publishedDate || '').slice(0, 4),
                    genero: (v.categories || [])[0] || '',
                    paginas_total: Number(v.pageCount || 0)
                };
            });
            setResultadosApiMidia(lista);
            if (!lista.length) mostrarToast('Nenhum livro encontrado.', 'erro');
        } catch (err) {
            mostrarToast('Erro ao consultar Google Books.', 'erro');
        } finally {
            setBuscandoApiMidia(false);
        }
    };

    const buscarTMDB = async (emAlta = false) => {
        let key = '';
        try { key = (localStorage.getItem(TMDB_STORAGE_KEY) || '').trim(); } catch (e) {}
        if (!key) {
            setModalApisAberto(true);
            mostrarToast('Configure sua TMDB API Key (grátis) ou cadastre manualmente.', 'erro');
            return;
        }
        const isSerie = formMidia.tipo === 'serie';
        const mediaPath = isSerie ? 'tv' : 'movie';
        const url = emAlta
            ? `https://api.themoviedb.org/3/trending/${mediaPath}/week?api_key=${encodeURIComponent(key)}&language=pt-BR`
            : `https://api.themoviedb.org/3/search/${mediaPath}?api_key=${encodeURIComponent(key)}&language=pt-BR&query=${encodeURIComponent(buscaApiMidia.trim())}`;
        if (!emAlta && !buscaApiMidia.trim()) return;
        setBuscandoApiMidia(true);
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
            const data = await res.json();
            const lista = (data.results || []).slice(0, 6).map((r) => ({
                titulo: r.title || r.name || '',
                autor_diretor: r.vote_average ? `TMDB ★ ${Number(r.vote_average).toFixed(1)}` : '',
                capa_url: r.poster_path ? `https://image.tmdb.org/t/p/w200${r.poster_path}` : '',
                ano: (r.release_date || r.first_air_date || '').slice(0, 4),
                genero: isSerie ? 'Série' : 'Filme',
                paginas_total: 0
            }));
            setResultadosApiMidia(lista);
        } catch (err) {
            mostrarToast('Erro ao consultar TMDB: ' + err.message, 'erro');
        } finally {
            setBuscandoApiMidia(false);
        }
    };

    const salvarModalMidia = async (e) => {
        e.preventDefault();
        if (!formMidia.titulo.trim()) return;
        const agora = Date.now();
        const concluidoEm = formMidia.status === 'concluido'
            ? (modalMidia.dados && modalMidia.dados.concluido_em ? modalMidia.dados.concluido_em : hojeISO())
            : '';
        await executar(async () => {
            if (modalMidia.modo === 'criar') {
                const id = `mid_${agora}_${Math.floor(Math.random() * 1000)}`;
                await CB.saveDoc('lazer_midia', id, {
                    ...formMidia, id, titulo: formMidia.titulo.trim(),
                    partidas: Number(formMidia.partidas || 0),
                    concluido_em: concluidoEm, criado_em: agora, atualizado_em: agora
                }, escopoPessoal);
                mostrarToast(`"${formMidia.titulo}" adicionado!`);
            } else {
                const orig = modalMidia.dados;
                await CB.saveDoc('lazer_midia', orig.id, {
                    ...orig, ...formMidia, titulo: formMidia.titulo.trim(),
                    partidas: Number(formMidia.partidas || 0),
                    concluido_em: concluidoEm, atualizado_em: agora
                }, escopoPessoal);
                mostrarToast('Item atualizado!');
            }
            setModalMidia(null);
        }, 'Erro ao salvar item.');
    };

    const avancarMidia = async (m, patch, msg) => {
        await executar(async () => {
            await CB.saveDoc('lazer_midia', m.id, { ...m, ...patch, atualizado_em: Date.now() }, escopoPessoal);
            if (msg) mostrarToast(msg);
        }, 'Erro ao atualizar item.');
    };

    // ==================== AÇÕES SOCIAL ====================
    const registrarMensagem = async (c) => {
        const hoje = hojeISO();
        const agora = Date.now();
        const logId = `msg_${agora}_${Math.floor(Math.random() * 1000)}`;
        await executar(async () => {
            await CB.batchOps([
                { col: 'lazer_contatos', id: c.id, data: { ...c, ultimo_contato: hoje, atualizado_em: agora } },
                { col: 'lazer_mensagens_log', id: logId, data: { id: logId, contato_id: c.id, contato_nome: c.nome, data: hoje, criado_em: agora } }
            ], escopoPessoal);
            mostrarToast(`Mensagem registrada para ${c.nome}! (+1 na meta semanal)`);
        }, 'Erro ao registrar mensagem.');
    };

    const registrarMensagemAvulsa = async (e) => {
        e.preventDefault();
        const nome = msgAvulsaNome.trim() || 'Contato';
        const hoje = hojeISO();
        const agora = Date.now();
        const logId = `msg_${agora}_${Math.floor(Math.random() * 1000)}`;
        await executar(async () => {
            await CB.saveDoc('lazer_mensagens_log', logId, { id: logId, contato_id: '', contato_nome: nome, data: hoje, criado_em: agora }, escopoPessoal);
            setMsgAvulsaNome('');
            setModalRegistrarMsg(false);
            mostrarToast(`Mensagem registrada (${nome})! (+1 na meta semanal)`);
        }, 'Erro ao registrar mensagem.');
    };

    const salvarContato = async (e) => {
        e.preventDefault();
        if (!formContato.nome.trim()) return;
        const agora = Date.now();
        await executar(async () => {
            if (modalContato.modo === 'criar') {
                const id = `ctt_${agora}_${Math.floor(Math.random() * 1000)}`;
                await CB.saveDoc('lazer_contatos', id, {
                    ...formContato, id, nome: formContato.nome.trim(),
                    ultimo_contato: formContato.ultimo_contato || hojeISO(), criado_em: agora, atualizado_em: agora
                }, escopoPessoal);
                mostrarToast('Contato adicionado ao radar!');
            } else {
                const orig = modalContato.dados;
                await CB.saveDoc('lazer_contatos', orig.id, { ...orig, ...formContato, nome: formContato.nome.trim(), atualizado_em: agora }, escopoPessoal);
                mostrarToast('Contato atualizado!');
            }
            setModalContato(null);
        }, 'Erro ao salvar contato.');
    };

    const salvarRole = async (e) => {
        e.preventDefault();
        if (!formRole.titulo.trim()) return;
        const agora = Date.now();
        await executar(async () => {
            if (modalRole.modo === 'criar') {
                const id = `rol_${agora}_${Math.floor(Math.random() * 1000)}`;
                await CB.saveDoc('lazer_roles', id, {
                    ...formRole, id, titulo: formRole.titulo.trim(),
                    data: formRole.status === 'feito' && !formRole.data ? hojeISO() : formRole.data,
                    criado_em: agora, atualizado_em: agora
                }, escopoPessoal);
                mostrarToast('Rolê salvo!');
            } else {
                const orig = modalRole.dados;
                await CB.saveDoc('lazer_roles', orig.id, {
                    ...orig, ...formRole, titulo: formRole.titulo.trim(), atualizado_em: agora
                }, escopoPessoal);
                mostrarToast('Rolê atualizado!');
            }
            setModalRole(null);
        }, 'Erro ao salvar rolê.');
    };

    // ==================== AÇÕES RESTAURANTES ====================
    const abrirReviewRestaurante = (modo, item = null) => {
        if (modo === 'avaliar_wishlist' && item) {
            setFormRest({
                nome: item.nome || '', bairro: item.bairro || '', categoria: item.categoria || 'Outro',
                faixa_preco: item.faixa_preco || '$$', endereco: item.endereco || '', link_maps: item.link_maps || '',
                status: 'avaliado', prato_pedido: '', foto_prato: '',
                nota_comida: 5, nota_atendimento: 5, nota_ambiente: 4, nota_custo: 4,
                veredito: 'voltaria', dica_proxima: '', visitado_em: hojeISO(), contar_role: true,
                custo_por_pessoa: formatarInputCusto(item.custo_por_pessoa),
                indicado_por: item.indicado_por || '', prioridade: item.prioridade || '', observacao: item.observacao || ''
            });
            setModalRest({ modo: 'editar', dados: item });
        } else if (modo === 'editar' && item) {
            setFormRest({
                nome: item.nome || '', bairro: item.bairro || '', categoria: item.categoria || 'Outro',
                faixa_preco: item.faixa_preco || '$$', endereco: item.endereco || '', link_maps: item.link_maps || '',
                status: item.status || 'avaliado', prato_pedido: item.prato_pedido || '', foto_prato: item.foto_prato || '',
                nota_comida: Number(item.nota_comida || 5), nota_atendimento: Number(item.nota_atendimento || 5),
                nota_ambiente: Number(item.nota_ambiente || 4), nota_custo: Number(item.nota_custo || 4),
                veredito: item.veredito || 'voltaria', dica_proxima: item.dica_proxima || '',
                visitado_em: item.visitado_em || hojeISO(), contar_role: false,
                custo_por_pessoa: formatarInputCusto(item.custo_por_pessoa),
                indicado_por: item.indicado_por || '', prioridade: item.prioridade || '', observacao: item.observacao || ''
            });
            setModalRest({ modo: 'editar', dados: item });
        } else {
            setFormRest({
                nome: '', bairro: '', categoria: 'Hambúrguer', faixa_preco: '$$', endereco: '', link_maps: '',
                status: modo === 'wishlist' ? 'wishlist' : 'avaliado', prato_pedido: '', foto_prato: '',
                nota_comida: 5, nota_atendimento: 5, nota_ambiente: 4, nota_custo: 4,
                veredito: 'voltaria', dica_proxima: '', visitado_em: hojeISO(), contar_role: modo !== 'wishlist',
                custo_por_pessoa: '',
                indicado_por: '', prioridade: '', observacao: ''
            });
            setModalRest({ modo: 'criar', dados: null });
        }
    };

    const handleUploadFotoPrato = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            const b64 = await comprimirImagem(file, 720, 0.72);
            setFormRest((prev) => ({ ...prev, foto_prato: b64 }));
        } catch (err) {
            mostrarToast('Erro ao processar imagem do prato.', 'erro');
        }
    };

    const salvarModalRest = async (e) => {
        e.preventDefault();
        if (!formRest.nome.trim()) return;
        const custoParsed = parseCustoPorPessoa(formRest.custo_por_pessoa);
        if (!custoParsed.ok) {
            mostrarToast('Custo por pessoa inválido. Use números (ex.: 45,50) ou deixe em branco.', 'erro');
            return;
        }
        const agora = Date.now();
        const media = formRest.status === 'avaliado'
            ? Number(((Number(formRest.nota_comida) + Number(formRest.nota_atendimento) + Number(formRest.nota_ambiente) + Number(formRest.nota_custo)) / 4).toFixed(1))
            : 0;

        await executar(async () => {
            const id = modalRest.modo === 'criar' ? `rst_${agora}_${Math.floor(Math.random() * 1000)}` : modalRest.dados.id;
            const payload = {
                ...(modalRest.dados || {}),
                id,
                nome: formRest.nome.trim(),
                bairro: formRest.bairro.trim(),
                categoria: formRest.categoria,
                faixa_preco: formRest.faixa_preco,
                endereco: formRest.endereco.trim(),
                link_maps: formRest.link_maps.trim(),
                status: formRest.status,
                prato_pedido: formRest.prato_pedido.trim(),
                foto_prato: formRest.foto_prato || '',
                nota_comida: Number(formRest.nota_comida || 0),
                nota_atendimento: Number(formRest.nota_atendimento || 0),
                nota_ambiente: Number(formRest.nota_ambiente || 0),
                nota_custo: Number(formRest.nota_custo || 0),
                nota_media: media,
                custo_por_pessoa: custoParsed.valor,
                veredito: formRest.veredito,
                dica_proxima: formRest.dica_proxima.trim(),
                visitado_em: formRest.visitado_em || hojeISO(),
                indicado_por: formRest.indicado_por || '',
                prioridade: formRest.prioridade || '',
                observacao: formRest.observacao || '',
                criado_em: modalRest.dados ? modalRest.dados.criado_em : agora,
                atualizado_em: agora
            };
            const ops = [{ col: 'lazer_restaurantes', id, data: payload }];
            if (formRest.status === 'avaliado' && formRest.contar_role) {
                const roleId = `rol_rst_${agora}`;
                const localRole = payload.bairro
                    ? (cidadeUsuario ? `${payload.bairro}, ${cidadeUsuario}` : payload.bairro)
                    : (cidadeUsuario || 'Local não informado');
                ops.push({
                    col: 'lazer_roles',
                    id: roleId,
                    data: {
                        id: roleId, titulo: `Restaurante: ${payload.nome}`, categoria: 'bar_restaurante',
                        local: localRole, data: payload.visitado_em, com_quem: '', status: 'feito', link: payload.link_maps || '',
                        criado_em: agora, atualizado_em: agora
                    }
                });
            }
            await CB.batchOps(ops, escopoPessoal);
            mostrarToast(formRest.status === 'avaliado' ? `Avaliação de "${payload.nome}" salva!` : `"${payload.nome}" salvo na lista Quero!`);
            setModalRest(null);
        }, 'Erro ao salvar restaurante.');
    };

    const buscarRestaurantesLocal = async (e) => {
        e.preventDefault();
        const q = buscaLugarRest.trim();
        if (!q) return;
        let key = '';
        try { key = (localStorage.getItem(SERPER_STORAGE_KEY) || '').trim(); } catch (err) {}
        if (!key) {
            setModalApisAberto(true);
            mostrarToast('Configure sua chave Serper.dev em Configurações & APIs para buscar lugares.', 'erro');
            return;
        }
        setBuscandoLugarRest(true);
        try {
            const termoBusca = cidadeUsuario ? `${q} ${cidadeUsuario}` : q;
            const res = await fetch('https://google.serper.dev/places', {
                method: 'POST',
                headers: { 'X-API-KEY': key, 'Content-Type': 'application/json' },
                body: JSON.stringify({ q: termoBusca, gl: 'br', hl: 'pt-br' })
            });
            if (!res.ok) throw new Error(`Serper HTTP ${res.status}`);
            const data = await res.json();
            setResultadosLugarRest((data.places || []).slice(0, 8));
        } catch (err) {
            mostrarToast('Erro ao buscar lugares: ' + err.message, 'erro');
        } finally {
            setBuscandoLugarRest(false);
        }
    };

    const salvarLugarNaWishlist = async (place) => {
        const agora = Date.now();
        const id = `rst_${agora}_${Math.floor(Math.random() * 1000)}`;
        await executar(async () => {
            await CB.saveDoc('lazer_restaurantes', id, {
                id, nome: place.title || 'Restaurante', bairro: '', categoria: place.category || 'Outro',
                faixa_preco: '$$', endereco: place.address || cidadeUsuario || '',
                link_maps: place.website || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((place.title || '') + (cidadeUsuario ? ' ' + cidadeUsuario : ''))}`,
                nota_google: place.rating || null, status: 'wishlist',
                prato_pedido: '', foto_prato: '', nota_comida: 0, nota_atendimento: 0, nota_ambiente: 0, nota_custo: 0, nota_media: 0,
                veredito: 'voltaria', dica_proxima: '', visitado_em: '', criado_em: agora, atualizado_em: agora
            }, escopoPessoal);
            mostrarToast(`"${place.title}" guardado em Quero!`);
        }, 'Erro ao salvar restaurante.');
    };

    // ==================== AÇÕES GAMEPLAY ====================
    const toggleDiaGameplay = async (iso) => {
        const existe = gameplayDias.find((g) => g.id === iso || g.data === iso);
        await executar(async () => {
            if (existe) {
                await CB.removeDoc('lazer_gameplay', existe.id, escopoPessoal);
                mostrarToast(`Sessão de ${formatarDataCurtaBR(iso)} removida.`);
            } else {
                await CB.saveDoc('lazer_gameplay', iso, {
                    id: iso, data: iso, jogo: configDoc.jogo_atual || 'Sessão livre', criado_em: Date.now()
                }, escopoPessoal);
                mostrarToast(`+1 sessão de gameplay marcada em ${formatarDataCurtaBR(iso)}!`);
            }
        }, 'Erro ao marcar dia de gameplay.');
    };

    // ==================== CALENDÁRIO GAMEPLAY ====================
    const calendarioGameplay = useMemo(() => {
        const { ano, mes } = mesGameplay;
        const primeiroDia = new Date(ano, mes, 1).getDay();
        const totalDias = new Date(ano, mes + 1, 0).getDate();
        const celulas = [];
        for (let i = 0; i < primeiroDia; i++) celulas.push(null);
        for (let d = 1; d <= totalDias; d++) {
            const iso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const jogado = gameplayDias.find((g) => g.id === iso || g.data === iso);
            celulas.push({ dia: d, iso, jogado });
        }
        return celulas;
    }, [mesGameplay, gameplayDias]);

    // ==================== RENDER ====================
    const metas = configDoc.metas || METAS_PADRAO;

    const abasNav = [
        { id: 'agora', label: 'Agora', icon: 'compass' },
        { id: 'quero', label: 'Quero', icon: 'star', badge: itensQuero.length > 0 ? itensQuero.length : 0 },
        { id: 'ja_fiz', label: 'Já fiz', icon: 'check-circle' },
        { id: 'galera', label: 'Galera', icon: 'users' }
    ];

    return (
        <div className="lazer-scope min-h-screen md:pl-[264px]">
            {/* Sidebar Desktop */}
            <aside className="hidden md:flex fixed left-3 top-3 bottom-3 w-[240px] neu-sidebar rounded-[28px] p-4 flex-col justify-between z-30">
                <div className="space-y-5">
                    <div className="px-2 pt-1 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl neu-pill-lime flex items-center justify-center">
                            <Icon name="compass" className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-base font-bold leading-tight truncate">Lazer & Social</h2>
                            <p className="text-[11px] opacity-70 truncate">Coleção pessoal</p>
                        </div>
                    </div>

                    <div className="space-y-1">
                        {abasNav.map((a) => (
                            <DesktopNavBtn
                                key={a.id}
                                ativo={abaAtiva === a.id}
                                onClick={() => setAbaAtiva(a.id)}
                                icon={a.icon}
                                label={a.label}
                                badge={a.badge}
                            />
                        ))}
                    </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-black/10">
                    <button
                        type="button"
                        onClick={() => { setCidadeInput(configDoc.cidade || ''); setModalApisAberto(true); }}
                        className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2 rounded-xl neu-icon-btn text-xs font-bold"
                    >
                        <Icon name="key" className="w-3.5 h-3.5" />
                        <span>Configurações & APIs</span>
                    </button>
                    {!modoLocal && sair && (
                        <button onClick={sair} className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2 rounded-xl neu-icon-btn text-xs font-bold">
                            <Icon name="log-out" className="w-3.5 h-3.5" />
                            <span>Sair</span>
                        </button>
                    )}
                </div>
            </aside>

            {/* Conteúdo Principal */}
            <main className="max-w-5xl mx-auto px-4 md:px-7 pt-3 pb-28 md:pb-10 space-y-5">
                {erroNuvem && (
                    <div className="lazer-card p-4 text-xs font-bold" style={{ color: palette.danger }}>
                        {erroNuvem}
                    </div>
                )}

                {loading ? (
                    <div className="lazer-card p-10 text-center text-sm font-bold opacity-75">
                        Carregando sua coleção de Lazer & Social…
                    </div>
                ) : (
                    <>
                        {itensSeedIntocados.length > 0 && (
                            <div className="lazer-card-alt p-3.5 flex flex-wrap items-center justify-between gap-3">
                                <p className="text-xs font-semibold">
                                    Encontramos <strong>{itensSeedIntocados.length}</strong> item(ns) de exemplo ainda não editados.
                                </p>
                                <button
                                    type="button"
                                    onClick={apagarExemplos}
                                    className="lazer-btn min-h-[44px] px-4 py-2 text-xs font-bold shrink-0"
                                    style={{ background: palette.danger, color: palette.dangerInk }}
                                >
                                    Apagar exemplos
                                </button>
                            </div>
                        )}

                        {/* ==================== ABA 1: AGORA ==================== */}
                        {abaAtiva === 'agora' && (
                            <div className="space-y-5">
                                {arteTema && arteTema.lazer ? (
                                    <header className="lazer-banner p-4 sm:p-5 flex items-center justify-between gap-3">
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div>
                                                <span className="lazer-kicker">
                                                    Lazer & Social{cidadeUsuario ? ` · ${cidadeUsuario}` : ''}
                                                    {configDoc.modo_pausa_ativo ? ' · Pausado' : ''}
                                                </span>
                                                <h1 className="lazer-title text-2xl sm:text-3xl mt-1.5">O que fazer agora?</h1>
                                            </div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <button
                                                    type="button"
                                                    onClick={() => { setCidadeInput(configDoc.cidade || ''); setModalApisAberto(true); }}
                                                    className="lazer-btn min-h-[44px] px-3 text-xs flex items-center gap-1.5 md:hidden"
                                                    style={{ background: palette.chipBg, color: palette.chipInk }}
                                                    aria-label="Configurações e APIs"
                                                >
                                                    <Icon name="key" className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => salvarConfigParcial({ modo_pausa_ativo: !configDoc.modo_pausa_ativo, modo_pausa_desde: !configDoc.modo_pausa_ativo ? hojeISO() : '' }, configDoc.modo_pausa_ativo ? 'Modo Semana Corrida desativado.' : 'Modo Semana Corrida ativado.')}
                                                    className="lazer-btn min-h-[44px] px-3.5 text-xs flex items-center gap-1.5"
                                                    style={{ background: configDoc.modo_pausa_ativo ? palette.secondary : palette.chipBg, color: configDoc.modo_pausa_ativo ? palette.secondaryInk : palette.chipInk }}
                                                >
                                                    <Icon name="plane" className="w-3.5 h-3.5" />
                                                    <span>{configDoc.modo_pausa_ativo ? 'Pausado' : 'Semana corrida'}</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => { setFormMetas({ ...metas }); setModalMetasAberto(true); }}
                                                    className="lazer-btn min-h-[44px] px-3.5 text-xs flex items-center gap-1.5"
                                                    style={{ background: palette.accent, color: palette.accentInk }}
                                                >
                                                    <Icon name="target" className="w-3.5 h-3.5" />
                                                    <span>Metas</span>
                                                </button>
                                            </div>
                                        </div>
                                        <div className="lazer-art-card w-20 h-20 sm:w-28 sm:h-28">
                                            <img src={arteTema.lazer} alt="" width="112" height="112" className="w-full h-full object-cover" />
                                        </div>
                                    </header>
                                ) : (
                                    <header className="flex flex-wrap items-end justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-medium" style={{ color: palette.muted }}>
                                                Lazer & Social{cidadeUsuario ? ` · ${cidadeUsuario}` : ''}
                                                {configDoc.modo_pausa_ativo ? ' · Semana corrida ativa' : ''}
                                            </p>
                                            <h1 className="lazer-title text-2xl sm:text-3xl mt-0.5">O que fazer agora?</h1>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => { setCidadeInput(configDoc.cidade || ''); setModalApisAberto(true); }}
                                                className="lazer-btn min-h-[44px] px-3 text-xs flex items-center gap-1.5 md:hidden"
                                                style={{ background: palette.chipBg, color: palette.chipInk }}
                                                aria-label="Configurações e APIs"
                                            >
                                                <Icon name="key" className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => salvarConfigParcial({ modo_pausa_ativo: !configDoc.modo_pausa_ativo, modo_pausa_desde: !configDoc.modo_pausa_ativo ? hojeISO() : '' }, configDoc.modo_pausa_ativo ? 'Modo Semana Corrida desativado.' : 'Modo Semana Corrida ativado.')}
                                                className="lazer-btn min-h-[44px] px-3.5 text-xs flex items-center gap-1.5"
                                                style={{ background: configDoc.modo_pausa_ativo ? palette.secondary : palette.chipBg, color: configDoc.modo_pausa_ativo ? palette.secondaryInk : palette.chipInk }}
                                            >
                                                <Icon name="plane" className="w-3.5 h-3.5" />
                                                <span>{configDoc.modo_pausa_ativo ? 'Pausado' : 'Semana corrida'}</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => { setFormMetas({ ...metas }); setModalMetasAberto(true); }}
                                                className="lazer-btn min-h-[44px] px-3.5 text-xs flex items-center gap-1.5"
                                                style={{ background: palette.accent, color: palette.accentInk }}
                                            >
                                                <Icon name="target" className="w-3.5 h-3.5" />
                                                <span>Metas</span>
                                            </button>
                                        </div>
                                    </header>
                                )}

                                {/* Resumo compacto de metas (sempre visível) */}
                                <section className="lazer-card p-3.5 space-y-3" aria-label="Metas da semana e do mês">
                                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <div className="flex items-baseline gap-2 flex-wrap">
                                                <span className="text-xs font-bold">Mensagens da semana</span>
                                                <span className="text-sm font-extrabold tabular-nums" style={{ color: metricas.msgsSemana >= metas.mensagens_semana ? palette.ok : 'inherit' }}>
                                                    {metricas.msgsSemana}/{metas.mensagens_semana}
                                                </span>
                                            </div>
                                            <div className="lazer-bar-track max-w-sm">
                                                <div
                                                    className="lazer-bar-fill"
                                                    style={{
                                                        width: `${Math.min(100, Math.round((metricas.msgsSemana / Math.max(1, Number(metas.mensagens_semana || 1))) * 100))}%`,
                                                        background: metricas.msgsSemana >= metas.mensagens_semana ? palette.ok : palette.accent
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => { setMsgAvulsaNome(''); setModalRegistrarMsg(true); }}
                                            className="lazer-btn min-h-[44px] px-3.5 text-xs font-bold shrink-0 flex items-center gap-1.5"
                                            style={{ background: palette.ok, color: palette.okInk }}
                                        >
                                            <Icon name="message-circle" className="w-4 h-4" />
                                            <span>Registrar mensagem</span>
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-black/10">
                                        <BarraMeta label="Filmes (mês)" atual={metricas.filmesMes} meta={metas.filmes_mes} cor={palette.accent} palette={palette} />
                                        <BarraMeta label="Séries (mês)" atual={metricas.seriesMes} meta={metas.series_mes} cor={palette.secondary} palette={palette} />
                                        <BarraMeta label="Livros (mês)" atual={metricas.livrosMes} meta={metas.livros_mes} cor={palette.warn} palette={palette} />
                                        <BarraMeta label="Rolês (mês)" atual={metricas.rolesMes} meta={metas.roles_mes} cor={palette.secondary} palette={palette} />
                                        <BarraMeta label="Games (mês)" atual={metricas.gameplayMes} meta={metas.gameplay_mes} cor={palette.accent} palette={palette} />
                                    </div>
                                </section>

                                {/* Filtro Em casa / Sair */}
                                <div className="lazer-segment grid grid-cols-2 gap-1.5 max-w-md" role="tablist" aria-label="Onde você quer aproveitar">
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={humorLivre === 'casa'}
                                        onClick={() => setHumorLivre('casa')}
                                        className="lazer-btn min-h-[44px] px-4 text-sm"
                                        style={{
                                            background: humorLivre === 'casa' ? palette.accent : 'transparent',
                                            color: humorLivre === 'casa' ? palette.accentInk : palette.muted
                                        }}
                                    >
                                        Em casa
                                    </button>
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={humorLivre === 'sair'}
                                        onClick={() => setHumorLivre('sair')}
                                        className="lazer-btn min-h-[44px] px-4 text-sm"
                                        style={{
                                            background: humorLivre === 'sair' ? palette.accent : 'transparent',
                                            color: humorLivre === 'sair' ? palette.accentInk : palette.muted
                                        }}
                                    >
                                        Sair
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                                    {/* Cartão sorteado */}
                                    <div className="lg:col-span-6">
                                        {itemSorteado ? (
                                            <article className="lazer-ticket p-5 space-y-4">
                                                <div className="lazer-ticket-notch-l" aria-hidden="true" />
                                                <div className="lazer-ticket-notch-r" aria-hidden="true" />
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="min-w-0 flex-1 space-y-1.5">
                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: 'rgba(255,255,255,0.14)', color: palette.ticketInk }}>
                                                            Sorteado da sua lista
                                                        </span>
                                                        <p className="text-xs font-medium pt-1" style={{ color: palette.ticketMuted }}>
                                                            {CAT_LABEL[itemSorteado.cat]} · {itemSorteado.sub}
                                                        </p>
                                                        <h2 className="lazer-item-title text-2xl sm:text-3xl leading-tight break-words" style={{ color: palette.ticketInk }}>
                                                            {itemSorteado.titulo}
                                                        </h2>
                                                    </div>
                                                    {itemSorteado.capa_url ? (
                                                        <img src={itemSorteado.capa_url} alt={itemSorteado.titulo} width="64" height="80" className="w-16 h-20 object-cover rounded-xl shrink-0 border border-white/20" />
                                                    ) : (
                                                        <MiniArte cat={itemSorteado.cat} escuro={true} tamanho="w-16 h-20" />
                                                    )}
                                                </div>

                                                <div className="space-y-1 text-xs" style={{ color: palette.ticketMuted }}>
                                                    <p>
                                                        {itemSorteado.indicado_por
                                                            ? `Indicado por ${itemSorteado.indicado_por}${itemSorteado.criado_em ? ` ${formatarTempoRelativo(itemSorteado.criado_em)}` : ''}`
                                                            : (itemSorteado.criado_em ? `Guardado ${formatarTempoRelativo(itemSorteado.criado_em)}` : 'Na sua lista Quero')}
                                                        {itemSorteado.prioridade ? ` · ${PRIORIDADE_LABEL[itemSorteado.prioridade]}` : ''}
                                                    </p>
                                                    {itemSorteado.observacao && (
                                                        <p className="italic opacity-90">{itemSorteado.observacao}</p>
                                                    )}
                                                </div>

                                                <div className="lazer-ticket-perf pt-3.5 grid grid-cols-2 gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => aceitarSorteado(itemSorteado)}
                                                        className="lazer-btn min-h-[46px] px-4 text-sm font-bold flex items-center justify-center gap-1.5"
                                                        style={{ background: palette.ticketBtnBg, color: palette.ticketBtnInk }}
                                                    >
                                                        <Icon name="check" className="w-4 h-4" />
                                                        <span>Aceitar</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={sortearOutro}
                                                        className="lazer-btn min-h-[46px] px-4 text-sm font-semibold flex items-center justify-center gap-1.5 border border-white/35"
                                                        style={{ background: 'transparent', color: palette.ticketInk }}
                                                    >
                                                        <Icon name="shuffle" className="w-4 h-4" />
                                                        <span>Sortear outro</span>
                                                    </button>
                                                </div>
                                            </article>
                                        ) : (
                                            <div className="lazer-card p-6 text-center space-y-3">
                                                <h2 className="text-base font-bold">
                                                    {humorLivre === 'casa' ? 'Nada em casa na sua lista Quero' : 'Nenhum lugar para sair na sua lista Quero'}
                                                </h2>
                                                <p className="text-xs" style={{ color: palette.muted }}>
                                                    {humorLivre === 'casa'
                                                        ? 'Adicione filmes, séries, livros ou jogos na aba Quero para sortear aqui.'
                                                        : 'Adicione restaurantes ou passeios na aba Quero para sortear aqui.'}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => { selecionarFiltroQuero(humorLivre === 'casa' ? 'assistir' : 'comer'); setAbaAtiva('quero'); }}
                                                    className="lazer-btn min-h-[44px] px-4 text-xs font-bold"
                                                    style={{ background: palette.accent, color: palette.accentInk }}
                                                >
                                                    Ir para Quero
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Em andamento */}
                                    <div className="lg:col-span-6 space-y-3">
                                        <div className="flex items-baseline justify-between px-0.5">
                                            <h2 className="lazer-title text-lg">Em andamento</h2>
                                            <span className="text-xs font-semibold tabular-nums" style={{ color: palette.muted }}>
                                                {emAndamentoMidia.length + rolesAgendados.length} ativo(s)
                                            </span>
                                        </div>

                                        {emAndamentoMidia.length === 0 && rolesAgendados.length === 0 ? (
                                            <div className="lazer-card p-6 text-center space-y-2.5">
                                                <p className="text-sm font-bold">Nada em andamento agora</p>
                                                <p className="text-xs" style={{ color: palette.muted }}>
                                                    Aceite um item sorteado ou clique em “Começar” na aba Quero.
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => setAbaAtiva('quero')}
                                                    className="lazer-btn min-h-[44px] px-4 text-xs"
                                                    style={{ background: palette.chipBg, color: palette.chipInk }}
                                                >
                                                    Abrir Quero
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="space-y-2.5">
                                                {emAndamentoMidia.map((m) => {
                                                    const cat = categoriaDeMidia(m.tipo);
                                                    const pctLivro = m.tipo === 'livro' && Number(m.paginas_total) > 0
                                                        ? Math.min(100, Math.round((Number(m.pagina_atual || 0) / Number(m.paginas_total)) * 100))
                                                        : 0;
                                                    return (
                                                        <div key={m.id} className="lazer-card p-3.5 space-y-2.5">
                                                            <div className="flex items-center gap-3">
                                                                {m.capa_url ? (
                                                                    <img src={m.capa_url} alt={m.titulo} className="w-12 h-14 object-cover rounded-xl shrink-0 border" style={{ borderColor: palette.stroke }} />
                                                                ) : (
                                                                    <MiniArte cat={cat} />
                                                                )}
                                                                <div className="min-w-0 flex-1 space-y-1">
                                                                    <div className="flex items-start justify-between gap-2">
                                                                        <h3 className="lazer-item-title text-base leading-snug truncate">{m.titulo}</h3>
                                                                        <span className="text-xs font-medium shrink-0" style={{ color: palette.muted }}>{rotuloTipoMidia(m.tipo)}</span>
                                                                    </div>
                                                                    {m.tipo === 'livro' && (
                                                                        <>
                                                                            <p className="text-xs font-medium tabular-nums" style={{ color: palette.muted }}>
                                                                                Pág. {m.pagina_atual || 0} de {m.paginas_total || '?'}
                                                                            </p>
                                                                            {Number(m.paginas_total) > 0 && (
                                                                                <div className="lazer-bar-track"><div className="lazer-bar-fill" style={{ width: `${pctLivro}%`, background: palette.accent }} /></div>
                                                                            )}
                                                                        </>
                                                                    )}
                                                                    {m.tipo === 'serie' && (
                                                                        <p className="text-xs font-medium tabular-nums" style={{ color: palette.muted }}>
                                                                            T{m.temporada_atual || 1} ep. {m.episodio_atual || 1}
                                                                        </p>
                                                                    )}
                                                                    {m.tipo === 'jogo' && (
                                                                        <p className="text-xs font-medium tabular-nums" style={{ color: palette.muted }}>
                                                                            {Number(m.partidas || 0)} {Number(m.partidas || 0) === 1 ? 'partida' : 'partidas'}
                                                                        </p>
                                                                    )}
                                                                    {m.tipo === 'filme' && (
                                                                        <p className="text-xs font-medium" style={{ color: palette.muted }}>
                                                                            {[m.genero, m.ano].filter(Boolean).join(' · ') || 'Assistindo'}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                {m.tipo === 'livro' && (
                                                                    <button type="button" onClick={() => avancarMidia(m, { pagina_atual: Number(m.pagina_atual || 0) + 15 }, '+15 páginas!')} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                                        +15 pág
                                                                    </button>
                                                                )}
                                                                {m.tipo === 'serie' && (
                                                                    <button type="button" onClick={() => avancarMidia(m, { episodio_atual: Number(m.episodio_atual || 1) + 1 }, '+1 episódio!')} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                                        +1 ep
                                                                    </button>
                                                                )}
                                                                {m.tipo === 'jogo' && (
                                                                    <button type="button" onClick={() => avancarMidia(m, { partidas: Number(m.partidas || 0) + 1 }, '+1 partida!')} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                                        +1 partida
                                                                    </button>
                                                                )}
                                                                <button type="button" onClick={() => abrirModalMidia('editar', m)} className="lazer-btn min-h-[44px] px-3 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }} aria-label={`Editar ${m.titulo}`}>
                                                                    <Icon name="edit" className="w-4 h-4" />
                                                                </button>
                                                                <button type="button" onClick={() => abrirAvaliar('lazer_midia', m)} className="lazer-btn min-h-[44px] flex-1 px-3.5 text-xs" style={{ background: palette.ok, color: palette.okInk }}>
                                                                    Concluir
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}

                                                {rolesAgendados.map((r) => (
                                                    <div key={r.id} className="lazer-card p-3.5 flex items-center justify-between gap-3">
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <MiniArte cat="ir" />
                                                            <div className="min-w-0">
                                                                <h3 className="lazer-item-title text-base leading-snug truncate">{r.titulo}</h3>
                                                                <p className="text-xs font-medium truncate" style={{ color: palette.muted }}>
                                                                    Agendado {r.data ? `· ${formatarDataCurtaBR(r.data)}` : ''} {r.local ? `· ${r.local}` : ''}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => abrirAvaliar('lazer_roles', r)}
                                                            className="lazer-btn min-h-[44px] px-3.5 text-xs shrink-0"
                                                            style={{ background: palette.ok, color: palette.okInk }}
                                                        >
                                                            Já fui
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Seção recolhível: Gameplay & Calendário */}
                                <section className="lazer-card overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setGameplayAberto((v) => !v)}
                                        aria-expanded={gameplayAberto}
                                        className="w-full min-h-[52px] px-4 flex items-center justify-between gap-3 text-left"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold">Gameplay e calendário</p>
                                            <p className="text-xs truncate" style={{ color: palette.muted }}>
                                                {configDoc.jogo_atual ? `Jogando: ${configDoc.jogo_atual}` : 'Registre sessões no calendário mensal'} · {metricas.gameplayMes} no mês
                                            </p>
                                        </div>
                                        <Icon name={gameplayAberto ? 'chevron-up' : 'chevron-down'} className="w-4 h-4 shrink-0" />
                                    </button>
                                    {gameplayAberto && (
                                        <div className="px-4 pb-4 pt-3 border-t border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-4">
                                            <div className="lg:col-span-5 space-y-3">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold block">O que está jogando agora?</label>
                                                    <div className="flex gap-2">
                                                        <input id="gameplay-jogo-atual" name="jogoAtual" type="text" value={jogoInput} onChange={(e) => setJogoInput(e.target.value)} placeholder="Ex.: Xadrez, Zelda…" className="flex-1 min-h-[44px] px-3 text-sm rounded-xl" />
                                                        <button type="button" onClick={() => salvarConfigParcial({ jogo_atual: jogoInput.trim() }, 'Jogo atual salvo!')} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.accent, color: palette.accentInk }}>
                                                            Salvar
                                                        </button>
                                                    </div>
                                                </div>
                                                <button type="button" onClick={() => toggleDiaGameplay(hojeISO())} className="lazer-btn min-h-[44px] w-full text-xs flex items-center justify-center gap-2" style={{ background: palette.ok, color: palette.okInk }}>
                                                    <Icon name="gamepad-2" className="w-4 h-4" />
                                                    <span>+1 sessão de gameplay hoje</span>
                                                </button>
                                            </div>

                                            <div className="lg:col-span-7 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <button type="button" onClick={() => setMesGameplay((p) => p.mes === 0 ? { ano: p.ano - 1, mes: 11 } : { ano: p.ano, mes: p.mes - 1 })} className="lazer-btn min-w-[44px] min-h-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.chipInk }} aria-label="Mês anterior">
                                                        <Icon name="chevron-left" className="w-4 h-4" />
                                                    </button>
                                                    <h3 className="lazer-title text-base">{MESES_PT[mesGameplay.mes]} {mesGameplay.ano}</h3>
                                                    <button type="button" onClick={() => setMesGameplay((p) => p.mes === 11 ? { ano: p.ano + 1, mes: 0 } : { ano: p.ano, mes: p.mes + 1 })} className="lazer-btn min-w-[44px] min-h-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.chipInk }} aria-label="Próximo mês">
                                                        <Icon name="chevron-right" className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold" style={{ color: palette.muted }}>
                                                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => <span key={d}>{d}</span>)}
                                                </div>
                                                <div className="grid grid-cols-7 gap-1">
                                                    {calendarioGameplay.map((cel, idx) => (
                                                        cel ? (
                                                            <button
                                                                key={cel.iso}
                                                                type="button"
                                                                onClick={() => toggleDiaGameplay(cel.iso)}
                                                                className="lazer-btn min-h-[44px] text-xs font-bold tabular-nums"
                                                                style={{
                                                                    background: cel.jogado ? palette.ok : palette.chipBg,
                                                                    color: cel.jogado ? palette.okInk : palette.chipInk,
                                                                    outline: cel.iso === hojeISO() ? `2px solid ${palette.secondary}` : 'none'
                                                                }}
                                                                title={cel.jogado ? `Jogado: ${cel.jogado.jogo}` : 'Marcar dia'}
                                                            >
                                                                {cel.dia}
                                                            </button>
                                                        ) : <div key={`empty_${idx}`} />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </section>
                            </div>
                        )}

                        {/* ==================== ABA 2: QUERO ==================== */}
                        {abaAtiva === 'quero' && (
                            <div className="space-y-5">
                                <header className="flex flex-wrap items-baseline justify-between gap-2">
                                    <div>
                                        <p className="text-xs font-medium" style={{ color: palette.muted }}>Lazer & Social</p>
                                        <h1 className="lazer-title text-2xl sm:text-3xl mt-0.5">Quero</h1>
                                    </div>
                                    <span className="text-xs font-semibold px-3 py-1 rounded-full tabular-nums" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                        {itensQuero.length} {itensQuero.length === 1 ? 'guardado' : 'guardados'}
                                    </span>
                                </header>

                                {/* Adição rápida só com o nome (sem chave de API) */}
                                <form onSubmit={adicionarRapido} className="lazer-card p-3.5 space-y-3">
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        <input
                                            id="quero-rapido-nome"
                                            name="rapidoNome"
                                            type="text"
                                            value={rapidoNome}
                                            onChange={(e) => setRapidoNome(e.target.value)}
                                            placeholder="Só digite o nome para guardar…"
                                            aria-label="Nome do item para guardar na lista Quero"
                                            className="flex-1 min-w-0 min-h-[46px] px-3.5 text-sm rounded-xl"
                                        />
                                        <div className="flex gap-2">
                                            <select
                                                id="quero-rapido-tipo"
                                                name="rapidoTipo"
                                                value={rapidoTipo}
                                                onChange={(e) => setRapidoTipo(e.target.value)}
                                                aria-label="Tipo do item"
                                                className="min-h-[46px] px-3 text-xs font-bold rounded-xl"
                                            >
                                                {TIPOS_ADICAO_RAPIDA.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                                            </select>
                                            <button
                                                type="submit"
                                                className="lazer-btn min-h-[46px] px-5 text-sm font-bold shrink-0"
                                                style={{ background: palette.accent, color: palette.accentInk }}
                                            >
                                                Guardar
                                            </button>
                                        </div>
                                    </div>

                                    {duplicadosDetectados.length > 0 && (
                                        <div className="lazer-card-alt p-2.5 text-xs font-semibold" style={{ color: palette.danger }}>
                                            Possível duplicado: {duplicadosDetectados.join(', ')}.
                                        </div>
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setOpcionaisAberto((v) => !v)}
                                            aria-expanded={opcionaisAberto}
                                            className="min-h-[44px] px-2 text-xs font-semibold flex items-center gap-1.5"
                                            style={{ color: palette.muted }}
                                        >
                                            <Icon name={opcionaisAberto ? 'chevron-up' : 'chevron-down'} className="w-3.5 h-3.5" />
                                            <span>Opcionais (quem indicou, prioridade, obs.)</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => abrirModalMidia('criar', null, rapidoTipo === 'livro' || rapidoTipo === 'jogo' || rapidoTipo === 'serie' ? rapidoTipo : 'filme')}
                                            className="min-h-[44px] px-2 text-xs font-semibold underline"
                                            style={{ color: palette.muted }}
                                        >
                                            Buscar no Books / TMDB
                                        </button>
                                    </div>

                                    {opcionaisAberto && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-black/10 text-xs">
                                            <input id="quero-opt-indicado" name="rapidoIndicado" type="text" value={rapidoIndicado} onChange={(e) => setRapidoIndicado(e.target.value)} placeholder="Quem indicou? (opcional)" className="min-h-[44px] px-3 rounded-xl" />
                                            <select id="quero-opt-prioridade" name="rapidoPrioridade" value={rapidoPrioridade} onChange={(e) => setRapidoPrioridade(e.target.value)} className="min-h-[44px] px-3 rounded-xl font-semibold">
                                                {PRIORIDADES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                                            </select>
                                            {(rapidoTipo === 'restaurante' || rapidoTipo === 'role') && (
                                                <input id="quero-opt-local" name="rapidoLocal" type="text" value={rapidoLocal} onChange={(e) => setRapidoLocal(e.target.value)} placeholder={rapidoTipo === 'restaurante' ? 'Bairro (opcional)' : 'Local / bairro (opcional)'} className="min-h-[44px] px-3 rounded-xl" />
                                            )}
                                            {rapidoTipo === 'restaurante' && (
                                                <select id="quero-opt-catrest" name="rapidoCatRest" value={rapidoCatRest} onChange={(e) => setRapidoCatRest(e.target.value)} className="min-h-[44px] px-3 rounded-xl font-semibold">
                                                    {CATEGORIAS_RESTAURANTE.map((c) => <option key={c} value={c}>{c}</option>)}
                                                </select>
                                            )}
                                            <input id="quero-opt-obs" name="rapidoObs" type="text" value={rapidoObs} onChange={(e) => setRapidoObs(e.target.value)} placeholder="Observação rápida (opcional)" className="sm:col-span-2 min-h-[44px] px-3 rounded-xl" />
                                        </div>
                                    )}
                                </form>

                                {/* Filtros */}
                                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Filtrar lista Quero">
                                    {FILTROS_CATEGORIA.map((f) => {
                                        const ativo = filtroQuero === f.id;
                                        return (
                                            <button
                                                key={f.id}
                                                type="button"
                                                role="tab"
                                                aria-selected={ativo}
                                                onClick={() => selecionarFiltroQuero(f.id)}
                                                className="lazer-chip min-h-[44px] px-4 text-xs whitespace-nowrap shrink-0"
                                                style={{
                                                    background: ativo ? palette.accent : palette.chipBg,
                                                    color: ativo ? palette.accentInk : palette.chipInk
                                                }}
                                            >
                                                {f.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Lista Quero */}
                                {queroFiltrados.length === 0 ? (
                                    <div className="lazer-card p-8 text-center space-y-2">
                                        <p className="text-sm font-bold">
                                            {filtroQuero === 'todos' ? 'Sua lista Quero está vazia' : `Nada em ${CAT_LABEL[filtroQuero]} ainda`}
                                        </p>
                                        <p className="text-xs" style={{ color: palette.muted }}>
                                            Digite o nome no campo acima e toque em “Guardar” — funciona sem nenhuma chave de API.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {queroFiltrados.map((it) => (
                                            <article key={it.chave} className="lazer-card p-3.5 flex flex-col justify-between gap-3">
                                                <div className="flex items-start gap-3">
                                                    {it.capa_url ? (
                                                        <img src={it.capa_url} alt={it.titulo} className="w-12 h-14 object-cover rounded-xl shrink-0 border" style={{ borderColor: palette.stroke }} />
                                                    ) : (
                                                        <MiniArte cat={it.cat} />
                                                    )}
                                                    <div className="min-w-0 flex-1 space-y-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h3 className="lazer-item-title text-base leading-snug break-words">{it.titulo}</h3>
                                                            <span className="lazer-badge px-2.5 py-0.5 text-[11px] shrink-0" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                                {CAT_LABEL[it.cat]}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs" style={{ color: palette.muted }}>{it.sub}</p>
                                                        {(it.indicado_por || it.prioridade) && (
                                                            <p className="text-xs font-medium" style={{ color: palette.muted }}>
                                                                {[
                                                                    it.indicado_por ? `Indicado por ${it.indicado_por}` : '',
                                                                    it.prioridade ? PRIORIDADE_LABEL[it.prioridade] : ''
                                                                ].filter(Boolean).join(' · ')}
                                                            </p>
                                                        )}
                                                        {it.observacao && <p className="text-xs opacity-85">{it.observacao}</p>}
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/10">
                                                    {it.origem !== 'lazer_restaurantes' && (
                                                        <button type="button" onClick={() => comecarItemQuero(it)} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                            {it.origem === 'lazer_roles' ? 'Agendar' : 'Começar'}
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirAvaliar(it.origem, it.raw)}
                                                        className="lazer-btn min-h-[44px] flex-1 px-3.5 text-xs"
                                                        style={{ background: palette.ok, color: palette.okInk }}
                                                    >
                                                        Já fiz
                                                    </button>
                                                    <button type="button" onClick={() => editarItem(it)} className="lazer-btn min-h-[44px] min-w-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.chipInk }} aria-label={`Editar ${it.titulo}`}>
                                                        <Icon name="edit" className="w-4 h-4" />
                                                    </button>
                                                    <button type="button" onClick={() => removerItem(it)} className="lazer-btn min-h-[44px] min-w-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.danger }} aria-label={`Remover ${it.titulo}`}>
                                                        <Icon name="trash-2" className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}

                                {/* Descobrir lugares (recolhível, Serper.dev opcional) */}
                                <section className="lazer-card overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setDescobrirAberto((v) => !v)}
                                        aria-expanded={descobrirAberto}
                                        className="w-full min-h-[52px] px-4 flex items-center justify-between gap-3 text-left"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold">{cidadeUsuario ? `Descobrir lugares em ${cidadeUsuario}` : 'Descobrir lugares'}</p>
                                            <p className="text-xs truncate" style={{ color: palette.muted }}>Busca opcional via Serper.dev para adicionar à lista Comer</p>
                                        </div>
                                        <Icon name={descobrirAberto ? 'chevron-up' : 'chevron-down'} className="w-4 h-4 shrink-0" />
                                    </button>
                                    {descobrirAberto && (
                                        <div className="px-4 pb-4 pt-3 border-t border-black/10 space-y-3">
                                            <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                                                <span style={{ color: palette.muted }}>Cidade: <strong>{cidadeUsuario || 'Nenhuma definida'}</strong></span>
                                                <button type="button" onClick={() => { setCidadeInput(configDoc.cidade || ''); setModalApisAberto(true); }} className="min-h-[44px] px-2 font-bold underline">
                                                    Configurar cidade / chave
                                                </button>
                                            </div>
                                            <form onSubmit={buscarRestaurantesLocal} className="flex gap-2 flex-wrap">
                                                <input
                                                    type="text"
                                                    value={buscaLugarRest}
                                                    onChange={(e) => setBuscaLugarRest(e.target.value)}
                                                    placeholder={cidadeUsuario ? `Ex.: italiana, café em ${cidadeUsuario}…` : 'Ex.: hamburgueria, japonês, café…'}
                                                    className="flex-1 min-w-[200px] min-h-[44px] px-3 text-sm rounded-xl"
                                                />
                                                <button type="submit" disabled={buscandoLugarRest} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.secondary, color: palette.secondaryInk }}>
                                                    {buscandoLugarRest ? 'Buscando…' : 'Buscar'}
                                                </button>
                                            </form>
                                            {resultadosLugarRest.length > 0 && (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                                    {resultadosLugarRest.map((p, idx) => (
                                                        <div key={idx} className="lazer-card-alt p-3 flex items-center justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <h4 className="text-sm font-bold truncate">{p.title}</h4>
                                                                <p className="text-xs truncate" style={{ color: palette.muted }}>
                                                                    {[p.rating ? `★ ${p.rating}` : '', p.category].filter(Boolean).join(' · ')}
                                                                </p>
                                                                <p className="text-[11px] truncate opacity-75">{p.address}</p>
                                                            </div>
                                                            <button type="button" onClick={() => salvarLugarNaWishlist(p)} className="lazer-btn min-h-[44px] px-3 text-xs shrink-0" style={{ background: palette.accent, color: palette.accentInk }}>
                                                                Guardar
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </section>
                            </div>
                        )}

                        {/* ==================== ABA 3: JÁ FIZ ==================== */}
                        {abaAtiva === 'ja_fiz' && (
                            <div className="space-y-5">
                                <header className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <p className="text-xs font-medium" style={{ color: palette.muted }}>Lazer & Social</p>
                                        <h1 className="lazer-title text-2xl sm:text-3xl mt-0.5">Já fiz</h1>
                                    </div>
                                    <button type="button" onClick={() => abrirAvaliarNova('filme')} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.accent, color: palette.accentInk }}>
                                        + Avaliar
                                    </button>
                                </header>

                                {/* Resumo do mês + Top do Mês */}
                                <section className="lazer-card p-4 space-y-3">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h2 className="text-sm font-bold">Resumo do mês</h2>
                                        <span className="text-xs font-semibold tabular-nums" style={{ color: palette.muted }}>
                                            {resumoMesJaFiz.total} {resumoMesJaFiz.total === 1 ? 'registro' : 'registros'}
                                            {resumoMesJaFiz.media > 0 ? ` · Média ${formatarNotaBR(resumoMesJaFiz.media)} ★` : ''}
                                            {resumoMesJaFiz.qtdComCustoMes > 0 ? ` · Total ${formatarReaisBR(resumoMesJaFiz.totalCustoMes)}` : ''}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 text-xs">
                                        {FILTROS_CATEGORIA.filter((f) => f.id !== 'todos').map((f) => (
                                            <span key={f.id} className="lazer-badge px-2.5 py-1 tabular-nums" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                {f.label}: {resumoMesJaFiz.porCat[f.id] || 0}
                                            </span>
                                        ))}
                                    </div>
                                    {(resumoMesJaFiz.melhorObra || resumoMesJaFiz.melhorRest) && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                                            {resumoMesJaFiz.melhorObra && (
                                                <div className="lazer-card-alt p-2.5 flex items-center justify-between gap-2">
                                                    <span className="font-semibold" style={{ color: palette.muted }}>Melhor obra do mês</span>
                                                    <span className="font-bold truncate">
                                                        {`${resumoMesJaFiz.melhorObra.titulo} (${formatarNotaBR(resumoMesJaFiz.melhorObra.nota)}★)`}
                                                    </span>
                                                </div>
                                            )}
                                            {resumoMesJaFiz.melhorRest && (
                                                <div className="lazer-card-alt p-2.5 flex items-center justify-between gap-2">
                                                    <span className="font-semibold" style={{ color: palette.muted }}>Melhor restaurante</span>
                                                    <span className="font-bold truncate">
                                                        {`${resumoMesJaFiz.melhorRest.nome} (${formatarNotaBR(obterNotaUnificada('lazer_restaurantes', resumoMesJaFiz.melhorRest))}★)`}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </section>

                                {/* Filtros, busca e ordenação */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Filtrar itens concluídos">
                                        {FILTROS_CATEGORIA.map((f) => {
                                            const ativo = filtroJaFiz === f.id;
                                            return (
                                                <button
                                                    key={f.id}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={ativo}
                                                    onClick={() => setFiltroJaFiz(f.id)}
                                                    className="lazer-chip min-h-[44px] px-4 text-xs whitespace-nowrap shrink-0"
                                                    style={{
                                                        background: ativo ? palette.accent : palette.chipBg,
                                                        color: ativo ? palette.accentInk : palette.chipInk
                                                    }}
                                                >
                                                    {f.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        <input
                                            id="jafiz-busca"
                                            name="buscaJaFiz"
                                            type="text"
                                            value={buscaJaFiz}
                                            onChange={(e) => setBuscaJaFiz(e.target.value)}
                                            placeholder="Buscar nome, bairro, prato ou comentário…"
                                            aria-label="Buscar em Já fiz"
                                            className="flex-1 min-h-[44px] px-3.5 text-sm rounded-xl"
                                        />
                                        <div className="lazer-segment grid grid-cols-2 gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => setOrdemJaFiz('data')}
                                                className="lazer-btn min-h-[44px] px-3.5 text-xs"
                                                style={{
                                                    background: ordemJaFiz === 'data' ? palette.accent : palette.chipBg,
                                                    color: ordemJaFiz === 'data' ? palette.accentInk : palette.chipInk
                                                }}
                                            >
                                                Por data
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setOrdemJaFiz('nota')}
                                                className="lazer-btn min-h-[44px] px-3.5 text-xs"
                                                style={{
                                                    background: ordemJaFiz === 'nota' ? palette.accent : palette.chipBg,
                                                    color: ordemJaFiz === 'nota' ? palette.accentInk : palette.chipInk
                                                }}
                                            >
                                                Por nota
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Lista Já fiz */}
                                {jaFizFiltrados.length === 0 ? (
                                    <div className="lazer-card p-8 text-center space-y-2">
                                        <p className="text-sm font-bold">Nenhum registro encontrado</p>
                                        <p className="text-xs" style={{ color: palette.muted }}>
                                            {itensJaFiz.length === 0
                                                ? 'Conclua e avalie itens em Agora ou Quero para montar seu histórico.'
                                                : 'Tente mudar o filtro ou o termo de busca.'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                        {jaFizFiltrados.map((it) => {
                                            const verTxt = rotuloVeredito(it.veredito, it.tipoAvaliar || it.cat);
                                            const ehRest = it.origem === 'lazer_restaurantes';
                                            const criteriosList = it.criteriosAvaliados || [];
                                            return (
                                                <article key={it.chave} className="lazer-card p-4 flex flex-col justify-between gap-3">
                                                    <div className="space-y-2.5">
                                                        <div className="flex items-start gap-3">
                                                            {it.capa_url ? (
                                                                <img src={it.capa_url} alt={it.titulo} className="w-14 h-16 object-cover rounded-xl shrink-0 border" style={{ borderColor: palette.stroke }} />
                                                            ) : (
                                                                <MiniArte cat={it.cat} tamanho="w-12 h-14" />
                                                            )}
                                                            <div className="min-w-0 flex-1 space-y-1">
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <h3 className="lazer-item-title text-base leading-snug break-words">{it.titulo}</h3>
                                                                    {it.nota > 0 && (
                                                                        <span className="lazer-badge px-2.5 py-0.5 text-xs tabular-nums shrink-0" style={{ background: palette.warn, color: '#141B2D' }}>
                                                                            {formatarNotaBR(it.nota)} ★
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs" style={{ color: palette.muted }}>
                                                                    {CAT_LABEL[it.cat]} · {it.sub}{it.data ? ` · ${formatarDataCurtaBR(it.data)}` : ''}
                                                                </p>
                                                                {(verTxt || it.custo_por_pessoa !== null) && (
                                                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                                                                        {verTxt && (
                                                                            <span className="lazer-badge px-2 py-0.5 text-[11px]" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                                                {verTxt}
                                                                            </span>
                                                                        )}
                                                                        {it.custo_por_pessoa !== null && (
                                                                            <span className="lazer-badge px-2 py-0.5 text-[11px] tabular-nums" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                                                {formatarReaisBR(it.custo_por_pessoa)} / pessoa
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {ehRest && it.raw.prato_pedido && (
                                                            <p className="text-xs font-semibold">Prato: {it.raw.prato_pedido}</p>
                                                        )}
                                                        {it.comentario && <p className="text-xs italic opacity-85">“{it.comentario}”</p>}
                                                        {criteriosList.length > 0 && (
                                                            <div className="lazer-card-alt p-2.5 grid grid-cols-2 gap-1 text-[11px] font-semibold tabular-nums">
                                                                {criteriosList.map((cr) => (
                                                                    <span key={cr.key} className="truncate">{cr.label}: {formatarNotaBR(cr.valor)}★</span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-2 pt-2 border-t border-black/10">
                                                        <button type="button" onClick={() => abrirAvaliar(it.origem, it.raw)} className="lazer-btn min-h-[44px] flex-1 px-3.5 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                            Editar avaliação
                                                        </button>
                                                        <button type="button" onClick={() => removerItem(it)} className="lazer-btn min-h-[44px] min-w-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.danger }} aria-label={`Remover ${it.titulo}`}>
                                                            <Icon name="trash-2" className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ==================== ABA 4: GALERA ==================== */}
                        {abaAtiva === 'galera' && (
                            <div className="space-y-5">
                                {arteTema && arteTema.social ? (
                                    <header className="lazer-banner p-4 sm:p-5 flex items-center justify-between gap-3">
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div>
                                                <span className="lazer-kicker">Lazer & Social · {metricas.msgsSemana}/{metas.mensagens_semana} msgs</span>
                                                <h1 className="lazer-title text-2xl sm:text-3xl mt-1.5">Galera</h1>
                                            </div>
                                            <div className="flex gap-2 flex-wrap">
                                                <button type="button" onClick={() => { setFormContato({ nome: '', grupo_relacao: 'Amigos', ultimo_contato: hojeISO(), aniversario_mmdd: '', notas: '' }); setModalContato({ modo: 'criar' }); }} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.accent, color: palette.accentInk }}>
                                                    + Contato
                                                </button>
                                                <button type="button" onClick={() => { setFormRole({ titulo: '', categoria: 'bar_restaurante', local: cidadeUsuario, data: '', com_quem: '', status: 'agendado', link: '', indicado_por: '', prioridade: '', observacao: '' }); setModalRole({ modo: 'criar' }); }} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                    + Rolê
                                                </button>
                                            </div>
                                        </div>
                                        <div className="lazer-art-card w-20 h-20 sm:w-28 sm:h-28">
                                            <img src={arteTema.social} alt="" width="112" height="112" loading="lazy" className="w-full h-full object-cover" />
                                        </div>
                                    </header>
                                ) : (
                                    <header className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="text-xs font-medium" style={{ color: palette.muted }}>Lazer & Social</p>
                                            <h1 className="lazer-title text-2xl sm:text-3xl mt-0.5">Galera</h1>
                                        </div>
                                        <div className="flex gap-2">
                                            <button type="button" onClick={() => { setFormContato({ nome: '', grupo_relacao: 'Amigos', ultimo_contato: hojeISO(), aniversario_mmdd: '', notas: '' }); setModalContato({ modo: 'criar' }); }} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.accent, color: palette.accentInk }}>
                                                + Contato
                                            </button>
                                            <button type="button" onClick={() => { setFormRole({ titulo: '', categoria: 'bar_restaurante', local: cidadeUsuario, data: '', com_quem: '', status: 'agendado', link: '', indicado_por: '', prioridade: '', observacao: '' }); setModalRole({ modo: 'criar' }); }} className="lazer-btn min-h-[44px] px-3.5 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                + Rolê
                                            </button>
                                        </div>
                                    </header>
                                )}

                                {/* Aniversários próximos */}
                                {aniversariosProximos.length > 0 && (
                                    <section className="lazer-card p-4 space-y-2.5">
                                        <h2 className="text-sm font-bold">Aniversários nos próximos 30 dias</h2>
                                        <div className="flex flex-wrap gap-2">
                                            {aniversariosProximos.map((a) => (
                                                <span key={a.id} className="lazer-badge px-3 py-1.5 text-xs" style={{ background: palette.warn, color: '#141B2D' }}>
                                                    <Icon name="cake" className="w-3.5 h-3.5" />
                                                    <span>{a.nome} ({a.diasAniv === 0 ? 'Hoje!' : `em ${a.diasAniv}d`})</span>
                                                </span>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {/* Radar de Contatos & Mensagens */}
                                <section className="space-y-3">
                                    <div className="flex items-baseline justify-between px-0.5">
                                        <h2 className="lazer-title text-lg">Contatos e mensagens</h2>
                                        <span className="text-xs font-medium tabular-nums" style={{ color: palette.muted }}>
                                            {metricas.msgsSemana}/{metas.mensagens_semana} msgs na semana
                                        </span>
                                    </div>
                                    {contatosOrdenados.length === 0 ? (
                                        <div className="lazer-card p-8 text-center space-y-3">
                                            <p className="text-sm font-bold">Nenhum contato cadastrado ainda</p>
                                            <p className="text-xs" style={{ color: palette.muted }}>Adicione amigos e família para acompanhar quem faz tempo que você não chama e lembrar aniversários.</p>
                                            <button type="button" onClick={() => { setFormContato({ nome: '', grupo_relacao: 'Amigos', ultimo_contato: hojeISO(), aniversario_mmdd: '', notas: '' }); setModalContato({ modo: 'criar' }); }} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.accent, color: palette.accentInk }}>
                                                Adicionar contato
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {contatosOrdenados.map((c) => (
                                                <div key={c.id} className="lazer-card p-4 flex items-center justify-between gap-3">
                                                    <div className="min-w-0 space-y-1">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <h3 className="text-sm font-bold truncate">{c.nome}</h3>
                                                            <span className="lazer-badge px-2 py-0.5 text-[11px]" style={{ background: palette.chipBg, color: palette.chipInk }}>{c.grupo_relacao}</span>
                                                        </div>
                                                        <p className="text-xs font-medium" style={{ color: c.diasSemFalar >= 14 ? palette.danger : palette.muted }}>
                                                            Último contato: há {c.diasSemFalar} dia(s)
                                                            {c.aniversario_mmdd ? ` · Aniv. ${c.aniversario_mmdd.split('-').reverse().join('/')}` : ''}
                                                        </p>
                                                        {c.notas && <p className="text-xs opacity-80 truncate">{c.notas}</p>}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <button type="button" onClick={() => registrarMensagem(c)} className="lazer-btn min-h-[44px] px-3 text-xs" style={{ background: palette.ok, color: palette.okInk }}>
                                                            Mandei msg
                                                        </button>
                                                        <button type="button" onClick={() => { setFormContato({ nome: c.nome, grupo_relacao: c.grupo_relacao || 'Amigos', ultimo_contato: c.ultimo_contato || '', aniversario_mmdd: c.aniversario_mmdd || '', notas: c.notas || '' }); setModalContato({ modo: 'editar', dados: c }); }} className="lazer-btn min-h-[44px] min-w-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.chipInk }} aria-label={`Editar ${c.nome}`}>
                                                            <Icon name="edit" className="w-4 h-4" />
                                                        </button>
                                                        <button type="button" onClick={() => confirm(`Remover "${c.nome}"?`) && executar(() => CB.removeDoc('lazer_contatos', c.id, escopoPessoal), 'Erro.')} className="lazer-btn min-h-[44px] min-w-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.danger }} aria-label={`Remover ${c.nome}`}>
                                                            <Icon name="trash-2" className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                {/* Rolês agendados */}
                                <section className="space-y-3">
                                    <h2 className="lazer-title text-lg px-0.5">Rolês agendados</h2>
                                    {rolesAgendados.length === 0 ? (
                                        <div className="lazer-card p-6 text-center space-y-2">
                                            <p className="text-sm font-bold">Nenhum rolê agendado</p>
                                            <p className="text-xs" style={{ color: palette.muted }}>Ideias para fazer ficam em Quero. Quando marcar data, aparecem aqui.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {rolesAgendados.map((r) => (
                                                <div key={r.id} className="lazer-card p-4 space-y-2.5">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <span className="lazer-badge px-2 py-0.5 text-[11px]" style={{ background: palette.chipBg, color: palette.chipInk }}>
                                                                {(CATEGORIAS_ROLE.find((c) => c.id === r.categoria) || {}).label || 'Rolê'}
                                                            </span>
                                                            <h3 className="lazer-item-title text-base mt-1">{r.titulo}</h3>
                                                            <p className="text-xs" style={{ color: palette.muted }}>
                                                                {[r.local || cidadeUsuario || 'Local não informado', r.data ? formatarDataCurtaBR(r.data) : '', r.com_quem ? `com ${r.com_quem}` : ''].filter(Boolean).join(' · ')}
                                                            </p>
                                                        </div>
                                                        <button type="button" onClick={() => confirm(`Remover "${r.titulo}"?`) && executar(() => CB.removeDoc('lazer_roles', r.id, escopoPessoal), 'Erro.')} className="lazer-btn min-h-[44px] min-w-[44px] flex items-center justify-center" style={{ background: palette.chipBg, color: palette.danger }} aria-label={`Remover ${r.titulo}`}>
                                                            <Icon name="trash-2" className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <button type="button" onClick={() => abrirAvaliar('lazer_roles', r)} className="lazer-btn min-h-[44px] w-full text-xs" style={{ background: palette.ok, color: palette.okInk }}>
                                                        Marcar como feito
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                {/* Aniversários cadastrados */}
                                <section className="lazer-card p-4 space-y-3">
                                    <h2 className="text-sm font-bold">Todos os aniversários</h2>
                                    {contatos.filter((c) => c.aniversario_mmdd).length === 0 ? (
                                        <p className="text-xs" style={{ color: palette.muted }}>Edite um contato para informar o aniversário (formato MM-DD).</p>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {contatos
                                                .filter((c) => c.aniversario_mmdd)
                                                .map((c) => ({ ...c, diasAniv: diasParaAniversario(c.aniversario_mmdd) }))
                                                .sort((a, b) => (a.diasAniv ?? 999) - (b.diasAniv ?? 999))
                                                .map((c) => (
                                                    <div key={c.id} className="lazer-card-alt p-3 flex items-center justify-between gap-2">
                                                        <div>
                                                            <p className="text-sm font-bold">{c.nome}</p>
                                                            <p className="text-xs" style={{ color: palette.muted }}>Dia {c.aniversario_mmdd.split('-').reverse().join('/')}</p>
                                                        </div>
                                                        <span className="lazer-badge px-2.5 py-0.5 text-xs" style={{ background: c.diasAniv <= 30 ? palette.warn : palette.chipBg, color: c.diasAniv <= 30 ? '#141B2D' : palette.chipInk }}>
                                                            {c.diasAniv === 0 ? 'Hoje!' : `em ${c.diasAniv}d`}
                                                        </span>
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </section>
                            </div>
                        )}
                    </>
                )}
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="lazer-bottom-nav fixed bottom-3 left-3 right-3 z-30 md:hidden" aria-label="Navegação Lazer e Social">
                <div className="grid grid-cols-4 gap-1">
                    {abasNav.map((a) => (
                        <button
                            key={a.id}
                            type="button"
                            onClick={() => setAbaAtiva(a.id)}
                            className={`lazer-bottom-tab ${abaAtiva === a.id ? 'ativo' : ''}`}
                            aria-current={abaAtiva === a.id ? 'page' : undefined}
                        >
                            <Icon name={a.icon} className="w-5 h-5" />
                            <span>{a.label}</span>
                        </button>
                    ))}
                </div>
            </nav>

            {/* ==================== MODAIS ==================== */}
            {modalMetasAberto && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModalMetasAberto(false)}>
                    <form onSubmit={salvarMetas} onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-md p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="lazer-title text-xl">Configurar Metas</h3>
                            <button type="button" onClick={() => setModalMetasAberto(false)} className="min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Fechar"><Icon name="x" className="w-4 h-4" /></button>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                            {[
                                ['filmes_mes', 'Filmes / mês'], ['series_mes', 'Séries / mês'],
                                ['livros_mes', 'Livros / mês'], ['mensagens_semana', 'Mensagens / semana'],
                                ['roles_mes', 'Rolês / mês'], ['gameplay_mes', 'Dias gameplay / mês']
                            ].map(([k, lbl]) => (
                                <div key={k}>
                                    <label className="block mb-1 text-[11px]">{lbl}</label>
                                    <input type="number" min="1" value={formMetas[k]} onChange={(e) => setFormMetas((p) => ({ ...p, [k]: e.target.value }))} className="w-full min-h-[44px] px-3 text-sm font-bold rounded-xl" />
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setModalMetasAberto(false)} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>Cancelar</button>
                            <button type="submit" className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.ok, color: palette.okInk }}>Salvar metas</button>
                        </div>
                    </form>
                </div>
            )}

            {modalApisAberto && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModalApisAberto(false)}>
                    <form onSubmit={salvarApisLocais} onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-md p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="lazer-title text-xl">Configurações & APIs</h3>
                            <button type="button" onClick={() => setModalApisAberto(false)} className="min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Fechar"><Icon name="x" className="w-4 h-4" /></button>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold block mb-1">Sua cidade (opcional — busca de restaurantes)</label>
                                <input type="text" value={cidadeInput} onChange={(e) => setCidadeInput(e.target.value)} placeholder="Ex.: São Paulo - SP" className="w-full min-h-[44px] px-3 text-xs font-semibold rounded-xl" />
                            </div>
                            <p className="text-xs opacity-80">As chaves abaixo ficam salvas apenas no <code>localStorage</code> deste aparelho.</p>
                            <div>
                                <label className="text-xs font-bold block mb-1">Serper.dev API Key (opcional)</label>
                                <input type="password" value={serperInput} onChange={(e) => setSerperInput(e.target.value)} placeholder="SERPER_API_KEY…" className="w-full min-h-[44px] px-3 text-xs font-mono rounded-xl" />
                            </div>
                            <div>
                                <label className="text-xs font-bold block mb-1">TMDB API Key (opcional)</label>
                                <input type="password" value={tmdbInput} onChange={(e) => setTmdbInput(e.target.value)} placeholder="TMDB_API_KEY…" className="w-full min-h-[44px] px-3 text-xs font-mono rounded-xl" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setModalApisAberto(false)} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>Fechar</button>
                            <button type="submit" className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.accent, color: palette.accentInk }}>Salvar</button>
                        </div>
                    </form>
                </div>
            )}

            {modalMidia && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setModalMidia(null)}>
                    <form onSubmit={salvarModalMidia} onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-lg p-5 space-y-4 my-auto">
                        <div className="flex items-center justify-between">
                            <h3 className="lazer-title text-xl">{modalMidia.modo === 'criar' ? 'Adicionar mídia ou jogo' : 'Editar item'}</h3>
                            <button type="button" onClick={() => setModalMidia(null)} className="min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Fechar"><Icon name="x" className="w-4 h-4" /></button>
                        </div>

                        {formMidia.tipo !== 'jogo' && (
                            <div className="lazer-card-alt p-3 space-y-2">
                                <div className="flex gap-2 flex-wrap">
                                    <input type="text" value={buscaApiMidia} onChange={(e) => setBuscaApiMidia(e.target.value)} placeholder={formMidia.tipo === 'livro' ? 'Buscar no Google Books (grátis)…' : 'Buscar no TMDB (opcional)…'} className="flex-1 min-w-[160px] min-h-[44px] px-3 text-xs font-semibold rounded-xl" />
                                    {formMidia.tipo === 'livro' ? (
                                        <button type="button" onClick={buscarGoogleBooks} disabled={buscandoApiMidia} className="lazer-btn min-h-[44px] px-3 text-xs" style={{ background: palette.secondary, color: palette.secondaryInk }}>
                                            {buscandoApiMidia ? '…' : 'Google Books'}
                                        </button>
                                    ) : (
                                        <>
                                            <button type="button" onClick={() => buscarTMDB(false)} disabled={buscandoApiMidia} className="lazer-btn min-h-[44px] px-3 text-xs" style={{ background: palette.secondary, color: palette.secondaryInk }}>Buscar</button>
                                            <button type="button" onClick={() => buscarTMDB(true)} disabled={buscandoApiMidia} className="lazer-btn min-h-[44px] px-3 text-xs" style={{ background: palette.warn, color: '#141B2D' }}>Em alta</button>
                                        </>
                                    )}
                                </div>
                                {resultadosApiMidia.length > 0 && (
                                    <div className="max-h-36 overflow-y-auto space-y-1">
                                        {resultadosApiMidia.map((r, i) => (
                                            <button key={i} type="button" onClick={() => { setFormMidia((p) => ({ ...p, ...r })); setResultadosApiMidia([]); }} className="w-full min-h-[44px] text-left p-2 rounded text-xs font-bold hover:bg-black/10 flex items-center gap-2">
                                                {r.capa_url && <img src={r.capa_url} alt="" className="w-6 h-8 object-cover rounded" />}
                                                <span className="truncate flex-1">{r.titulo} ({r.ano || '?'})</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                                <label className="font-bold text-[11px] block mb-1">Tipo</label>
                                <select value={formMidia.tipo} onChange={(e) => setFormMidia((p) => ({ ...p, tipo: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl">
                                    <option value="filme">Filme</option>
                                    <option value="serie">Série</option>
                                    <option value="livro">Livro</option>
                                    <option value="jogo">Jogo</option>
                                </select>
                            </div>
                            <div>
                                <label className="font-bold text-[11px] block mb-1">Status</label>
                                <select value={formMidia.status} onChange={(e) => setFormMidia((p) => ({ ...p, status: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl">
                                    <option value="watchlist">Quero</option>
                                    <option value="em_andamento">Em andamento</option>
                                    <option value="concluido">Já fiz</option>
                                </select>
                            </div>
                            <div className="col-span-2">
                                <label className="font-bold text-[11px] block mb-1">Título</label>
                                <input type="text" required value={formMidia.titulo} onChange={(e) => setFormMidia((p) => ({ ...p, titulo: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl" />
                            </div>
                            {formMidia.tipo === 'livro' && (
                                <>
                                    <div>
                                        <label className="font-bold text-[11px] block mb-1">Pág. atual</label>
                                        <input type="number" min="0" value={formMidia.pagina_atual} onChange={(e) => setFormMidia((p) => ({ ...p, pagina_atual: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl" />
                                    </div>
                                    <div>
                                        <label className="font-bold text-[11px] block mb-1">Total páginas</label>
                                        <input type="number" min="0" value={formMidia.paginas_total} onChange={(e) => setFormMidia((p) => ({ ...p, paginas_total: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl" />
                                    </div>
                                </>
                            )}
                            {formMidia.tipo === 'serie' && (
                                <>
                                    <div>
                                        <label className="font-bold text-[11px] block mb-1">Temporada</label>
                                        <input type="number" min="1" value={formMidia.temporada_atual} onChange={(e) => setFormMidia((p) => ({ ...p, temporada_atual: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl" />
                                    </div>
                                    <div>
                                        <label className="font-bold text-[11px] block mb-1">Episódio</label>
                                        <input type="number" min="1" value={formMidia.episodio_atual} onChange={(e) => setFormMidia((p) => ({ ...p, episodio_atual: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl" />
                                    </div>
                                </>
                            )}
                            {formMidia.tipo === 'jogo' && (
                                <div className="col-span-2">
                                    <label className="font-bold text-[11px] block mb-1">Partidas registradas</label>
                                    <input type="number" min="0" value={formMidia.partidas} onChange={(e) => setFormMidia((p) => ({ ...p, partidas: e.target.value }))} className="w-full min-h-[44px] px-3 font-bold rounded-xl" />
                                </div>
                            )}
                            <div>
                                <label className="font-bold text-[11px] block mb-1">Quem indicou (opcional)</label>
                                <input type="text" value={formMidia.indicado_por} onChange={(e) => setFormMidia((p) => ({ ...p, indicado_por: e.target.value }))} className="w-full min-h-[44px] px-3 rounded-xl" />
                            </div>
                            <div>
                                <label className="font-bold text-[11px] block mb-1">Prioridade (opcional)</label>
                                <select value={formMidia.prioridade} onChange={(e) => setFormMidia((p) => ({ ...p, prioridade: e.target.value }))} className="w-full min-h-[44px] px-3 font-semibold rounded-xl">
                                    {PRIORIDADES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                                </select>
                            </div>
                            <div className="col-span-2">
                                <label className="font-bold text-[11px] block mb-1">Observação (opcional)</label>
                                <input type="text" value={formMidia.observacao} onChange={(e) => setFormMidia((p) => ({ ...p, observacao: e.target.value }))} className="w-full min-h-[44px] px-3 rounded-xl" />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setModalMidia(null)} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>Cancelar</button>
                            <button type="submit" className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.ok, color: palette.okInk }}>Salvar</button>
                        </div>
                    </form>
                </div>
            )}

            {modalContato && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModalContato(null)}>
                    <form onSubmit={salvarContato} onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-md p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="lazer-title text-xl">{modalContato.modo === 'criar' ? 'Novo contato' : 'Editar contato'}</h3>
                            <button type="button" onClick={() => setModalContato(null)} className="min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Fechar"><Icon name="x" className="w-4 h-4" /></button>
                        </div>
                        <input type="text" required placeholder="Nome ou grupo" value={formContato.nome} onChange={(e) => setFormContato((p) => ({ ...p, nome: e.target.value }))} className="w-full min-h-[44px] px-3 text-sm font-bold rounded-xl" />
                        <div className="grid grid-cols-2 gap-2">
                            <input type="text" placeholder="Relação (Amigos, Família)" value={formContato.grupo_relacao} onChange={(e) => setFormContato((p) => ({ ...p, grupo_relacao: e.target.value }))} className="min-h-[44px] px-3 text-xs font-bold rounded-xl" />
                            <input type="text" placeholder="Aniversário (MM-DD)" value={formContato.aniversario_mmdd} onChange={(e) => setFormContato((p) => ({ ...p, aniversario_mmdd: e.target.value }))} className="min-h-[44px] px-3 text-xs font-bold rounded-xl" />
                        </div>
                        <div>
                            <label className="text-[11px] font-bold block mb-1">Último contato</label>
                            <input type="date" value={formContato.ultimo_contato} onChange={(e) => setFormContato((p) => ({ ...p, ultimo_contato: e.target.value }))} className="w-full min-h-[44px] px-3 text-xs font-bold rounded-xl" />
                        </div>
                        <input type="text" placeholder="Notas (opcional)" value={formContato.notas} onChange={(e) => setFormContato((p) => ({ ...p, notas: e.target.value }))} className="w-full min-h-[44px] px-3 text-xs rounded-xl" />
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setModalContato(null)} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>Cancelar</button>
                            <button type="submit" className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.ok, color: palette.okInk }}>Salvar</button>
                        </div>
                    </form>
                </div>
            )}

            {modalRole && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModalRole(null)}>
                    <form onSubmit={salvarRole} onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-md p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="lazer-title text-xl">Rolê ou passeio</h3>
                            <button type="button" onClick={() => setModalRole(null)} className="min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Fechar"><Icon name="x" className="w-4 h-4" /></button>
                        </div>
                        <input type="text" required placeholder="O que / onde?" value={formRole.titulo} onChange={(e) => setFormRole((p) => ({ ...p, titulo: e.target.value }))} className="w-full min-h-[44px] px-3 text-sm font-bold rounded-xl" />
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <select value={formRole.categoria} onChange={(e) => setFormRole((p) => ({ ...p, categoria: e.target.value }))} className="min-h-[44px] px-3 font-bold rounded-xl">
                                {CATEGORIAS_ROLE.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                            </select>
                            <select value={formRole.status} onChange={(e) => setFormRole((p) => ({ ...p, status: e.target.value }))} className="min-h-[44px] px-3 font-bold rounded-xl">
                                <option value="wishlist">Quero ir</option>
                                <option value="agendado">Agendado</option>
                                <option value="feito">Já fui</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <input type="text" placeholder="Local / bairro" value={formRole.local} onChange={(e) => setFormRole((p) => ({ ...p, local: e.target.value }))} className="min-h-[44px] px-3 text-xs font-bold rounded-xl" />
                            <input type="date" value={formRole.data} onChange={(e) => setFormRole((p) => ({ ...p, data: e.target.value }))} className="min-h-[44px] px-3 text-xs font-bold rounded-xl" />
                        </div>
                        <input type="text" placeholder="Com quem?" value={formRole.com_quem} onChange={(e) => setFormRole((p) => ({ ...p, com_quem: e.target.value }))} className="w-full min-h-[44px] px-3 text-xs font-bold rounded-xl" />
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <input type="text" placeholder="Quem indicou?" value={formRole.indicado_por} onChange={(e) => setFormRole((p) => ({ ...p, indicado_por: e.target.value }))} className="min-h-[44px] px-3 rounded-xl" />
                            <select value={formRole.prioridade} onChange={(e) => setFormRole((p) => ({ ...p, prioridade: e.target.value }))} className="min-h-[44px] px-3 font-semibold rounded-xl">
                                {PRIORIDADES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                            </select>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setModalRole(null)} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>Cancelar</button>
                            <button type="submit" className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.ok, color: palette.okInk }}>Salvar</button>
                        </div>
                    </form>
                </div>
            )}

            {modalRegistrarMsg && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setModalRegistrarMsg(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-md p-5 space-y-4 my-auto">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <p className="text-xs font-medium" style={{ color: palette.muted }}>Meta: {metricas.msgsSemana}/{metas.mensagens_semana} na semana</p>
                                <h3 className="lazer-title text-xl">Registrar mensagem</h3>
                            </div>
                            <button type="button" onClick={() => setModalRegistrarMsg(false)} className="min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Fechar">
                                <Icon name="x" className="w-5 h-5" />
                            </button>
                        </div>

                        {contatosOrdenados.length > 0 && (
                            <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                                <p className="text-xs font-bold" style={{ color: palette.muted }}>Seus contatos (mais tempo sem falar primeiro)</p>
                                {contatosOrdenados.map((c) => (
                                    <div key={c.id} className="lazer-card-alt p-2.5 flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold truncate">{c.nome}</p>
                                            <p className="text-[11px]" style={{ color: palette.muted }}>Há {c.diasSemFalar} dia(s)</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={async () => { await registrarMensagem(c); setModalRegistrarMsg(false); }}
                                            className="lazer-btn min-h-[44px] px-3 text-xs shrink-0"
                                            style={{ background: palette.ok, color: palette.okInk }}
                                        >
                                            Mandei msg
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <form onSubmit={registrarMensagemAvulsa} className="space-y-2 pt-2 border-t border-black/10">
                            <label htmlFor="msg-avulsa-nome" className="text-xs font-bold block">Ou registro rápido avulso</label>
                            <div className="flex gap-2">
                                <input
                                    id="msg-avulsa-nome"
                                    name="msgAvulsaNome"
                                    type="text"
                                    value={msgAvulsaNome}
                                    onChange={(e) => setMsgAvulsaNome(e.target.value)}
                                    placeholder="Para quem? (ex.: Ana, Família)"
                                    className="flex-1 min-w-0 min-h-[44px] px-3 text-sm rounded-xl"
                                />
                                <button type="submit" className="lazer-btn min-h-[44px] px-4 text-xs shrink-0" style={{ background: palette.accent, color: palette.accentInk }}>
                                    +1 msg
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {modalAvaliar && (() => {
                const tipoAtual = obterTipoAvaliarAtual();
                const defsCriterios = CRITERIOS_POR_TIPO[tipoAtual] || CRITERIOS_POR_TIPO.filme;
                return (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setModalAvaliar(null)}>
                    <form onSubmit={salvarAvaliacao} onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-md p-5 space-y-4 my-auto">
                        <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                                <p className="text-xs font-medium" style={{ color: palette.muted }}>Registrar experiência</p>
                                <h3 className="lazer-title text-xl truncate">Avaliar</h3>
                            </div>
                            <button type="button" onClick={() => setModalAvaliar(null)} className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0" aria-label="Fechar">
                                <Icon name="x" className="w-5 h-5" />
                            </button>
                        </div>

                        {modalAvaliar.novo ? (
                            <div className="space-y-2.5">
                                <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Tipo de avaliação">
                                    {TIPOS_AVALIAR_NOVO.map((tp) => {
                                        const ativo = formAvaliar.tipoNovo === tp.id;
                                        return (
                                            <button
                                                key={tp.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={ativo}
                                                onClick={() => setFormAvaliar((p) => ({
                                                    ...p,
                                                    tipoNovo: tp.id,
                                                    criterios: {},
                                                    contar_role: tp.id === 'restaurante'
                                                }))}
                                                className="lazer-btn min-h-[44px] px-2 text-xs"
                                                style={{
                                                    background: ativo ? palette.accent : palette.chipBg,
                                                    color: ativo ? palette.accentInk : palette.chipInk
                                                }}
                                            >
                                                {tp.label}
                                            </button>
                                        );
                                    })}
                                </div>
                                <input
                                    id="avaliar-nome"
                                    name="avaliarNome"
                                    type="text"
                                    required
                                    placeholder={
                                        tipoAtual === 'restaurante' ? 'Nome do restaurante…'
                                            : tipoAtual === 'role' ? 'Nome do rolê ou lugar…'
                                                : tipoAtual === 'livro' ? 'Título do livro…'
                                                    : tipoAtual === 'jogo' ? 'Nome do jogo…'
                                                        : 'Título…'
                                    }
                                    value={formAvaliar.nome}
                                    onChange={(e) => setFormAvaliar((p) => ({ ...p, nome: e.target.value }))}
                                    className="w-full min-h-[46px] px-3.5 text-sm font-bold rounded-xl"
                                />
                            </div>
                        ) : (
                            <div className="lazer-card-alt p-3 flex items-center gap-3">
                                <MiniArte cat={tipoAtual === 'restaurante' ? 'comer' : (tipoAtual === 'role' ? 'ir' : categoriaDeMidia(tipoAtual))} />
                                <div className="min-w-0">
                                    <p className="lazer-item-title text-lg leading-snug truncate">
                                        {modalAvaliar.doc.nome || modalAvaliar.doc.titulo}
                                    </p>
                                    <p className="text-xs truncate" style={{ color: palette.muted }}>
                                        {tipoAtual === 'restaurante'
                                            ? `Comer · ${[modalAvaliar.doc.categoria, modalAvaliar.doc.bairro].filter(Boolean).join(', ') || 'Restaurante'}`
                                            : tipoAtual === 'role'
                                                ? `Ir · ${modalAvaliar.doc.local || 'Passeio'}`
                                                : `${CAT_LABEL[categoriaDeMidia(tipoAtual)]} · ${rotuloTipoMidia(tipoAtual)}`}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Nota com meia estrela (único campo obrigatório) */}
                        <div className="lazer-card-alt p-3.5 space-y-2">
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="text-sm font-bold">Sua nota *</span>
                                <span className="text-lg font-bold tabular-nums">
                                    {formAvaliar.nota > 0 ? `${formatarNotaBR(formAvaliar.nota)} de 5` : 'Escolha'}
                                </span>
                            </div>
                            <EstrelasMeiaInput
                                valor={formAvaliar.nota}
                                onChange={(v) => { setFormAvaliar((p) => ({ ...p, nota: v })); setErroAvaliar(''); }}
                                palette={palette}
                                idPrefix="modal_main"
                            />
                            <p className="text-[11px]" style={{ color: palette.muted }}>Toque na metade esquerda ou direita de cada estrela (ex.: 3,5 ou 4,5).</p>
                            {erroAvaliar && <p className="text-xs font-bold" role="alert" style={{ color: palette.danger }}>{erroAvaliar}</p>}
                        </div>

                        {/* Voltaria? / Assistiria de novo? / Leria de novo? / Jogaria de novo? */}
                        <div className="space-y-2">
                            <p className="text-sm font-bold">
                                {perguntaRepetir(tipoAtual)}
                                <span className="text-xs font-normal ml-1" style={{ color: palette.muted }}>(opcional)</span>
                            </p>
                            <div className="grid grid-cols-3 gap-2" role="radiogroup">
                                {[
                                    ['voltaria', 'Sim'],
                                    ['talvez', 'Talvez'],
                                    ['nao_voltaria', 'Não']
                                ].map(([val, lbl]) => {
                                    const ativo = formAvaliar.veredito === val;
                                    return (
                                        <button
                                            key={val}
                                            type="button"
                                            role="radio"
                                            aria-checked={ativo}
                                            onClick={() => setFormAvaliar((p) => ({ ...p, veredito: p.veredito === val ? '' : val }))}
                                            className="lazer-btn min-h-[46px] text-sm"
                                            style={{
                                                background: ativo ? palette.accent : palette.chipBg,
                                                color: ativo ? palette.accentInk : palette.chipInk
                                            }}
                                        >
                                            {lbl}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Comentário opcional */}
                        <div className="space-y-1.5">
                            <label htmlFor="avaliar-comentario" className="text-sm font-bold block">
                                Comentário <span className="text-xs font-normal" style={{ color: palette.muted }}>(opcional)</span>
                            </label>
                            <textarea
                                id="avaliar-comentario"
                                name="avaliarComentario"
                                rows="2"
                                value={formAvaliar.comentario}
                                onChange={(e) => setFormAvaliar((p) => ({ ...p, comentario: e.target.value }))}
                                placeholder="O que mais curtiu ou vale lembrar na próxima vez?"
                                className="w-full p-3 text-sm rounded-xl resize-none"
                            />
                        </div>

                        {/* Custo por pessoa & Data (visíveis sem abrir Mais detalhes) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="space-y-1">
                                <label htmlFor="avaliar-custo" className="text-xs font-bold block">Custo por pessoa (R$, opcional)</label>
                                <input
                                    id="avaliar-custo"
                                    name="custoPorPessoa"
                                    type="text"
                                    inputMode="decimal"
                                    value={formAvaliar.custo_por_pessoa}
                                    onChange={(e) => { setFormAvaliar((p) => ({ ...p, custo_por_pessoa: e.target.value })); setErroAvaliar(''); }}
                                    placeholder="Ex.: 45,50"
                                    className="w-full min-h-[44px] px-3 text-sm rounded-xl tabular-nums"
                                />
                            </div>
                            <div className="space-y-1">
                                <label htmlFor="avaliar-data" className="text-xs font-bold block">Data (opcional)</label>
                                <input
                                    id="avaliar-data"
                                    name="avaliarData"
                                    type="date"
                                    value={formAvaliar.data}
                                    onChange={(e) => setFormAvaliar((p) => ({ ...p, data: e.target.value }))}
                                    className="w-full min-h-[44px] px-3 text-sm rounded-xl"
                                />
                            </div>
                        </div>

                        {/* Mais detalhes (recolhido por padrão) */}
                        <div className="lazer-card-alt overflow-hidden">
                            <button
                                type="button"
                                onClick={() => setDetalhesAvaliarAberto((v) => !v)}
                                aria-expanded={detalhesAvaliarAberto}
                                className="w-full min-h-[48px] px-3.5 flex items-center justify-between gap-2 text-left"
                            >
                                <div>
                                    <p className="text-sm font-bold">Mais detalhes</p>
                                    <p className="text-[11px]" style={{ color: palette.muted }}>
                                        {tipoAtual === 'restaurante'
                                            ? '4 critérios (meia estrela), prato, foto, bairro e faixa de preço'
                                            : tipoAtual === 'role'
                                                ? '4 critérios (meia estrela), local, companhia e categoria'
                                                : '4 critérios (meia estrela), autor/diretor, ano e gênero'}
                                    </p>
                                </div>
                                <Icon name={detalhesAvaliarAberto ? 'chevron-up' : 'chevron-down'} className="w-4 h-4 shrink-0" />
                            </button>

                            {detalhesAvaliarAberto && (
                                <div className="px-3.5 pb-3.5 pt-2 border-t border-black/10 space-y-3 text-xs">
                                    {/* Critérios contextuais com meia estrela */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-bold">Critérios ({TIPOS_AVALIAR_NOVO.find((t) => t.id === tipoAtual)?.label || 'Avaliação'})</span>
                                            <button type="button" onClick={aplicarMedia4Criterios} className="min-h-[36px] px-2 text-[11px] font-bold underline">
                                                Usar média na nota
                                            </button>
                                        </div>
                                        {defsCriterios.map(([k, lbl]) => {
                                            const val = tipoAtual === 'restaurante'
                                                ? Number(formAvaliar[k] || 0)
                                                : Number((formAvaliar.criterios && formAvaliar.criterios[k]) || 0);
                                            const atualizar = (novaNota) => {
                                                if (tipoAtual === 'restaurante') {
                                                    setFormAvaliar((p) => ({ ...p, [k]: novaNota }));
                                                } else {
                                                    setFormAvaliar((p) => ({ ...p, criterios: { ...(p.criterios || {}), [k]: novaNota } }));
                                                }
                                            };
                                            return (
                                                <div key={k} className="flex items-center justify-between gap-2 flex-wrap">
                                                    <div className="min-w-0">
                                                        <span className="font-semibold block">{lbl}</span>
                                                        {val > 0 && <span className="text-[11px] tabular-nums" style={{ color: palette.muted }}>{formatarNotaBR(val)}</span>}
                                                    </div>
                                                    <EstrelasMeiaInput valor={val} onChange={atualizar} palette={palette} idPrefix={`crit_${tipoAtual}_${k}`} compacto={true} />
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {tipoAtual === 'restaurante' && (
                                        <>
                                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/10">
                                                <input id="avaliar-bairro" name="avaliarBairro" type="text" placeholder="Bairro" value={formAvaliar.bairro} onChange={(e) => setFormAvaliar((p) => ({ ...p, bairro: e.target.value }))} className="min-h-[44px] px-3 rounded-xl" />
                                                <select id="avaliar-cat-rest" name="avaliarCatRest" value={formAvaliar.categoria} onChange={(e) => setFormAvaliar((p) => ({ ...p, categoria: e.target.value }))} className="min-h-[44px] px-3 rounded-xl font-semibold">
                                                    {CATEGORIAS_RESTAURANTE.map((c) => <option key={c} value={c}>{c}</option>)}
                                                </select>
                                                <input id="avaliar-prato" name="avaliarPrato" type="text" placeholder="Prato pedido" value={formAvaliar.prato_pedido} onChange={(e) => setFormAvaliar((p) => ({ ...p, prato_pedido: e.target.value }))} className="min-h-[44px] px-3 rounded-xl" />
                                                <select id="avaliar-faixa" name="avaliarFaixa" value={formAvaliar.faixa_preco} onChange={(e) => setFormAvaliar((p) => ({ ...p, faixa_preco: e.target.value }))} className="min-h-[44px] px-3 rounded-xl font-semibold">
                                                    <option value="$">$ (Econômico)</option>
                                                    <option value="$$">$$ (Médio)</option>
                                                    <option value="$$$">$$$ (Especial)</option>
                                                </select>
                                            </div>
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <label className="lazer-btn min-h-[44px] px-3 cursor-pointer flex items-center gap-1.5" style={{ background: palette.secondary, color: palette.secondaryInk }}>
                                                    <Icon name="camera" className="w-4 h-4" />
                                                    <span>{formAvaliar.foto_prato ? 'Trocar foto' : 'Foto do prato'}</span>
                                                    <input type="file" accept="image/*" onChange={handleUploadFotoAvaliar} className="hidden" />
                                                </label>
                                                {formAvaliar.foto_prato && <img src={formAvaliar.foto_prato} alt="Preview" className="w-12 h-12 object-cover rounded border" style={{ borderColor: palette.stroke }} />}
                                            </div>
                                            <label className="flex items-center gap-2 font-semibold cursor-pointer min-h-[44px]">
                                                <input type="checkbox" checked={formAvaliar.contar_role} onChange={(e) => setFormAvaliar((p) => ({ ...p, contar_role: e.target.checked }))} className="w-4 h-4" />
                                                <span>Contar +1 na meta de rolês do mês</span>
                                            </label>
                                        </>
                                    )}

                                    {tipoAtual !== 'restaurante' && tipoAtual !== 'role' && (
                                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/10">
                                            <input id="avaliar-autor" name="avaliarAutor" type="text" placeholder="Autor / diretor" value={formAvaliar.autor_diretor} onChange={(e) => setFormAvaliar((p) => ({ ...p, autor_diretor: e.target.value }))} className="col-span-2 min-h-[44px] px-3 rounded-xl" />
                                            <input id="avaliar-ano" name="avaliarAno" type="text" placeholder="Ano" value={formAvaliar.ano} onChange={(e) => setFormAvaliar((p) => ({ ...p, ano: e.target.value }))} className="min-h-[44px] px-3 rounded-xl" />
                                            <input id="avaliar-genero" name="avaliarGenero" type="text" placeholder="Gênero" value={formAvaliar.genero} onChange={(e) => setFormAvaliar((p) => ({ ...p, genero: e.target.value }))} className="min-h-[44px] px-3 rounded-xl" />
                                            {tipoAtual === 'jogo' && (
                                                <input id="avaliar-partidas" name="avaliarPartidas" type="number" min="0" placeholder="Partidas" value={formAvaliar.partidas} onChange={(e) => setFormAvaliar((p) => ({ ...p, partidas: e.target.value }))} className="col-span-2 min-h-[44px] px-3 rounded-xl" />
                                            )}
                                        </div>
                                    )}

                                    {tipoAtual === 'role' && (
                                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/10">
                                            <input id="avaliar-local" name="avaliarLocal" type="text" placeholder="Local" value={formAvaliar.local} onChange={(e) => setFormAvaliar((p) => ({ ...p, local: e.target.value }))} className="min-h-[44px] px-3 rounded-xl" />
                                            <input id="avaliar-comquem" name="avaliarComQuem" type="text" placeholder="Com quem" value={formAvaliar.com_quem} onChange={(e) => setFormAvaliar((p) => ({ ...p, com_quem: e.target.value }))} className="min-h-[44px] px-3 rounded-xl" />
                                            <select id="avaliar-cat-role" name="avaliarCatRole" value={formAvaliar.categoria_role} onChange={(e) => setFormAvaliar((p) => ({ ...p, categoria_role: e.target.value }))} className="col-span-2 min-h-[44px] px-3 rounded-xl font-semibold">
                                                {CATEGORIAS_ROLE.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                                            </select>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="lazer-btn w-full min-h-[48px] text-sm font-bold"
                            style={{ background: palette.accent, color: palette.accentInk }}
                        >
                            Salvar avaliação
                        </button>
                    </form>
                </div>
                );
            })()}

            {modalRest && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setModalRest(null)}>
                    <form onSubmit={salvarModalRest} onClick={(e) => e.stopPropagation()} className="lazer-modal w-full max-w-lg p-5 space-y-3 my-auto">
                        <div className="flex items-center justify-between">
                            <h3 className="lazer-title text-xl">{formRest.status === 'wishlist' ? 'Restaurante (Quero ir)' : 'Avaliar restaurante'}</h3>
                            <button type="button" onClick={() => setModalRest(null)} className="min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Fechar"><Icon name="x" className="w-4 h-4" /></button>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                            <input type="text" required placeholder="Nome do restaurante" value={formRest.nome} onChange={(e) => setFormRest((p) => ({ ...p, nome: e.target.value }))} className="col-span-2 min-h-[44px] px-3 text-sm font-bold rounded-xl" />
                            <input type="text" placeholder="Bairro" value={formRest.bairro} onChange={(e) => setFormRest((p) => ({ ...p, bairro: e.target.value }))} className="min-h-[44px] px-3 font-bold rounded-xl" />
                            <select value={formRest.categoria} onChange={(e) => setFormRest((p) => ({ ...p, categoria: e.target.value }))} className="min-h-[44px] px-3 font-bold rounded-xl">
                                {CATEGORIAS_RESTAURANTE.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <select value={formRest.faixa_preco} onChange={(e) => setFormRest((p) => ({ ...p, faixa_preco: e.target.value }))} className="min-h-[44px] px-3 font-bold rounded-xl">
                                <option value="$">$ (Econômico)</option>
                                <option value="$$">$$ (Médio)</option>
                                <option value="$$$">$$$ (Especial)</option>
                            </select>
                            <select value={formRest.status} onChange={(e) => setFormRest((p) => ({ ...p, status: e.target.value }))} className="min-h-[44px] px-3 font-bold rounded-xl">
                                <option value="avaliado">Já fui (Avaliado)</option>
                                <option value="wishlist">Quero ir</option>
                            </select>
                        </div>

                        {formRest.status === 'avaliado' && (
                            <div className="space-y-3 pt-1">
                                <input type="text" placeholder="Prato pedido" value={formRest.prato_pedido} onChange={(e) => setFormRest((p) => ({ ...p, prato_pedido: e.target.value }))} className="w-full min-h-[44px] px-3 text-xs font-bold rounded-xl" />
                                <input id="rest-custo" name="restCustoPorPessoa" type="text" inputMode="decimal" placeholder="Custo por pessoa (R$, opcional — ex.: 45,50)" value={formRest.custo_por_pessoa} onChange={(e) => setFormRest((p) => ({ ...p, custo_por_pessoa: e.target.value }))} className="w-full min-h-[44px] px-3 text-xs font-semibold rounded-xl tabular-nums" />
                                <div className="lazer-card-alt p-3 space-y-2 text-xs font-bold">
                                    {[
                                        ['nota_comida', 'Comida'],
                                        ['nota_atendimento', 'Atendimento'],
                                        ['nota_ambiente', 'Ambiente'],
                                        ['nota_custo', 'Custo-benefício']
                                    ].map(([k, lbl]) => (
                                        <div key={k} className="flex items-center justify-between gap-2">
                                            <span>{lbl}</span>
                                            <EstrelasMeiaInput valor={formRest[k]} onChange={(v) => setFormRest((p) => ({ ...p, [k]: v }))} palette={palette} idPrefix={`rest_${k}`} compacto={true} />
                                        </div>
                                    ))}
                                </div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <label className="lazer-btn min-h-[44px] px-3 text-xs cursor-pointer flex items-center gap-1.5" style={{ background: palette.secondary, color: palette.secondaryInk }}>
                                        <Icon name="camera" className="w-4 h-4" />
                                        <span>{formRest.foto_prato ? 'Trocar foto' : 'Foto do prato'}</span>
                                        <input type="file" accept="image/*" onChange={handleUploadFotoPrato} className="hidden" />
                                    </label>
                                    {formRest.foto_prato && <img src={formRest.foto_prato} alt="Preview" className="w-12 h-12 object-cover rounded border" style={{ borderColor: palette.stroke }} />}
                                    <select value={formRest.veredito} onChange={(e) => setFormRest((p) => ({ ...p, veredito: e.target.value }))} className="min-h-[44px] px-3 text-xs font-bold flex-1 rounded-xl">
                                        <option value="voltaria">Voltaria com certeza</option>
                                        <option value="talvez">Talvez voltaria</option>
                                        <option value="nao_voltaria">Não voltaria</option>
                                    </select>
                                </div>
                                <input type="text" placeholder="Comentário / dica (opcional)" value={formRest.dica_proxima} onChange={(e) => setFormRest((p) => ({ ...p, dica_proxima: e.target.value }))} className="w-full min-h-[44px] px-3 text-xs font-semibold rounded-xl" />
                                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer min-h-[44px]">
                                    <input type="checkbox" checked={formRest.contar_role} onChange={(e) => setFormRest((p) => ({ ...p, contar_role: e.target.checked }))} className="w-4 h-4" />
                                    <span>Contar +1 na meta de rolês do mês</span>
                                </label>
                            </div>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setModalRest(null)} className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.chipBg, color: palette.chipInk }}>Cancelar</button>
                            <button type="submit" className="lazer-btn min-h-[44px] px-4 text-xs" style={{ background: palette.ok, color: palette.okInk }}>Salvar</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

window.ModuloLazer = ModuloLazer;

})();
