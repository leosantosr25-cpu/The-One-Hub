(function () {
    const { useState, useMemo } = React;
    const { Icon, hojeISO } = window;
    const { somarDiasISO, diffDiasISO, inicioSemanaISO, formatarHorasMin, normalizarPlanoImportado } = window.EstudosCore;

    const TIPOS_PLANO = {
        concurso: { nome: 'Concurso', icone: 'target', cor: '#4e6f8f', data: 'Data da prova', tipo: 'teoria', rotulo: 'Matérias do edital',
            exemplo: 'Português\nRaciocínio Lógico\nDireito Constitucional\nDireito Administrativo\nInformática' },
        residencia: { nome: 'Residência', icone: 'graduation-cap', cor: '#8a5a83', data: 'Data da prova', tipo: 'questoes', rotulo: 'Grandes áreas',
            exemplo: 'Clínica Médica\nCirurgia\nPediatria\nGinecologia e Obstetrícia\nMedicina Preventiva' },
        idiomas: { nome: 'Idiomas', icone: 'users', cor: '#2f8f83', data: 'Meta até (opcional)', tipo: 'teoria', rotulo: 'Habilidades',
            exemplo: 'Ouvir\nFalar\nLer\nEscrever\nVocabulário' },
        vida: { nome: 'Coisas da vida', icone: 'sparkles', cor: '#b0663a', data: 'Meta até (opcional)', tipo: 'outros', rotulo: 'Passos, um por linha',
            exemplo: 'Aprender o básico\nPraticar 10 vezes\nFazer sozinho do começo ao fim' }
    };

    const CORES_STATUS = { nao_iniciado: '#cbd5e1', em_andamento: '#38bdf8', estudado: '#34d399', revisar: '#fbbf24', dominado: '#8b5cf6' };

    // Planos antigos ou importados sem tipo: deduz pelo nome e categoria
    const tipoDoPlano = (o) => {
        if (o && TIPOS_PLANO[o.tipo_plano]) return o.tipo_plano;
        const t = `${(o && o.categoria) || ''} ${(o && o.nome) || ''}`.toLowerCase();
        if (/resid[eê]ncia/.test(t)) return 'residencia';
        if (/concurso|edital|vestibular|enem|oab|prova/.test(t)) return 'concurso';
        if (/idioma|ingl[eê]s|espanhol|franc[eê]s|alem[aã]o|italiano/.test(t)) return 'idiomas';
        return 'vida';
    };

    const arteDoTema = () => {
        const c = document.body.classList;
        return c.contains('tema-gumball') ? 'art/gumball/estudos.jpg' : c.contains('tema-aventura') ? 'art/aventura/estudos.jpg' : 'art/estudos.jpg';
    };

    function Anel({ pct, cor, children }) {
        return (
            <div className="w-24 h-24 rounded-full shrink-0 flex items-center justify-center" style={{ background: `conic-gradient(${cor} ${Math.min(100, pct) * 3.6}deg, rgba(148,163,184,0.25) 0deg)` }}>
                <div className="w-[76px] h-[76px] rounded-full bg-white flex flex-col items-center justify-center text-center leading-tight">{children}</div>
            </div>
        );
    }

    const Barra = ({ pct, cor }) => (
        <div className="h-2.5 rounded-full overflow-hidden bg-slate-200">
            <div className="h-full" style={{ width: `${Math.min(100, pct)}%`, background: cor }} />
        </div>
    );

    // ==================== COMEÇO GUIADO ====================
    function ComecoGuiado({ objetivos, materias, conteudos, planejamento, config, onAplicar, onFechar }) {
        const [tipo, setTipo] = useState('');
        const [nome, setNome] = useState('');
        const [prazo, setPrazo] = useState('');
        const [lista, setLista] = useState('');
        const [minutos, setMinutos] = useState(45);
        const [dias, setDias] = useState([1, 2, 3, 4, 5]);
        const [hora, setHora] = useState('19:00');
        const [erro, setErro] = useState('');
        const [salvando, setSalvando] = useState(false);
        const def = TIPOS_PLANO[tipo];

        const escolher = (id) => { setTipo(id); setLista(id === 'vida' ? '' : TIPOS_PLANO[id].exemplo); setErro(''); };

        const criar = async (e) => {
            e.preventDefault();
            const titulo = nome.trim();
            const itens = [...new Set(lista.split('\n').map((x) => x.trim()).filter(Boolean))];
            if (!titulo) return setErro('Dê um nome ao plano.');
            if (!itens.length) return setErro('Escreva pelo menos um item na lista.');
            if (!dias.length) return setErro('Escolha pelo menos um dia da semana.');
            const nomesMaterias = tipo === 'vida' ? [titulo] : itens;
            const sessoesPlan = [];
            for (let i = 0; i < 14; i++) {
                const data = somarDiasISO(hojeISO(), i);
                if (prazo && data > prazo) break;
                const [y, m, d] = data.split('-').map(Number);
                if (!dias.includes(new Date(y, m - 1, d).getDay())) continue;
                sessoesPlan.push({ data, hora_inicio: hora, duracao_min: Number(minutos), materia: nomesMaterias[sessoesPlan.length % nomesMaterias.length], tipo: def.tipo });
            }
            const horas = Math.max(1, Math.round((Number(minutos) * dias.length) / 60));
            const { ops } = normalizarPlanoImportado({
                meta_semanal_horas: horas,
                objetivos: [{ nome: titulo, categoria: def.nome, tipo_plano: tipo, prazo, horas_semanais: horas, etapas: tipo === 'vida' ? itens : [] }],
                materias: nomesMaterias.map((m) => ({ nome: m, objetivo: titulo })),
                planejamento: sessoesPlan
            }, { objetivosExistentes: objetivos, materiasExistentes: materias, conteudosExistentes: conteudos, planejamentoExistente: planejamento, configAtual: config, modo: 'mesclar' });
            setSalvando(true);
            const ok = await onAplicar(ops);
            setSalvando(false);
            if (ok !== false) onFechar && onFechar();
        };

        const campo = 'w-full mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800';
        return (
            <section className="neu-card rounded-3xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">O que você quer aprender?</h2>
                        <p className="text-xs text-slate-500">Escolha um tipo e o app monta as duas primeiras semanas.</p>
                    </div>
                    {onFechar && <button type="button" onClick={onFechar} className="text-xs font-bold text-slate-500">Fechar</button>}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.entries(TIPOS_PLANO).map(([id, t]) => (
                        <button key={id} type="button" aria-pressed={tipo === id} onClick={() => escolher(id)} className="rounded-2xl p-3 text-white text-sm font-bold flex flex-col items-center gap-2" style={{ background: t.cor, outline: tipo === id ? '3px solid #0f172a' : 'none', outlineOffset: 2 }}>
                            <Icon name={t.icone} className="w-6 h-6" />{t.nome}
                        </button>
                    ))}
                </div>
                {def && (
                    <form onSubmit={criar} className="space-y-3 text-xs font-semibold text-slate-700">
                        <label className="block">Nome do plano<input className={campo} value={nome} onChange={(e) => setNome(e.target.value)} placeholder={tipo === 'vida' ? 'Ex.: Violão' : tipo === 'idiomas' ? 'Ex.: Inglês' : 'Ex.: Prova 2027'} /></label>
                        <label className="block">{def.data}<input type="date" min={hojeISO()} className={campo} value={prazo} onChange={(e) => setPrazo(e.target.value)} /></label>
                        <label className="block">{def.rotulo}<textarea rows="5" className={campo} value={lista} onChange={(e) => setLista(e.target.value)} placeholder={def.exemplo} /></label>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="block">Minutos por dia
                                <select className={campo} value={minutos} onChange={(e) => setMinutos(e.target.value)}>
                                    {[15, 30, 45, 60, 90, 120, 180].map((m) => <option key={m} value={m}>{m} min</option>)}
                                </select>
                            </label>
                            <label className="block">Horário<input type="time" className={campo} value={hora} onChange={(e) => setHora(e.target.value)} /></label>
                        </div>
                        <div className="flex gap-1">
                            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((l, i) => (
                                <button key={i} type="button" aria-label={['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][i]} aria-pressed={dias.includes(i)} onClick={() => setDias((v) => v.includes(i) ? v.filter((x) => x !== i) : [...v, i])} className={`flex-1 h-9 rounded-full font-bold ${dias.includes(i) ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-600'}`}>{l}</button>
                            ))}
                        </div>
                        {erro && <p role="alert" className="text-rose-600">{erro}</p>}
                        <button type="submit" disabled={salvando} className="neu-pill-lime w-full py-3 rounded-full text-sm font-bold">{salvando ? 'Criando...' : 'Criar plano'}</button>
                    </form>
                )}
            </section>
        );
    }

    // ==================== TELA HOJE ====================
    function HojeEstudos(props) {
        const { stats, objetivos, materias, conteudos, planejamento, sessoes, config, onAplicar, onSalvarObjetivo,
            onIniciarPlanNoTimer, onConcluirPlan, onIniciarMateriaNoTimer, onAbrirImportador, onIrAba, painelCompleto } = props;
        const [planoId, setPlanoId] = useState('');
        const [criando, setCriando] = useState(false);
        const [verTudo, setVerTudo] = useState(false);
        const hoje = hojeISO();

        const ativos = objetivos.filter((o) => o.status !== 'concluido' && o.status !== 'arquivado');
        const plano = ativos.find((o) => o.id === planoId) || (ativos.length === 1 ? ativos[0] : null);
        const tipo = plano ? tipoDoPlano(plano) : null;
        const def = tipo ? TIPOS_PLANO[tipo] : null;
        const cor = def ? def.cor : '#467573';

        const mats = plano ? materias.filter((m) => m.objetivo_id === plano.id) : materias;
        const idsMat = new Set(mats.map((m) => m.id));
        const doPlano = (x) => !plano || x.objetivo_id === plano.id || idsMat.has(x.materia_id);
        const feitas = useMemo(() => (sessoes || []).filter(doPlano), [sessoes, plano, materias]);
        const conts = conteudos.filter((c) => !plano || idsMat.has(c.materia_id));
        const fila = planejamento
            .filter((p) => p.status !== 'concluida' && p.data >= somarDiasISO(hoje, -7) && doPlano(p))
            .sort((a, b) => `${a.data} ${a.hora_inicio || ''}`.localeCompare(`${b.data} ${b.hora_inicio || ''}`));
        const agora = fila[0];

        const minutosPorDia = new Map();
        feitas.forEach((s) => { const d = String(s.data || '').slice(0, 10); minutosPorDia.set(d, (minutosPorDia.get(d) || 0) + (Number(s.duracao_min) || 0)); });
        const semana = inicioSemanaISO(hoje);
        const minSemana = [...minutosPorDia].filter(([d]) => d >= semana && d <= hoje).reduce((a, [, m]) => a + m, 0);
        const metaMin = Math.max(60, (Number(plano ? plano.horas_semanais : config.meta_semanal_horas) || 10) * 60);
        let sequencia = 0;
        for (let d = minutosPorDia.has(hoje) ? hoje : somarDiasISO(hoje, -1); minutosPorDia.has(d); d = somarDiasISO(d, -1)) sequencia++;

        const acertos = (lista) => {
            const q = lista.reduce((a, s) => a + (Number(s.questoes_total) || 0), 0);
            return q ? { pct: Math.round((lista.reduce((a, s) => a + (Number(s.questoes_acertos) || 0), 0) / q) * 100), q } : null;
        };
        const geral = acertos(feitas);
        const fracos = mats.map((m) => ({ m, a: acertos(feitas.filter((s) => s.materia_id === m.id)) })).filter((x) => x.a).sort((a, b) => a.a.pct - b.a.pct).slice(0, 3);
        const cobertos = conts.filter((c) => ['estudado', 'revisar', 'dominado'].includes(c.status)).length;
        const faltam = plano && plano.prazo ? diffDiasISO(plano.prazo, hoje) : null;
        const inicioCalendario = somarDiasISO(semana, -77);

        const alternarEtapa = (id) => onSalvarObjetivo({ ...plano, etapas: plano.etapas.map((e) => e.id === id ? { ...e, status: e.status === 'concluida' ? 'pendente' : 'concluida' } : e), atualizado_em: new Date().toISOString() });

        if (!ativos.length || criando) {
            return (
                <div className="space-y-4">
                    <ComecoGuiado {...props} onFechar={ativos.length ? () => setCriando(false) : null} />
                    <button type="button" onClick={onAbrirImportador} className="neu-icon-btn w-full py-3 rounded-full text-xs font-bold text-slate-700">Já tenho um plano pronto: importar</button>
                    {!ativos.length && (materias.length > 0 || planejamento.length > 0) && painelCompleto}
                </div>
            );
        }

        const Bloco = ({ titulo, children }) => (
            <section className="neu-card rounded-3xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-800">{titulo}</h3>{children}
            </section>
        );

        return (
            <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {ativos.length > 1 && <button type="button" onClick={() => setPlanoId('')} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold ${!plano ? 'bg-slate-800 text-white' : 'neu-icon-btn text-slate-700'}`}>Todos</button>}
                    {ativos.map((o) => (
                        <button key={o.id} type="button" onClick={() => setPlanoId(o.id)} className="shrink-0 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5" style={plano && plano.id === o.id ? { background: TIPOS_PLANO[tipoDoPlano(o)].cor, color: '#fff' } : { background: '#e2e8f0', color: '#334155' }}>
                            <Icon name={TIPOS_PLANO[tipoDoPlano(o)].icone} className="w-3.5 h-3.5" />{o.nome}
                        </button>
                    ))}
                    <button type="button" onClick={() => setCriando(true)} className="shrink-0 px-4 py-2 rounded-full text-xs font-bold neu-icon-btn text-slate-700">+ Novo plano</button>
                </div>

                <section className="rounded-3xl overflow-hidden relative text-white" style={{ background: cor }}>
                    <img src={arteDoTema()} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
                    <div className="relative p-5 sm:p-6 space-y-3" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                        <div className="flex items-center justify-between gap-3 text-xs font-semibold">
                            <span>{agora ? (agora.data < hoje ? 'Ficou pendente' : agora.data === hoje ? 'Para hoje' : `Próximo: ${agora.data.split('-').reverse().slice(0, 2).join('/')}`) : 'Sem atividade agendada'}</span>
                            {faltam !== null && faltam >= 0 && <span className="px-3 py-1 rounded-full bg-black/40">{faltam === 0 ? 'É hoje!' : `Faltam ${faltam} dias`}</span>}
                        </div>
                        <p className="text-3xl font-extrabold leading-tight" style={{ color: '#fff' }}>{agora ? agora.materia_nome : (mats[0] ? mats[0].nome : 'Estudo livre')}</p>
                        <p className="text-sm">{agora ? [agora.conteudo_nome, `${agora.duracao_min} min`, agora.hora_inicio].filter(Boolean).join(' | ') : 'Comece quando quiser, o tempo conta igual.'}</p>
                        <div className="flex gap-2 flex-wrap">
                            <button type="button" onClick={() => agora ? onIniciarPlanNoTimer(agora) : onIniciarMateriaNoTimer(mats[0] ? mats[0].id : '', 25)} className="neu-pill-lime px-6 py-3 rounded-full text-sm font-bold flex items-center gap-2" style={{ textShadow: 'none' }}>
                                <Icon name="play" className="w-4 h-4" />Começar
                            </button>
                            {agora && <button type="button" onClick={() => onConcluirPlan(agora)} className="px-4 py-3 rounded-full text-sm font-bold bg-black/40">Já fiz</button>}
                        </div>
                        {fila.length > 1 && <p className="text-xs">Depois: {fila.slice(1, 4).map((p) => p.materia_nome).join(', ')}</p>}
                    </div>
                </section>

                <div className="grid md:grid-cols-2 gap-4">
                    <Bloco titulo="Sua semana">
                        <div className="flex items-center gap-4">
                            <Anel pct={(minSemana / metaMin) * 100} cor={cor}>
                                <span className="text-lg font-extrabold text-slate-800">{Math.round((minSemana / metaMin) * 100)}%</span>
                                <span className="text-[10px] text-slate-500">da meta</span>
                            </Anel>
                            <div className="text-xs text-slate-600 space-y-1">
                                <p><strong className="text-slate-800">{formatarHorasMin(minSemana)}</strong> de {formatarHorasMin(metaMin)}</p>
                                <p><strong className="text-slate-800">{sequencia} {sequencia === 1 ? 'dia' : 'dias'}</strong> seguidos</p>
                                {stats.revisoesPendentes.length > 0 && <button type="button" onClick={() => onIrAba('revisoes')} className="font-bold text-violet-700 underline">{stats.revisoesPendentes.length} revisão(ões) esperando</button>}
                            </div>
                        </div>
                    </Bloco>

                    <Bloco titulo="Constância nas últimas 12 semanas">
                        <div className="grid grid-rows-7 grid-flow-col gap-1" role="img" aria-label="Dias estudados">
                            {Array.from({ length: 84 }, (_, i) => {
                                const d = somarDiasISO(inicioCalendario, i);
                                const m = minutosPorDia.get(d) || 0;
                                return <span key={d} title={`${d.split('-').reverse().join('/')}: ${formatarHorasMin(m)}`} className="h-3 rounded-[3px]" style={{ background: m ? cor : '#e2e8f0', opacity: d > hoje ? 0.3 : m && m < 30 ? 0.5 : 1, outline: d === hoje ? '1.5px solid #0f172a' : 'none' }} />;
                            })}
                        </div>
                    </Bloco>

                    {(tipo === 'concurso' || tipo === 'residencia') && (
                        <Bloco titulo={tipo === 'concurso' ? 'Edital e questões' : 'Questões e pontos fracos'}>
                            {conts.length > 0 ? (
                                <div><div className="flex justify-between text-xs text-slate-600 mb-1"><span>Tópicos cobertos</span><strong>{cobertos} de {conts.length}</strong></div><Barra pct={(cobertos / conts.length) * 100} cor={cor} /></div>
                            ) : <button type="button" onClick={() => onIrAba('materias')} className="text-xs font-bold text-violet-700 underline">Cadastre os tópicos para acompanhar a cobertura</button>}
                            {geral ? (
                                <div><div className="flex justify-between text-xs text-slate-600 mb-1"><span>Acertos em {geral.q} questões</span><strong>{geral.pct}%</strong></div><Barra pct={geral.pct} cor={geral.pct >= 70 ? '#10b981' : '#f59e0b'} /></div>
                            ) : <p className="text-xs text-slate-500">Informe questões e acertos ao terminar um estudo para ver seu desempenho.</p>}
                            {tipo === 'residencia' && fracos.length > 0 && <div className="space-y-2"><p className="text-xs font-bold text-slate-700">Onde reforçar</p>{fracos.map(({ m, a }) => <div key={m.id}><div className="flex justify-between text-xs text-slate-600"><span>{m.nome}</span><span>{a.pct}%</span></div><Barra pct={a.pct} cor="#f43f5e" /></div>)}</div>}
                        </Bloco>
                    )}

                    {tipo === 'idiomas' && (
                        <Bloco titulo="Equilíbrio das habilidades (últimos 30 dias)">
                            {mats.map((m) => {
                                const min = feitas.filter((s) => s.materia_id === m.id && s.data >= somarDiasISO(hoje, -29)).reduce((a, s) => a + (Number(s.duracao_min) || 0), 0);
                                const max = Math.max(1, ...mats.map((x) => feitas.filter((s) => s.materia_id === x.id && s.data >= somarDiasISO(hoje, -29)).reduce((a, s) => a + (Number(s.duracao_min) || 0), 0)));
                                return <div key={m.id}><div className="flex justify-between text-xs text-slate-600 mb-1"><span>{m.nome}</span><span>{formatarHorasMin(min)}</span></div><Barra pct={(min / max) * 100} cor={m.cor || cor} /></div>;
                            })}
                        </Bloco>
                    )}

                    {plano && (plano.etapas || []).length > 0 && (
                        <Bloco titulo={tipo === 'vida' ? 'Próximos passos' : 'Etapas do plano'}>
                            {plano.etapas.map((e) => (
                                <label key={e.id} className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
                                    <input type="checkbox" checked={e.status === 'concluida'} onChange={() => alternarEtapa(e.id)} className="w-5 h-5" />
                                    <span className={e.status === 'concluida' ? 'line-through text-slate-400' : ''}>{e.titulo}</span>
                                </label>
                            ))}
                        </Bloco>
                    )}
                </div>

                {conts.length > 0 && (
                    <Bloco titulo="Mapa das matérias">
                        {mats.filter((m) => conts.some((c) => c.materia_id === m.id)).map((m) => (
                            <button key={m.id} type="button" onClick={() => onIrAba('materias')} className="w-full text-left">
                                <span className="text-xs font-semibold text-slate-700">{m.nome}</span>
                                <span className="flex flex-wrap gap-1 mt-1">{conts.filter((c) => c.materia_id === m.id).map((c) => <span key={c.id} title={c.nome} className="w-4 h-4 rounded" style={{ background: CORES_STATUS[c.status] || CORES_STATUS.nao_iniciado }} />)}</span>
                            </button>
                        ))}
                        <p className="flex flex-wrap gap-3 text-[10px] text-slate-500">{window.EstudosCore.STATUS_APRENDIZAGEM.map((s) => <span key={s.id} className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm" style={{ background: CORES_STATUS[s.id] }} />{s.label}</span>)}</p>
                    </Bloco>
                )}

                <button type="button" onClick={() => setVerTudo((v) => !v)} className="neu-icon-btn w-full py-3 rounded-full text-xs font-bold text-slate-700">{verTudo ? 'Esconder detalhes' : 'Ver recomendações, provas e mais números'}</button>
                {verTudo && painelCompleto}
            </div>
        );
    }

    window.EstudosHoje = { HojeEstudos, tipoDoPlano };
})();
