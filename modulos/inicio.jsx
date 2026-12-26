(function () {
    const { useState, useEffect, useMemo } = React;
    const { CB, Icon, fmtLocal, hojeISO, dinheiro, calcularDiasParaVencer } = window;

    // ==================== PALETAS & ARTES ====================
    const INICIO_THEMES = {
        padrao: {
            isComic: false,
            isAventura: false,
            anelRotina: 'var(--primary)',
            anelEstudos: '#0369a1',
            anelTreinos: '#15803d',
            trilho: '#e2e8f0',
            ok: '#047857',
            okBg: '#ecfdf5',
            warn: '#b45309',
            warnBg: '#fffbeb',
            danger: '#be123c',
            dangerBg: '#fff1f2',
            accent: 'var(--primary)',
            accentInk: '#ffffff',
            lime: 'var(--primary)',
            limeInk: '#ffffff',
            finFixos: 'var(--primary)',
            finVar: '#d97706',
            finMerc: '#0369a1',
            finLivre: '#15803d',
            muted: '#64748b',
            ink: '#0f172a',
            stroke: 'transparent'
        },
        comic: {
            isComic: true,
            isAventura: false,
            anelRotina: '#F5B800',
            anelEstudos: '#00D8FF',
            anelTreinos: '#4ADE80',
            trilho: 'rgba(244, 241, 232, 0.14)',
            ok: '#4ADE80',
            okBg: '#141619',
            warn: '#F5B800',
            warnBg: '#141619',
            danger: '#FF4D2E',
            dangerBg: '#141619',
            accent: '#F5B800',
            accentInk: '#141619',
            lime: '#F5B800',
            limeInk: '#141619',
            finFixos: '#00D8FF',
            finVar: '#FF4D2E',
            finMerc: '#C084FC',
            finLivre: '#4ADE80',
            muted: '#A6ADBA',
            ink: '#F4F1E8',
            stroke: '#08090B'
        },
        aventura: {
            isComic: false,
            isAventura: true,
            anelRotina: '#29A8DF',
            anelEstudos: '#FF7EB6',
            anelTreinos: '#6BCB77',
            trilho: 'rgba(31, 58, 95, 0.13)',
            ok: '#2F855A',
            okBg: '#C4ECD6',
            warn: '#B7791F',
            warnBg: '#FFF2B8',
            danger: '#C53030',
            dangerBg: '#FFE4E6',
            accent: '#29A8DF',
            accentInk: '#FFFDF5',
            lime: '#F7C631',
            limeInk: '#1F3A5F',
            finFixos: '#29A8DF',
            finVar: '#FF8F85',
            finMerc: '#CDBCF5',
            finLivre: '#6BCB77',
            muted: '#4A6384',
            ink: '#1F3A5F',
            stroke: '#1F3A5F'
        },
        gumball: {
            isComic: false,
            isAventura: false,
            isGumball: true,
            anelRotina: '#00A8E8',
            anelEstudos: '#6366F1',
            anelTreinos: '#22C55E',
            trilho: 'rgba(20, 27, 45, 0.12)',
            ok: '#15803D',
            okBg: '#DCFCE7',
            warn: '#C2410C',
            warnBg: '#FEF3C7',
            danger: '#DC2626',
            dangerBg: '#FEE2E2',
            accent: '#00A8E8',
            accentInk: '#FFFFFF',
            lime: '#FFD60A',
            limeInk: '#141B2D',
            finFixos: '#00A8E8',
            finVar: '#FF7A00',
            finMerc: '#FF5C8D',
            finLivre: '#22C55E',
            muted: '#475569',
            ink: '#141B2D',
            stroke: '#141B2D'
        }
    };

    const ARTES_INICIO = {
        padrao: {
            hero: 'art/central.jpg',
            rotina: 'art/rotina.jpg',
            financas: 'art/financas.jpg',
            estudos: 'art/estudos.jpg',
            treinos: 'art/treinos.jpg',
            dieta: 'art/mascote-dieta.png',
            compras: 'art/compras.jpg',
            casa: 'art/casa.jpg',
            lazer: 'art/lazer.jpg'
        },
        comic: {
            hero: 'art/central.jpg',
            rotina: 'art/rotina.jpg',
            financas: 'art/financas.jpg',
            estudos: 'art/estudos.jpg',
            treinos: 'art/treinos.jpg',
            dieta: 'art/mascote-dieta.png',
            compras: 'art/compras.jpg',
            casa: 'art/casa.jpg',
            lazer: 'art/lazer.jpg'
        },
        aventura: {
            hero: 'art/aventura/mascote.jpg',
            rotina: 'art/aventura/rotina.jpg',
            financas: 'art/aventura/financas.jpg',
            estudos: 'art/aventura/estudos.jpg',
            treinos: 'art/aventura/treinos.jpg',
            dieta: 'art/mascote-dieta.png',
            compras: 'art/aventura/compras.jpg',
            casa: 'art/aventura/casa.jpg',
            lazer: 'art/aventura/lazer.jpg'
        },
        gumball: {
            hero: 'art/gumball/mascote.jpg',
            rotina: 'art/gumball/rotina.jpg',
            financas: 'art/gumball/financas.jpg',
            estudos: 'art/gumball/estudos.jpg',
            treinos: 'art/gumball/treinos.jpg',
            dieta: 'art/mascote-dieta.png',
            compras: 'art/gumball/compras.jpg',
            casa: 'art/gumball/casa.jpg',
            lazer: 'art/gumball/lazer.jpg'
        }
    };

    const ORDEM_PADRAO = ['rotina', 'financas', 'estudos', 'treinos', 'dieta', 'compras', 'casa', 'lazer'];

    // ==================== HELPERS DE DATA & FORMATO ====================
    const parseISO = (iso) => {
        if (!iso) return null;
        const p = String(iso).slice(0, 10).split('-').map(Number);
        if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
        return new Date(p[0], p[1] - 1, p[2]);
    };

    const somarDiasISO = (iso, dias) => {
        const d = parseISO(iso) || new Date();
        d.setDate(d.getDate() + Number(dias || 0));
        return fmtLocal(d);
    };

    const inicioSemanaSeg = (iso) => {
        const d = parseISO(iso || hojeISO()) || new Date();
        const dow = d.getDay();
        const diff = dow === 0 ? -6 : 1 - dow;
        d.setDate(d.getDate() + diff);
        return fmtLocal(d);
    };

    const chaveMes = (iso) => (iso || hojeISO()).slice(0, 7);

    const formatarDataCurtaBR = (iso) => {
        const d = parseISO(iso);
        if (!d) return '—';
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    const formatarMinutos = (min) => {
        const m = Math.max(0, Math.round(Number(min) || 0));
        const h = Math.floor(m / 60);
        const r = m % 60;
        if (h === 0) return `${r}m`;
        if (r === 0) return `${h}h`;
        return `${h}h ${r}m`;
    };

    const saudacaoPorHora = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Bom dia';
        if (h < 18) return 'Boa tarde';
        return 'Boa noite';
    };

    const formatarDataExtenso = () => {
        try {
            return new Date().toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long'
            });
        } catch (e) {
            return hojeISO();
        }
    };

    const diasParaAniversario = (mmdd) => {
        if (!mmdd) return null;
        const m = String(mmdd).trim().match(/^(\d{1,2})[\/\-](\d{1,2})$/);
        if (!m) return null;
        const p1 = Number(m[1]), p2 = Number(m[2]);
        const mes = p1 > 12 ? p2 : (p2 > 12 ? p1 : p1);
        const dia = p1 > 12 ? p1 : (p2 > 12 ? p2 : p2);
        if (!mes || !dia || mes > 12 || dia > 31) return null;
        const agora = new Date();
        const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
        let alvo = new Date(hoje.getFullYear(), mes - 1, dia);
        if (alvo < hoje) alvo = new Date(hoje.getFullYear() + 1, mes - 1, dia);
        return Math.round((alvo - hoje) / 86400000);
    };

    // ==================== VISUALIZAÇÕES DOS MOSAICOS ====================
    const LETRAS_SEMANA = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

    // Barra dividida em partes proporcionais (gastos, estoque, tarefas)
    function BarraPartes({ partes, palette, rotulo }) {
        const total = partes.reduce((acc, p) => acc + Math.max(0, p.valor), 0);
        const visiveis = partes.filter((p) => p.valor > 0);
        return (
            <div>
                <div className="inicio-barra" role="img" aria-label={rotulo} style={{ background: palette.trilho }}>
                    {total > 0 && visiveis.map((p) => (
                        <span key={p.id} title={p.nome} style={{ width: `${(p.valor / total) * 100}%`, background: p.cor }} />
                    ))}
                </div>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-1.5 text-[10px]" style={{ color: palette.muted }}>
                    {visiveis.map((p) => (
                        <span key={p.id} className="flex items-center gap-1">
                            <i className="w-2 h-2 rounded-full shrink-0" style={{ background: p.cor }} />{p.curto}
                        </span>
                    ))}
                </div>
            </div>
        );
    }

    // Um bloco por tarefa (até 12; acima disso, proporcional)
    function Blocos({ feitos, total, cor, palette }) {
        const n = Math.min(12, Math.max(1, total));
        const cheios = total > 0 ? Math.round((feitos / total) * n) : 0;
        return (
            <div className="flex gap-[3px] h-3" role="img" aria-label={`${feitos} de ${total} concluídos`}>
                {Array.from({ length: n }, (_, i) => (
                    <span key={i} className="flex-1 rounded-[3px]" style={{ background: i < cheios ? cor : palette.trilho }} />
                ))}
            </div>
        );
    }

    function BarrasSemana({ valores, hojeIdx, cor, palette }) {
        const max = Math.max(1, ...valores);
        return (
            <div className="flex items-end gap-1" role="img" aria-label="Minutos estudados em cada dia desta semana">
                {valores.map((v, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1" title={formatarMinutos(v)}>
                        <div className="w-full h-8 flex items-end rounded-[4px] overflow-hidden" style={{ background: palette.trilho }}>
                            <span className="w-full" style={{ height: v > 0 ? `${Math.max(12, (v / max) * 100)}%` : 0, background: cor }} />
                        </div>
                        <span className="text-[9px] leading-none" style={{ color: i === hojeIdx ? palette.ink : palette.muted, fontWeight: i === hojeIdx ? 800 : 500 }}>{LETRAS_SEMANA[i]}</span>
                    </div>
                ))}
            </div>
        );
    }

    function DiasSemana({ marcados, hojeIdx, cor, palette }) {
        return (
            <div className="flex justify-between gap-0.5" role="img" aria-label={`${marcados.filter(Boolean).length} dias com treino nesta semana`}>
                {marcados.map((m, i) => (
                    <span
                        key={i}
                        className="flex-1 max-w-[30px] aspect-square rounded-full flex items-center justify-center text-[9px] font-bold"
                        style={{
                            background: m ? cor : palette.trilho,
                            color: m ? '#fff' : palette.muted,
                            outline: i === hojeIdx ? `2px solid ${cor}` : 'none',
                            outlineOffset: 1
                        }}
                    >
                        {LETRAS_SEMANA[i]}
                    </span>
                ))}
            </div>
        );
    }

    function Medidor({ icone, nome, pct, texto, cor, palette }) {
        return (
            <div title={`${nome}: ${texto}`}>
                <div className="flex justify-between items-center gap-1 text-[10px] mb-0.5" style={{ color: palette.muted }}>
                    <span className="flex items-center gap-1"><Icon name={icone} className="w-3 h-3" />{nome}</span>
                    <span className="tabular-nums whitespace-nowrap">{texto}</span>
                </div>
                <div className="inicio-barra" style={{ background: palette.trilho }}>
                    <span style={{ width: `${Math.min(100, pct)}%`, background: cor }} />
                </div>
            </div>
        );
    }

    function CalendarioMes({ marcados, diasNoMes, diaHoje, cor, palette }) {
        return (
            <div className="inicio-mes" role="img" aria-label={`${marcados.size} dias de jogo neste mês`}>
                {Array.from({ length: diasNoMes }, (_, i) => (
                    <span
                        key={i}
                        style={{
                            background: marcados.has(i + 1) ? cor : palette.trilho,
                            outline: i + 1 === diaHoje ? `1.5px solid ${palette.ink}` : 'none'
                        }}
                    />
                ))}
            </div>
        );
    }

    // ==================== MÓDULO PRINCIPAL ====================
    function ModuloInicio({
        user,
        temaAtivo = 'padrao',
        casaAtiva = null,
        membrosCasa = [],
        mostrarToast,
        executar,
        sair,
        onAbrirModulo,
        timerEstudo,
        descansoTreino,
        pwaMode = null,
        onInstalarApp = null
    }) {
        const uid = user && user.uid;
        const emailLower = ((user && user.email) || '').toLowerCase().trim();
        const membro = useMemo(() => {
            const achado = Array.isArray(membrosCasa) ? membrosCasa.find((m) => m.id === uid) : null;
            if (achado) return achado;
            return {
                id: uid || 'local',
                nome: (user && user.displayName) ? user.displayName.split(' ')[0] : (emailLower ? emailLower.split('@')[0] : 'Você')
            };
        }, [membrosCasa, uid, user && user.displayName, emailLower]);
        const escopoPessoal = useMemo(() => (uid ? { escopo: 'pessoal', uid } : null), [uid]);
        const palette = INICIO_THEMES[temaAtivo] || INICIO_THEMES.padrao;
        const artes = ARTES_INICIO[temaAtivo] || ARTES_INICIO.padrao;

        // UI
        const [periodo, setPeriodo] = useState('hoje'); // 'hoje' | 'semana' | 'mes'
        const [organizando, setOrganizando] = useState(false);
        const [avisoInstallDispensado, setAvisoInstallDispensado] = useState(() => {
            try { return localStorage.getItem('cc2_pwa_banner_dismissed') === '1'; } catch (e) { return false; }
        });
        const dispensarAvisoInstall = () => {
            setAvisoInstallDispensado(true);
            try { localStorage.setItem('cc2_pwa_banner_dismissed', '1'); } catch (e) {}
        };
        const [ordemCards, setOrdemCards] = useState(() => {
            if (!uid) return ORDEM_PADRAO;
            try {
                const salvo = JSON.parse(localStorage.getItem(`cc2_inicio_ordem_${uid}`) || 'null');
                if (Array.isArray(salvo) && ORDEM_PADRAO.every((k) => salvo.includes(k))) {
                    return salvo;
                }
            } catch (e) {}
            return ORDEM_PADRAO;
        });

        // Mini-modais de ação rápida
        const [modalRapido, setModalRapido] = useState(null); // null | 'gasto' | 'compra' | 'tarefa'
        const [gastoValor, setGastoValor] = useState('');
        const [gastoCat, setGastoCat] = useState('delivery');
        const [gastoDesc, setGastoDesc] = useState('');
        const [compraNome, setCompraNome] = useState('');
        const [compraQtd, setCompraQtd] = useState('1');
        const [tarefaTitulo, setTarefaTitulo] = useState('');
        const [tarefaDuracao, setTarefaDuracao] = useState('30');
        const [tarefaPrio, setTarefaPrio] = useState('media');

        // Dados Firestore
        const [agendaEventos, setAgendaEventos] = useState([]);
        const [rotinaTodo, setRotinaTodo] = useState([]);
        const [estudosConfig, setEstudosConfig] = useState({ meta_semanal_horas: 10 });
        const [estudosSessoes, setEstudosSessoes] = useState([]);
        const [estudosCompromissos, setEstudosCompromissos] = useState([]);
        const [treinosConfig, setTreinosConfig] = useState({ meta_semanal: 4 });
        const [treinosSessoes, setTreinosSessoes] = useState([]);
        const [financasFixos, setFinancasFixos] = useState([]);
        const [financasGanhos, setFinancasGanhos] = useState([]);
        const [financasGastos, setFinancasGastos] = useState([]);
        const [lazerConfig, setLazerConfig] = useState({ metas: { filmes: 4, series: 2, livros: 1, roles: 4, mensagens_semana: 2, gameplay_dias: 8 } });
        const [lazerRoles, setLazerRoles] = useState([]);
        const [lazerMidia, setLazerMidia] = useState([]);
        const [lazerContatos, setLazerContatos] = useState([]);
        const [lazerMensagensLog, setLazerMensagensLog] = useState([]);
        const [lazerGameplay, setLazerGameplay] = useState([]);
        const [dietaConfig, setDietaConfig] = useState({ agua_meta_ml: 2500, kcal_meta: 2000, bonus_treino_ativo: false, bonus_kcal: 300, bonus_agua_ml: 500 });
        const [dietaDias, setDietaDias] = useState([]);

        // Compartilhados (casa)
        const [shoppingList, setShoppingList] = useState([]);
        const [productExpiration, setProductExpiration] = useState([]);
        const [purchases, setPurchases] = useState([]);
        const [casaTarefas, setCasaTarefas] = useState([]);
        const [casaCompras, setCasaCompras] = useState([]);

        useEffect(() => {
            if (!uid) return;
            try {
                const salvo = JSON.parse(localStorage.getItem(`cc2_inicio_ordem_${uid}`) || 'null');
                if (Array.isArray(salvo) && ORDEM_PADRAO.every((k) => salvo.includes(k))) {
                    setOrdemCards(salvo);
                }
            } catch (e) {}
        }, [uid]);

        useEffect(() => {
            if (!uid || !escopoPessoal) return;
            const falhaSilenciosa = () => {};
            const unsubs = [
                // Pessoal
                CB.subscribeCollection('agenda_eventos', (d) => setAgendaEventos(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('rotina_todo', (d) => setRotinaTodo(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('estudos_config', (docs) => {
                    const d = docs.find((x) => x.id === 'principal');
                    if (d) setEstudosConfig(d);
                }, falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('estudos_sessoes', (d) => setEstudosSessoes(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('estudos_compromissos', (d) => setEstudosCompromissos(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('treinos_config', (docs) => {
                    const d = docs.find((x) => x.id === 'meta');
                    if (d) setTreinosConfig(d);
                }, falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('treinos_sessoes', (d) => setTreinosSessoes(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('financas_fixos', (d) => setFinancasFixos(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('financas_ganhos', (d) => setFinancasGanhos(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('financas_gastos', (d) => setFinancasGastos(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('lazer_config', (docs) => {
                    const d = docs.find((x) => x.id === 'principal');
                    if (d) setLazerConfig((prev) => ({ ...prev, ...d, metas: { ...(prev.metas || {}), ...(d.metas || {}) } }));
                }, falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('lazer_roles', (d) => setLazerRoles(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('lazer_midia', (d) => setLazerMidia(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('lazer_contatos', (d) => setLazerContatos(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('lazer_mensagens_log', (d) => setLazerMensagensLog(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('lazer_gameplay', (d) => setLazerGameplay(d), falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('dieta_config', (docs) => {
                    const d = docs.find((x) => x.id === 'principal');
                    if (d) setDietaConfig((prev) => ({ ...prev, ...d }));
                }, falhaSilenciosa, escopoPessoal),
                CB.subscribeCollection('dieta_dias', (d) => setDietaDias(d), falhaSilenciosa, escopoPessoal),

                // Casa (compartilhado)
                CB.subscribeCollection('shopping_list', (d) => setShoppingList(d), falhaSilenciosa),
                CB.subscribeCollection('product_expiration', (d) => setProductExpiration(d), falhaSilenciosa),
                CB.subscribeCollection('purchases', (d) => setPurchases(d), falhaSilenciosa),
                CB.subscribeCollection('casa_tarefas', (d) => setCasaTarefas(d), falhaSilenciosa),
                CB.subscribeCollection('casa_compras', (d) => setCasaCompras(d), falhaSilenciosa)
            ];
            return () => unsubs.forEach((u) => u && u());
        }, [uid, escopoPessoal]);

        // ==================== CÁLCULOS DERIVADOS ====================
        const hoje = hojeISO();
        const inicioSem = inicioSemanaSeg(hoje);
        const fimSem = somarDiasISO(inicioSem, 6);
        const mesAtual = chaveMes(hoje);

        const estaNoPeriodo = (iso) => {
            if (!iso) return false;
            const d = String(iso).slice(0, 10);
            if (periodo === 'hoje') return d === hoje;
            if (periodo === 'semana') return d >= inicioSem && d <= fimSem;
            return d.startsWith(mesAtual);
        };

        const resumo = useMemo(() => {
            // 1. ROTINA
            const evPeriodo = agendaEventos.filter((e) => estaNoPeriodo(e.data) && e.status !== 'pulada');
            const todosSem = rotinaTodo.filter((t) => !t.semana_iso || t.semana_iso === inicioSem);
            const todosPendentes = todosSem.filter((t) => t.status !== 'concluida');
            const todosFeitos = todosSem.filter((t) => t.status === 'concluida');

            const itensTotais = periodo === 'hoje'
                ? evPeriodo.length + (evPeriodo.length === 0 ? todosSem.length : 0)
                : evPeriodo.length + todosSem.length;
            const itensFeitos = periodo === 'hoje'
                ? evPeriodo.filter((e) => e.status === 'concluida').length + (evPeriodo.length === 0 ? todosFeitos.length : 0)
                : evPeriodo.filter((e) => e.status === 'concluida').length + todosFeitos.length;

            const pctRotina = itensTotais > 0 ? Math.round((itensFeitos / itensTotais) * 100) : 100;
            const agoraMin = new Date().getHours() * 60 + new Date().getMinutes();
            const proximoEvHoje = agendaEventos
                .filter((e) => e.data === hoje && e.status !== 'concluida' && e.status !== 'pulada')
                .sort((a, b) => (a.hora_inicio || '99:99').localeCompare(b.hora_inicio || '99:99'))
                .find((e) => {
                    if (!e.hora_inicio) return true;
                    const [hh, mm] = e.hora_inicio.split(':').map(Number);
                    return (hh * 60 + (mm || 0)) >= agoraMin - 30;
                }) || null;

            // 2. ESTUDOS
            const minEstudados = estudosSessoes
                .filter((s) => estaNoPeriodo(s.data))
                .reduce((acc, s) => acc + (Number(s.duracao_min) || 0), 0);
            const metaSemMin = Math.max(60, (Number(estudosConfig && estudosConfig.meta_semanal_horas) || 10) * 60);
            const metaEstudoMin = periodo === 'hoje'
                ? Math.round(metaSemMin / 7)
                : (periodo === 'semana' ? metaSemMin : Math.round(metaSemMin * 4.3));
            const pctEstudos = metaEstudoMin > 0 ? Math.min(100, Math.round((minEstudados / metaEstudoMin) * 100)) : 0;
            const proxCompromisso = [...estudosCompromissos]
                .filter((c) => c.data && c.data >= hoje && !c.concluido)
                .sort((a, b) => a.data.localeCompare(b.data))[0] || null;

            // 3. TREINOS
            const treinosPeriodo = treinosSessoes.filter((s) => {
                const d = (s.data || s.inicio_iso || '').slice(0, 10);
                if (periodo === 'mes') return d.startsWith(mesAtual);
                return d >= inicioSem && d <= fimSem;
            });
            const metaTreinoSem = Math.max(1, Number(treinosConfig && treinosConfig.meta_semanal) || 4);
            const metaTreino = periodo === 'mes' ? metaTreinoSem * 4 : metaTreinoSem;
            const pctTreinos = Math.min(100, Math.round((treinosPeriodo.length / metaTreino) * 100));
            const ultimoTreino = [...treinosSessoes]
                .sort((a, b) => (b.inicio_iso || b.data || '').localeCompare(a.inicio_iso || a.data || ''))[0] || null;
            const diasSemTreinar = ultimoTreino
                ? Math.max(0, -calcularDiasParaVencer((ultimoTreino.data || ultimoTreino.inicio_iso || '').slice(0, 10)))
                : null;

            // 4. FINANÇAS
            const totalGanhos = financasGanhos
                .filter((g) => estaNoPeriodo(g.data || g.id))
                .reduce((acc, g) => acc + (Number(g.valor) || 0), 0);
            const totalVar = financasGastos
                .filter((g) => estaNoPeriodo(g.data))
                .reduce((acc, g) => acc + (Number(g.valor) || 0), 0);
            const totalMercado = purchases
                .filter((p) => estaNoPeriodo(p.purchase_date))
                .reduce((acc, p) => acc + (Number(p.total) || 0), 0);
            const totalFixosMes = financasFixos.reduce((acc, f) => acc + (Number(f.valor) || 0), 0);
            const fixosConsiderados = periodo === 'mes' ? totalFixosMes : (periodo === 'semana' ? totalFixosMes / 4 : 0);
            const totalGasto = totalVar + totalMercado + fixosConsiderados;
            const saldoLivre = Math.max(0, totalGanhos - totalGasto);
            const diaHojeNum = new Date().getDate();
            const fixosPendentes = financasFixos
                .filter((f) => !(f.pagos_meses && f.pagos_meses[mesAtual]))
                .sort((a, b) => Number(a.dia_vencimento || 99) - Number(b.dia_vencimento || 99));
            const proxFixo = fixosPendentes[0] || null;

            // 5. COMPRAS & ESTOQUE
            const lotesAtivos = productExpiration.filter((l) => Number(l.quantity) > 0);
            const lotesVencendo = lotesAtivos.filter((l) => {
                const dias = calcularDiasParaVencer(l.expiration_date);
                return dias !== null && dias <= 7;
            });
            const pctEstoqueOk = lotesAtivos.length > 0
                ? Math.round(((lotesAtivos.length - lotesVencendo.length) / lotesAtivos.length) * 100)
                : 100;
            const itensListaQtd = shoppingList.filter((i) => !i.purchased).length;

            // 6. CASA
            const tarefasComDias = casaTarefas.map((t) => ({
                ...t,
                dias: calcularDiasParaVencer((t.proxima_data || '').slice(0, 10))
            }));
            const tarefasAtrasadas = tarefasComDias.filter((t) => t.dias !== null && t.dias < 0);
            const pctCasaOk = tarefasComDias.length > 0
                ? Math.round(((tarefasComDias.length - tarefasAtrasadas.length) / tarefasComDias.length) * 100)
                : 100;
            const tarefaMaisUrgente = [...tarefasComDias]
                .sort((a, b) => (a.proxima_data || '9999').localeCompare(b.proxima_data || '9999'))[0] || null;
            const casaComprasPendentes = casaCompras.filter((c) => c.status !== 'comprado').length;

            // 7. LAZER & SOCIAL
            const metasLz = (lazerConfig && lazerConfig.metas) || {};
            const midiasMes = lazerMidia.filter((m) => m.status === 'concluido' && String(m.concluido_em || '').startsWith(mesAtual)).length;
            const rolesMes = lazerRoles.filter((r) => r.status === 'feito' && String(r.data || '').startsWith(mesAtual)).length;
            const gameplayMes = lazerGameplay.filter((g) => String(g.data || '').startsWith(mesAtual)).length;
            const msgsSem = lazerMensagensLog.filter((l) => String(l.data || '') >= inicioSem).length;
            const alvoLazer = (Number(metasLz.roles) || 4) + (Number(metasLz.gameplay_dias) || 8) + (Number(metasLz.filmes) || 4);
            const feitoLazer = rolesMes + gameplayMes + midiasMes;
            const pctLazer = alvoLazer > 0 ? Math.min(100, Math.round((feitoLazer / alvoLazer) * 100)) : 0;

            const proxRole = [...lazerRoles]
                .filter((r) => r.status !== 'feito' && r.data && r.data >= hoje)
                .sort((a, b) => a.data.localeCompare(b.data))[0] || null;
            const midiaEmAndamento = lazerMidia.find((m) => m.status === 'em_andamento') || null;
            const gameplayHojeFeito = lazerGameplay.some((g) => (g.id === hoje || g.data === hoje));

            // SÉRIES PARA AS VISUALIZAÇÕES
            const diasDaSemana = Array.from({ length: 7 }, (_, i) => somarDiasISO(inicioSem, i));
            const minutosPorDia = diasDaSemana.map((dia) => estudosSessoes
                .filter((s) => String(s.data || '').slice(0, 10) === dia)
                .reduce((acc, s) => acc + (Number(s.duracao_min) || 0), 0));
            const treinoPorDia = diasDaSemana.map((dia) => treinosSessoes
                .some((s) => String(s.data || s.inicio_iso || '').slice(0, 10) === dia));
            const casaEmBreve = tarefasComDias.filter((t) => t.dias !== null && t.dias >= 0 && t.dias <= 2).length;
            const diasJogados = new Set(lazerGameplay
                .map((g) => String(g.data || g.id || ''))
                .filter((d) => d.startsWith(mesAtual))
                .map((d) => Number(d.slice(8, 10))));

            // ALERTAS "ATENÇÃO AGORA"
            const alertas = [];
            const vencendoUrg = lotesVencendo.filter((l) => (calcularDiasParaVencer(l.expiration_date) ?? 99) <= 5);
            if (vencendoUrg.length > 0) {
                alertas.push({
                    id: 'alerta_estoque',
                    tipo: 'danger',
                    icone: 'alert-triangle',
                    texto: `${vencendoUrg.length} produto(s) vencendo em breve`,
                    modulo: 'compras',
                    subAba: 'estoque'
                });
            }
            if (proxFixo && Number(proxFixo.dia_vencimento || 99) <= diaHojeNum + 3) {
                alertas.push({
                    id: 'alerta_fixo',
                    tipo: Number(proxFixo.dia_vencimento) < diaHojeNum ? 'danger' : 'warn',
                    icone: 'receipt',
                    texto: `${proxFixo.nome} (dia ${proxFixo.dia_vencimento})`,
                    modulo: 'financas',
                    subAba: 'fixos'
                });
            }
            if (proxCompromisso) {
                const diasComp = calcularDiasParaVencer(proxCompromisso.data);
                if (diasComp !== null && diasComp <= 7) {
                    alertas.push({
                        id: 'alerta_estudo',
                        tipo: diasComp <= 2 ? 'danger' : 'warn',
                        icone: 'graduation-cap',
                        texto: `${proxCompromisso.titulo || proxCompromisso.tipo} (${diasComp === 0 ? 'Hoje' : `em ${diasComp}d`})`,
                        modulo: 'estudos',
                        subAba: 'planejamento'
                    });
                }
            }
            if (tarefasAtrasadas.length > 0) {
                alertas.push({
                    id: 'alerta_casa',
                    tipo: 'warn',
                    icone: 'home',
                    texto: `${tarefasAtrasadas.length} tarefa(s) da casa atrasada(s)`,
                    modulo: 'casa',
                    subAba: 'rotina'
                });
            }
            const anivProx = lazerContatos
                .map((c) => ({ ...c, d: diasParaAniversario(c.aniversario_mmdd) }))
                .find((c) => c.d !== null && c.d <= 7);
            if (anivProx) {
                alertas.push({
                    id: 'alerta_aniv',
                    tipo: 'ok',
                    icone: 'cake',
                    texto: `Aniversário: ${anivProx.nome} (${anivProx.d === 0 ? 'Hoje!' : `em ${anivProx.d}d`})`,
                    modulo: 'lazer',
                    subAba: 'social'
                });
            } else if (proxRole && (calcularDiasParaVencer(proxRole.data) ?? 99) <= 3) {
                alertas.push({
                    id: 'alerta_role',
                    tipo: 'ok',
                    icone: 'sparkles',
                    texto: `Rolê: ${proxRole.titulo}`,
                    modulo: 'lazer',
                    subAba: 'social'
                });
            }

            // --- DIETA & HIDRATAÇÃO (hoje) ---
            const diaDietaHoje = dietaDias.find((d) => d.id === hoje) || { agua: [], refeicoes: [] };
            const dietaTot = window.DietaCore && window.DietaCore.totaisDia
                ? window.DietaCore.totaisDia(diaDietaHoje)
                : {
                    agua: (diaDietaHoje.agua || []).reduce((a, x) => a + Number(x.ml || 0), 0),
                    kcal: (diaDietaHoje.refeicoes || []).reduce((a, r) => a + Number(r.kcal || 0), 0)
                };
            const treinouHojeDieta = treinosSessoes.some((s) => s.data === hoje);
            const bonusDieta = Boolean(dietaConfig.bonus_treino_ativo && treinouHojeDieta);
            const metaAguaHoje = Math.max(1, Number(dietaConfig.agua_meta_ml || 2500) + (bonusDieta ? Number(dietaConfig.bonus_agua_ml || 0) : 0));
            const metaKcalHoje = Math.max(1, Number(dietaConfig.kcal_meta || 2000) + (bonusDieta ? Number(dietaConfig.bonus_kcal || 0) : 0));
            const pctAguaHoje = Math.min(100, Math.round((dietaTot.agua / metaAguaHoje) * 100));
            const pctKcalHoje = Math.min(100, Math.round((dietaTot.kcal / metaKcalHoje) * 100));
            const statusAgua = window.DietaCore && window.DietaCore.calcularStatusLembreteAgua
                ? window.DietaCore.calcularStatusLembreteAgua(diaDietaHoje, dietaConfig, bonusDieta)
                : null;
            if (statusAgua && statusAgua.deveNotificar) {
                alertas.unshift({
                    id: 'alerta_agua',
                    tipo: 'warn',
                    icone: 'droplet',
                    texto: `Beber água: faltam ${statusAgua.faltamMl} ml`,
                    modulo: 'dieta',
                    subAba: 'hoje'
                });
            }

            return {
                rotina: { pct: pctRotina, feitos: itensFeitos, total: itensTotais, proximoEvHoje, todosPendentes },
                estudos: { pct: pctEstudos, minFeitos: minEstudados, metaMin: metaEstudoMin, proxCompromisso },
                treinos: { pct: pctTreinos, feitos: treinosPeriodo.length, meta: metaTreino, ultimoTreino, diasSemTreinar },
                dieta: {
                    agua: Math.round(dietaTot.agua || 0),
                    metaAgua: Math.round(metaAguaHoje),
                    pctAgua: pctAguaHoje,
                    kcal: Math.round(dietaTot.kcal || 0),
                    metaKcal: Math.round(metaKcalHoje),
                    pctKcal: pctKcalHoje,
                    refeicoesQtd: (diaDietaHoje.refeicoes || []).length
                },
                financas: { totalGanhos, totalVar, totalMercado, fixosConsiderados, totalGasto, saldoLivre, proxFixo, fixosPendentesQtd: fixosPendentes.length },
                compras: { pctEstoqueOk, qtdLotes: lotesAtivos.length, vencendoQtd: lotesVencendo.length, itensListaQtd, totalMercado },
                casa: { pctCasaOk, atrasadasQtd: tarefasAtrasadas.length, totalTarefas: tarefasComDias.length, tarefaMaisUrgente, casaComprasPendentes },
                lazer: { pctLazer, rolesMes, gameplayMes, midiasMes, msgsSem, proxRole, midiaEmAndamento, gameplayHojeFeito },
                series: { minutosPorDia, treinoPorDia, casaEmBreve, diasJogados },
                alertas: alertas.slice(0, 6)
            };
        }, [
            periodo, hoje, inicioSem, fimSem, mesAtual,
            agendaEventos, rotinaTodo, estudosSessoes, estudosConfig, estudosCompromissos,
            treinosSessoes, treinosConfig, dietaConfig, dietaDias, financasFixos, financasGanhos, financasGastos, purchases,
            productExpiration, shoppingList, casaTarefas, casaCompras,
            lazerConfig, lazerMidia, lazerRoles, lazerGameplay, lazerMensagensLog, lazerContatos
        ]);

        // ==================== AÇÕES RÁPIDAS ====================
        const moverCardOrdem = (id, dir) => {
            setOrdemCards((prev) => {
                const idx = prev.indexOf(id);
                if (idx < 0) return prev;
                const alvo = idx + dir;
                if (alvo < 0 || alvo >= prev.length) return prev;
                const next = [...prev];
                const tmp = next[idx];
                next[idx] = next[alvo];
                next[alvo] = tmp;
                if (uid) {
                    try { localStorage.setItem(`cc2_inicio_ordem_${uid}`, JSON.stringify(next)); } catch (e) {}
                }
                return next;
            });
        };

        const adicionarAguaRapido = async () => {
            const atual = dietaDias.find((d) => d.id === hoje) || { agua: [], refeicoes: [] };
            const d = new Date();
            const hora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
            const novoReg = { id: `ag_${Date.now()}`, ml: 250, hora, ts: Date.now() };
            await executar(async () => {
                await CB.saveDoc('dieta_dias', hoje, {
                    data: hoje,
                    agua: [...(atual.agua || []), novoReg],
                    refeicoes: atual.refeicoes || [],
                    atualizado_em: new Date().toISOString()
                }, escopoPessoal);
                mostrarToast('💧 +250 ml de água registrado!');
            });
        };

        const concluirPrimeiroTodo = async () => {
            const t = resumo.rotina.todosPendentes[0];
            if (!t) {
                setModalRapido('tarefa');
                return;
            }
            await executar(async () => {
                await CB.saveDoc('rotina_todo', t.id, { status: 'concluida' }, escopoPessoal);
                mostrarToast(`"${t.titulo}" concluída!`);
            }, 'Erro ao concluir tarefa.');
        };

        const concluirTarefaCasaUrgente = async () => {
            const t = resumo.casa.tarefaMaisUrgente;
            if (!t) {
                onAbrirModulo('casa', 'rotina');
                return;
            }
            const freq = Math.max(1, Number(t.frequencia_dias) || 7);
            const proxima = somarDiasISO(hoje, freq);
            const novoResp = t.responsavel_modo === 'rodizio'
                ? window.proximoMembroRodizio(membrosCasa, t.responsavel_atual, membro.id)
                : t.responsavel_atual;
            const hist = [{ data: hoje, por: membro.nome }, ...(Array.isArray(t.historico) ? t.historico : [])].slice(0, 5);

            await executar(async () => {
                await CB.saveDoc('casa_tarefas', t.id, {
                    ...t,
                    ultima_vez_data: hoje,
                    ultima_vez_por: membro.nome,
                    proxima_data: proxima,
                    adiamentos_ciclo: 0,
                    responsavel_atual: novoResp,
                    historico: hist,
                    atualizado_em: Date.now()
                });
                mostrarToast(`"${t.nome}" concluída! Próxima em ${freq}d.`);
            }, 'Erro ao concluir tarefa da Casa.');
        };

        const alternarGameplayHoje = async () => {
            await executar(async () => {
                if (resumo.lazer.gameplayHojeFeito) {
                    await CB.removeDoc('lazer_gameplay', hoje, escopoPessoal);
                    mostrarToast('Gameplay de hoje removida.');
                } else {
                    await CB.saveDoc('lazer_gameplay', hoje, {
                        id: hoje,
                        data: hoje,
                        jogo: (lazerConfig && lazerConfig.jogo_atual) || 'Sessão livre',
                        criado_em: Date.now()
                    }, escopoPessoal);
                    mostrarToast('Gameplay de hoje registrada!');
                }
            }, 'Erro ao registrar gameplay.');
        };

        const salvarGastoRapido = async (e) => {
            e.preventDefault();
            const val = Number(String(gastoValor).replace(',', '.'));
            if (!val || val <= 0) {
                mostrarToast('Informe um valor válido.', 'erro');
                return;
            }
            const id = `gasto_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const ok = await executar(async () => {
                await CB.saveDoc('financas_gastos', id, {
                    id,
                    valor: Number(val.toFixed(2)),
                    categoria: gastoCat,
                    descricao: gastoDesc.trim(),
                    data: hoje,
                    pedidos: 1,
                    criado_em: Date.now()
                }, escopoPessoal);
                mostrarToast(`Gasto de R$ ${dinheiro(val)} lançado!`);
            }, 'Erro ao salvar gasto.');
            if (ok) {
                setGastoValor('');
                setGastoDesc('');
                setModalRapido(null);
            }
        };

        const salvarItemCompraRapido = async (e) => {
            e.preventDefault();
            if (!compraNome.trim()) {
                mostrarToast('Informe o nome do item.', 'erro');
                return;
            }
            const qtd = Math.max(1, Number(compraQtd) || 1);
            const ok = await executar(async () => {
                await CB.saveDoc('shopping_list', `item_${Date.now()}`, {
                    product_id: '',
                    product_name: compraNome.trim(),
                    unit: 'unidade',
                    quantity: qtd,
                    default_price: 0,
                    purchased: false
                });
                mostrarToast(`"${compraNome.trim()}" adicionado à lista!`);
            }, 'Erro ao adicionar item.');
            if (ok) {
                setCompraNome('');
                setCompraQtd('1');
                setModalRapido(null);
            }
        };

        const salvarTarefaRapida = async (e) => {
            e.preventDefault();
            if (!tarefaTitulo.trim()) {
                mostrarToast('Informe o título da tarefa.', 'erro');
                return;
            }
            const id = `todo_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const ok = await executar(async () => {
                await CB.saveDoc('rotina_todo', id, {
                    id,
                    titulo: tarefaTitulo.trim(),
                    semana_iso: inicioSem,
                    duracao_min: Number(tarefaDuracao) || 30,
                    prioridade: tarefaPrio,
                    energia: 'leve',
                    contexto: 'casa',
                    categoria: 'tarefa',
                    status: 'pendente',
                    evento_id: '',
                    criado_em: Date.now()
                }, escopoPessoal);
                mostrarToast('Tarefa adicionada à Rotina!');
            }, 'Erro ao salvar tarefa.');
            if (ok) {
                setTarefaTitulo('');
                setModalRapido(null);
            }
        };

        // ==================== DADOS DOS MOSAICOS ====================
        const usarArteTema = Boolean(palette.isComic || palette.isAventura || palette.isGumball);
        const { rotina, estudos, treinos, dieta, financas, compras, casa, lazer, series, alertas } = resumo;
        const agoraData = new Date();
        const hojeIdx = (agoraData.getDay() + 6) % 7;
        const diasNoMes = new Date(agoraData.getFullYear(), agoraData.getMonth() + 1, 0).getDate();
        const reais = (v) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;
        const ruim = { bg: palette.dangerBg, cor: palette.danger };
        const atencao = { bg: palette.warnBg, cor: palette.warn };
        const bom = { bg: palette.okBg, cor: palette.ok };

        const cardsMap = {
            rotina: {
                nome: 'Rotina', icone: 'calendar',
                badge: rotina.todosPendentes.length > 0 ? { txt: `${rotina.todosPendentes.length} no To-Do`, ...atencao } : { txt: 'Em dia', ...bom },
                numero: rotina.total > 0 ? `${rotina.feitos}/${rotina.total}` : '0',
                legenda: rotina.total > 0 ? (periodo === 'hoje' ? 'feitos hoje' : 'feitos') : 'tarefas',
                visual: <Blocos feitos={rotina.feitos} total={rotina.total} cor={palette.anelRotina} palette={palette} />,
                detalhe: rotina.proximoEvHoje
                    ? `${rotina.proximoEvHoje.hora_inicio || 'Hoje'}: ${rotina.proximoEvHoje.titulo}`
                    : 'Nenhum bloco pendente hoje',
                acao: { label: 'Nova tarefa', icone: 'plus', onClick: () => setModalRapido('tarefa') },
                extra: rotina.todosPendentes.length > 0 ? { label: `Concluir "${rotina.todosPendentes[0].titulo}"`, icone: 'check', onClick: concluirPrimeiroTodo } : null
            },
            financas: {
                nome: 'Finanças', icone: 'wallet',
                badge: financas.fixosPendentesQtd > 0 ? { txt: `${financas.fixosPendentesQtd} a pagar`, ...atencao } : { txt: 'Em dia', ...bom },
                numero: reais(financas.totalGasto),
                legenda: 'gastos',
                visual: <BarraPartes palette={palette} rotulo="Divisão dos gastos e saldo livre" partes={[
                    { id: 'fixos', curto: 'Fixos', nome: `Fixos ${reais(financas.fixosConsiderados)}`, valor: financas.fixosConsiderados, cor: palette.finFixos },
                    { id: 'var', curto: 'Variáveis', nome: `Variáveis ${reais(financas.totalVar)}`, valor: financas.totalVar, cor: palette.finVar },
                    { id: 'merc', curto: 'Mercado', nome: `Mercado ${reais(financas.totalMercado)}`, valor: financas.totalMercado, cor: palette.finMerc },
                    { id: 'livre', curto: 'Livre', nome: `Livre ${reais(financas.saldoLivre)}`, valor: financas.saldoLivre, cor: palette.finLivre }
                ]} />,
                detalhe: financas.proxFixo
                    ? `${financas.proxFixo.nome} vence dia ${financas.proxFixo.dia_vencimento}`
                    : (financas.totalGanhos > 0 ? `${reais(financas.saldoLivre)} livres` : 'Contas fixas em dia'),
                acao: { label: 'Lançar gasto', icone: 'plus', onClick: () => setModalRapido('gasto') }
            },
            estudos: {
                nome: 'Estudos', icone: 'graduation-cap',
                badge: estudos.pct >= 100 ? { txt: 'Meta batida', ...bom } : { txt: `${estudos.pct}% da meta`, ...atencao },
                numero: formatarMinutos(estudos.minFeitos),
                legenda: `de ${formatarMinutos(estudos.metaMin)}`,
                visual: <BarrasSemana valores={series.minutosPorDia} hojeIdx={hojeIdx} cor={palette.anelEstudos} palette={palette} />,
                detalhe: timerEstudo && timerEstudo.rodando
                    ? `Timer ativo: ${timerEstudo.materia_nome || 'Estudo'}`
                    : (estudos.proxCompromisso
                        ? `${estudos.proxCompromisso.titulo || estudos.proxCompromisso.tipo} em ${formatarDataCurtaBR(estudos.proxCompromisso.data)}`
                        : 'Sem provas próximas'),
                acao: { label: 'Estudar', icone: 'play', onClick: () => onAbrirModulo('estudos', 'painel', 'timer') }
            },
            treinos: {
                nome: 'Treinos', icone: 'dumbbell',
                badge: treinos.pct >= 100 ? { txt: 'Meta batida', ...bom } : { txt: `faltam ${treinos.meta - treinos.feitos}`, ...atencao },
                numero: `${treinos.feitos}/${treinos.meta}`,
                legenda: periodo === 'mes' ? 'no mês' : 'na semana',
                visual: <DiasSemana marcados={series.treinoPorDia} hojeIdx={hojeIdx} cor={palette.anelTreinos} palette={palette} />,
                detalhe: treinos.diasSemTreinar === null
                    ? 'Nenhuma sessão registrada'
                    : (treinos.diasSemTreinar === 0 ? 'Treinou hoje' : `Último treino há ${treinos.diasSemTreinar} dia(s)`),
                acao: { label: 'Treinar', icone: 'play', onClick: () => onAbrirModulo('treinos', 'ao_vivo') }
            },
            dieta: {
                nome: 'Dieta', icone: 'utensils',
                badge: dieta.pctAgua >= 100 ? { txt: 'Água em dia', ...bom } : { txt: `${dieta.pctAgua}% da água`, ...atencao },
                numero: `${dieta.kcal}`,
                legenda: 'kcal hoje',
                visual: (
                    <div className="space-y-1.5">
                        <Medidor icone="droplet" nome="Água" pct={dieta.pctAgua} texto={`${dieta.agua}/${dieta.metaAgua}`} cor={palette.anelEstudos} palette={palette} />
                        <Medidor icone="utensils" nome="Kcal" pct={dieta.pctKcal} texto={`${dieta.kcal}/${dieta.metaKcal}`} cor={dieta.kcal > dieta.metaKcal ? palette.danger : palette.anelTreinos} palette={palette} />
                    </div>
                ),
                detalhe: `${dieta.refeicoesQtd} refeição(ões) hoje`,
                acao: { label: '+250 ml', icone: 'droplet', onClick: adicionarAguaRapido },
                extra: { label: 'Abrir cardápio', icone: 'utensils', onClick: () => onAbrirModulo('dieta', 'cardapio') }
            },
            compras: {
                nome: 'Compras', icone: 'shopping-bag',
                badge: compras.vencendoQtd > 0 ? { txt: `${compras.vencendoQtd} vencendo`, ...ruim } : { txt: 'Em dia', ...bom },
                numero: `${compras.itensListaQtd}`,
                legenda: 'na lista',
                visual: <BarraPartes palette={palette} rotulo={`${compras.vencendoQtd} de ${compras.qtdLotes} lotes vencendo`} partes={[
                    { id: 'venc', curto: 'Vencendo', nome: 'Vencendo', valor: compras.vencendoQtd, cor: palette.danger },
                    { id: 'ok', curto: 'Em dia', nome: 'Estoque em dia', valor: compras.qtdLotes - compras.vencendoQtd, cor: palette.ok }
                ]} />,
                detalhe: compras.qtdLotes > 0 ? `${compras.qtdLotes} lote(s) no estoque` : 'Estoque vazio',
                acao: { label: 'Adicionar item', icone: 'plus', onClick: () => setModalRapido('compra') }
            },
            casa: {
                nome: 'Casa', icone: 'home',
                badge: casa.atrasadasQtd > 0 ? { txt: `${casa.atrasadasQtd} atrasada(s)`, ...ruim } : { txt: 'Em dia', ...bom },
                numero: `${casa.totalTarefas - casa.atrasadasQtd}/${casa.totalTarefas}`,
                legenda: 'em dia',
                visual: <BarraPartes palette={palette} rotulo="Tarefas da casa por prazo" partes={[
                    { id: 'atr', curto: 'Atrasadas', nome: 'Atrasadas', valor: casa.atrasadasQtd, cor: palette.danger },
                    { id: 'breve', curto: 'Até 2 dias', nome: 'Vencem em até 2 dias', valor: series.casaEmBreve, cor: palette.warn },
                    { id: 'ok', curto: 'Com folga', nome: 'Com folga', valor: casa.totalTarefas - casa.atrasadasQtd - series.casaEmBreve, cor: palette.ok }
                ]} />,
                detalhe: casa.tarefaMaisUrgente ? `Próxima: ${casa.tarefaMaisUrgente.nome}` : 'Sem tarefas cadastradas',
                acao: casa.tarefaMaisUrgente
                    ? { label: 'Concluir próxima', icone: 'check', onClick: concluirTarefaCasaUrgente }
                    : { label: 'Criar tarefa', icone: 'plus', onClick: concluirTarefaCasaUrgente }
            },
            lazer: {
                nome: 'Lazer & Social', icone: 'sparkles',
                badge: lazer.gameplayHojeFeito ? { txt: 'Jogou hoje', ...bom } : { txt: `${lazer.rolesMes} rolê(s)`, ...atencao },
                numero: `${lazer.gameplayMes}`,
                legenda: 'dias de jogo',
                visual: <CalendarioMes marcados={series.diasJogados} diasNoMes={diasNoMes} diaHoje={agoraData.getDate()} cor={palette.anelEstudos} palette={palette} />,
                detalhe: lazer.proxRole
                    ? `Rolê: ${lazer.proxRole.titulo}`
                    : (lazer.midiaEmAndamento ? `Vendo/lendo: ${lazer.midiaEmAndamento.titulo}` : `${lazer.msgsSem} contato(s) na semana`),
                acao: { label: lazer.gameplayHojeFeito ? 'Jogado' : 'Joguei', icone: lazer.gameplayHojeFeito ? 'check' : 'gamepad-2', onClick: alternarGameplayHoje },
                extra: { label: 'Abrir rolês', icone: 'users', onClick: () => onAbrirModulo('lazer', 'social') }
            }
        };

        const coresAlerta = { danger: ruim, warn: atencao, ok: bom };

        return (
            <div className="inicio-scope inicio-enter max-w-6xl mx-auto px-3 md:px-7 py-4 sm:py-6 space-y-4">
                {pwaMode && !avisoInstallDispensado && (
                    <aside role="region" aria-label="Instalar aplicativo" className="inicio-card px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <img src="./icons/icon-192.png" alt="The One Hub" className="w-8 h-8 rounded-lg border border-slate-200 bg-white shrink-0" />
                            <p className="text-xs font-medium truncate sm:whitespace-normal" style={{ color: palette.ink }}>
                                Instale o <strong>The One Hub</strong> para abrir direto da tela inicial.
                            </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() => onInstalarApp && onInstalarApp()}
                                className="inicio-action-btn destaque px-3 py-1.5 text-xs font-bold whitespace-nowrap"
                            >
                                Instalar
                            </button>
                            <button
                                type="button"
                                onClick={dispensarAvisoInstall}
                                className="w-7 h-7 rounded-lg flex items-center justify-center opacity-60 hover:opacity-100"
                                aria-label="Dispensar aviso de instalação"
                                title="Dispensar"
                            >
                                <Icon name="x" className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </aside>
                )}
                {/* ==================== SAUDAÇÃO + AGORA ==================== */}
                <section className="inicio-hero p-4 sm:p-6 grid gap-4 lg:grid-cols-2 lg:items-center">
                    <div className="min-w-0 space-y-3">
                        <div className="flex items-center gap-3">
                            {usarArteTema && (
                                <div className="inicio-hero-art w-16 h-16 sm:w-20 sm:h-20 shrink-0 overflow-hidden">
                                    <img src={artes.hero} alt="" className="w-full h-full object-cover" />
                                </div>
                            )}
                            <div className="min-w-0 flex-1">
                                <h1 className="inicio-title text-2xl sm:text-[28px] font-bold tracking-tight leading-tight">
                                    {saudacaoPorHora()}, {membro.nome}
                                </h1>
                                <p className="text-xs mt-1" style={{ color: palette.muted }}>
                                    <span className="inline-block first-letter:uppercase">{formatarDataExtenso()}</span>
                                    {casaAtiva && casaAtiva.name ? `, ${casaAtiva.name}` : ''}
                                </p>
                            </div>
                            <button type="button" onClick={sair} className="inicio-btn self-start shrink-0 px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5" title="Sair da conta" aria-label="Sair da conta">
                                <Icon name="log-out" className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div className="inicio-segmented inline-flex p-1 gap-0.5">
                                {[{ id: 'hoje', label: 'Hoje' }, { id: 'semana', label: 'Semana' }, { id: 'mes', label: 'Mês' }].map((p) => (
                                    <button key={p.id} type="button" onClick={() => setPeriodo(p.id)} className={`inicio-seg-btn px-3.5 py-1 text-xs font-semibold ${periodo === p.id ? 'ativo' : ''}`}>
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                            <button type="button" onClick={() => setOrganizando((v) => !v)} className={`inicio-btn px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 ${organizando ? 'ativo' : ''}`} title="Reordenar módulos">
                                <Icon name="sliders" className="w-3.5 h-3.5" />
                                <span>{organizando ? 'Concluir' : 'Organizar'}</span>
                            </button>
                        </div>

                        {(timerEstudo || (descansoTreino && !descansoTreino.notificado)) && (
                            <div className="flex flex-wrap gap-2">
                                {timerEstudo && (
                                    <button type="button" onClick={() => onAbrirModulo('estudos', 'painel')} className="inicio-chip min-h-[34px] px-3 py-1 text-xs font-semibold flex items-center gap-1.5">
                                        <Icon name="clock" className="w-3.5 h-3.5" />
                                        <span>Estudo {timerEstudo.rodando ? 'em andamento' : 'pausado'}: {timerEstudo.materia_nome || 'Geral'}</span>
                                    </button>
                                )}
                                {descansoTreino && !descansoTreino.notificado && (
                                    <button type="button" onClick={() => onAbrirModulo('treinos', 'ao_vivo')} className="inicio-chip min-h-[34px] px-3 py-1 text-xs font-semibold flex items-center gap-1.5">
                                        <Icon name="dumbbell" className="w-3.5 h-3.5" />
                                        <span>Descanso ativo: {descansoTreino.exercicio || 'Treino'}</span>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="min-w-0" aria-label="O que pede atenção agora">
                        <h2 className="inicio-title text-sm font-bold mb-2">Agora</h2>
                        {alertas.length === 0 ? (
                            <p className="text-sm flex items-center gap-2" style={{ color: palette.muted }}>
                                <Icon name="check-circle" className="w-4 h-4 shrink-0" />
                                Nada urgente. Escolha um módulo abaixo.
                            </p>
                        ) : (
                            <ul className="space-y-1.5">
                                {alertas.slice(0, 4).map((al) => (
                                    <li key={al.id}>
                                        <button type="button" onClick={() => onAbrirModulo(al.modulo, al.subAba)} style={{ background: coresAlerta[al.tipo].bg, color: coresAlerta[al.tipo].cor }} className="inicio-alert-pill w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-left">
                                            <Icon name={al.icone} className="w-4 h-4 shrink-0" />
                                            <span className="flex-1 min-w-0 truncate">{al.texto}</span>
                                            <Icon name="chevron-right" className="w-3.5 h-3.5 opacity-60 shrink-0" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>

                {/* ==================== MOSAICO DOS 8 MÓDULOS ==================== */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {ordemCards.map((id, idx) => {
                        const card = cardsMap[id];
                        if (!card) return null;
                        const abrir = () => !organizando && onAbrirModulo(id);
                        return (
                            <article key={id} onClick={abrir} className="inicio-card overflow-hidden flex flex-col cursor-pointer min-w-0">
                                <div className={`relative h-24 sm:h-32 overflow-hidden ${id === 'dieta' ? 'bg-gradient-to-br from-emerald-100 to-lime-200' : ''}`}>
                                    <img src={artes[id]} alt="" loading="lazy" className={`w-full h-full ${id === 'dieta' ? 'object-contain pt-1 pb-4' : 'object-cover'}`} />
                                    <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0) 35%, rgba(15,23,42,0.85) 100%)' }} />
                                    <span style={{ background: card.badge.bg, color: card.badge.cor }} className="inicio-badge absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 whitespace-nowrap">
                                        {card.badge.txt}
                                    </span>
                                    <button type="button" onClick={(e) => { e.stopPropagation(); abrir(); }} className="absolute bottom-0 inset-x-0 px-3 pb-2 flex items-center gap-1.5 text-white text-left" aria-label={`Abrir ${card.nome}`}>
                                        <Icon name={card.icone} className="w-4 h-4 shrink-0" />
                                        <span className="inicio-nome font-bold text-[15px] sm:text-lg truncate">{card.nome}</span>
                                    </button>
                                </div>

                                <div className="p-3 flex-1 flex flex-col gap-2">
                                    <p className="flex items-baseline gap-1.5 flex-wrap leading-none">
                                        <span className="text-xl sm:text-2xl font-extrabold tabular-nums" style={{ color: palette.ink }}>{card.numero}</span>
                                        <span className="text-[11px]" style={{ color: palette.muted }}>{card.legenda}</span>
                                    </p>
                                    <div className="min-h-[52px] flex flex-col justify-center">{card.visual}</div>
                                    <p className="text-[11px] leading-snug line-clamp-2" style={{ color: palette.muted }}>{card.detalhe}</p>

                                    <div className="mt-auto flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                                        {organizando ? (
                                            [{ dir: -1, icone: 'chevron-left', nome: 'Mover antes', off: idx === 0 }, { dir: 1, icone: 'chevron-right', nome: 'Mover depois', off: idx === ordemCards.length - 1 }].map((m) => (
                                                <button key={m.dir} type="button" disabled={m.off} onClick={() => moverCardOrdem(id, m.dir)} className="inicio-action-btn flex-1 min-h-[34px] flex items-center justify-center disabled:opacity-35" aria-label={m.nome} title={m.nome}>
                                                    <Icon name={m.icone} className="w-4 h-4" />
                                                </button>
                                            ))
                                        ) : (
                                            <React.Fragment>
                                                <button type="button" onClick={card.acao.onClick} className="inicio-action-btn destaque flex-1 min-w-0 min-h-[34px] px-2 text-xs font-semibold flex items-center justify-center gap-1.5">
                                                    <Icon name={card.acao.icone} className="w-3.5 h-3.5 shrink-0" />
                                                    <span className="truncate">{card.acao.label}</span>
                                                </button>
                                                {card.extra && (
                                                    <button type="button" onClick={card.extra.onClick} className="inicio-action-btn w-[34px] min-h-[34px] shrink-0 flex items-center justify-center" aria-label={card.extra.label} title={card.extra.label}>
                                                        <Icon name={card.extra.icone} className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </React.Fragment>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </section>

                {/* ==================== MINI-MODAIS DE AÇÃO RÁPIDA ==================== */}
                {modalRapido === 'gasto' && (
                    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={() => setModalRapido(null)}>
                        <form onSubmit={salvarGastoRapido} onClick={(e) => e.stopPropagation()} className="inicio-modal w-full max-w-sm p-5 sm:p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="inicio-title text-lg font-bold">Lançar gasto rápido</h3>
                                <button type="button" onClick={() => setModalRapido(null)} className="w-8 h-8 rounded-lg flex items-center justify-center opacity-65 hover:opacity-100" aria-label="Fechar">
                                    <Icon name="x" className="w-4 h-4" />
                                </button>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Valor (R$)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    autoFocus
                                    value={gastoValor}
                                    onChange={(e) => setGastoValor(e.target.value)}
                                    placeholder="0,00"
                                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-semibold tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Categoria</label>
                                <select value={gastoCat} onChange={(e) => setGastoCat(e.target.value)} className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-medium">
                                    <option value="delivery">Delivery</option>
                                    <option value="mercado">Mercado</option>
                                    <option value="transporte">Transporte</option>
                                    <option value="lazer">Lazer</option>
                                    <option value="saude">Saúde</option>
                                    <option value="outros">Outros</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Descrição (opcional)</label>
                                <input
                                    type="text"
                                    value={gastoDesc}
                                    onChange={(e) => setGastoDesc(e.target.value)}
                                    placeholder="Ex: Almoço, Uber..."
                                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-1">
                                <button type="button" onClick={() => setModalRapido(null)} className="inicio-btn px-4 py-2 text-xs font-semibold">Cancelar</button>
                                <button type="submit" className="inicio-modal-primary px-5 py-2 text-xs font-semibold">Salvar gasto</button>
                            </div>
                        </form>
                    </div>
                )}

                {modalRapido === 'compra' && (
                    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={() => setModalRapido(null)}>
                        <form onSubmit={salvarItemCompraRapido} onClick={(e) => e.stopPropagation()} className="inicio-modal w-full max-w-sm p-5 sm:p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="inicio-title text-lg font-bold">Adicionar à lista de compras</h3>
                                <button type="button" onClick={() => setModalRapido(null)} className="w-8 h-8 rounded-lg flex items-center justify-center opacity-65 hover:opacity-100" aria-label="Fechar">
                                    <Icon name="x" className="w-4 h-4" />
                                </button>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Item</label>
                                <input
                                    type="text"
                                    required
                                    autoFocus
                                    value={compraNome}
                                    onChange={(e) => setCompraNome(e.target.value)}
                                    placeholder="Ex: Café, Leite, Arroz..."
                                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-medium"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Quantidade</label>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={compraQtd}
                                    onChange={(e) => setCompraQtd(e.target.value)}
                                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-semibold tabular-nums"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-1">
                                <button type="button" onClick={() => setModalRapido(null)} className="inicio-btn px-4 py-2 text-xs font-semibold">Cancelar</button>
                                <button type="submit" className="inicio-modal-primary px-5 py-2 text-xs font-semibold">Adicionar item</button>
                            </div>
                        </form>
                    </div>
                )}

                {modalRapido === 'tarefa' && (
                    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={() => setModalRapido(null)}>
                        <form onSubmit={salvarTarefaRapida} onClick={(e) => e.stopPropagation()} className="inicio-modal w-full max-w-sm p-5 sm:p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="inicio-title text-lg font-bold">Nova tarefa rápida</h3>
                                <button type="button" onClick={() => setModalRapido(null)} className="w-8 h-8 rounded-lg flex items-center justify-center opacity-65 hover:opacity-100" aria-label="Fechar">
                                    <Icon name="x" className="w-4 h-4" />
                                </button>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Título</label>
                                <input
                                    type="text"
                                    required
                                    autoFocus
                                    value={tarefaTitulo}
                                    onChange={(e) => setTarefaTitulo(e.target.value)}
                                    placeholder="Ex: Responder e-mails, Pagar boleto..."
                                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-medium"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Duração (min)</label>
                                    <input
                                        type="number"
                                        min="5"
                                        step="5"
                                        value={tarefaDuracao}
                                        onChange={(e) => setTarefaDuracao(e.target.value)}
                                        className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-semibold tabular-nums"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5" style={{ color: palette.muted }}>Prioridade</label>
                                    <select value={tarefaPrio} onChange={(e) => setTarefaPrio(e.target.value)} className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-medium">
                                        <option value="alta">Alta</option>
                                        <option value="media">Média</option>
                                        <option value="baixa">Baixa</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-1">
                                <button type="button" onClick={() => setModalRapido(null)} className="inicio-btn px-4 py-2 text-xs font-semibold">Cancelar</button>
                                <button type="submit" className="inicio-modal-primary px-5 py-2 text-xs font-semibold">Salvar tarefa</button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        );
    }

    window.ModuloInicio = ModuloInicio;
})();
