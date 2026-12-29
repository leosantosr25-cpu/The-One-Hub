(function () {
        const { useState, useEffect } = React;
        const { CB, Icon, ModuloInicio, ModuloCompras, ModuloTreinos, ModuloEstudos, ModuloFinancas, ModuloCasa, ModuloLazer, ModuloRotina, ModuloDieta } = window;

        const AREAS_HUB = [
            { id: 'inicio', nome: 'Início', icone: 'layout-grid' },
            { id: 'rotina', nome: 'Rotina', icone: 'calendar' },
            { id: 'compras', nome: 'Compras & Estoque', icone: 'shopping-bag' },
            { id: 'treinos', nome: 'Treinos', icone: 'dumbbell' },
            { id: 'dieta', nome: 'Dieta', icone: 'utensils' },
            { id: 'estudos', nome: 'Estudos', icone: 'graduation-cap' },
            { id: 'financas', nome: 'Finanças', icone: 'wallet' },
            { id: 'casa', nome: 'Casa', icone: 'home' },
            { id: 'lazer', nome: 'Lazer & Social', icone: 'sparkles' }
        ];

        function MiniTimerGlobal({ timerEstudo, onAbrirEstudos }) {
            const [agora, setAgora] = useState(Date.now());
            useEffect(() => {
                if (!timerEstudo || !timerEstudo.rodando) return;
                const id = setInterval(() => setAgora(Date.now()), 1000);
                return () => clearInterval(id);
            }, [timerEstudo && timerEstudo.rodando]);
            if (!timerEstudo) return null;
            const seg = (Number(timerEstudo.acumulado_seg) || 0) + (timerEstudo.rodando && timerEstudo.ultimo_inicio_ms ? Math.max(0, Math.floor((agora - timerEstudo.ultimo_inicio_ms) / 1000)) : 0);
            const txt = window.EstudosCore ? window.EstudosCore.formatarCronometro(seg) : `${Math.floor(seg / 60)}m`;
            return (
                <button
                    onClick={onAbrirEstudos}
                    className="fixed bottom-20 md:bottom-6 right-4 z-50 neu-pill-lime px-4 py-2.5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2"
                    title="Voltar para o cronômetro de Estudos"
                >
                    <Icon name="clock" className="w-4 h-4" />
                    <span className="font-mono">{txt}</span>
                    <span className="hidden sm:inline max-w-[120px] truncate">• {timerEstudo.materia_nome || 'Estudo'}</span>
                </button>
            );
        }

        function MiniTimerDescansoGlobal({ descansoTreino, setDescansoTreino, visivel, onAbrirTreinos }) {
            const [agora, setAgora] = useState(Date.now());
            useEffect(() => {
                if (!descansoTreino || !descansoTreino.fim_ms || descansoTreino.notificado) return;
                setAgora(Date.now());
                const id = setInterval(() => setAgora(Date.now()), 500);
                return () => clearInterval(id);
            }, [descansoTreino && descansoTreino.fim_ms, descansoTreino && descansoTreino.notificado]);

            const restanteSeg = (descansoTreino && descansoTreino.fim_ms)
                ? Math.max(0, Math.ceil((descansoTreino.fim_ms - agora) / 1000))
                : 0;

            useEffect(() => {
                if (!descansoTreino || !descansoTreino.fim_ms || descansoTreino.notificado) return;
                if (restanteSeg <= 0) {
                    if (window.notificarFimDescanso) window.notificarFimDescanso(descansoTreino);
                    setDescansoTreino(prev => prev ? { ...prev, notificado: true } : null);
                }
            }, [restanteSeg, descansoTreino, setDescansoTreino]);

            if (!visivel || !descansoTreino) return null;

            const pronto = Boolean(descansoTreino.notificado) || restanteSeg <= 0;
            const mm = String(Math.floor(restanteSeg / 60)).padStart(2, '0');
            const ss = String(restanteSeg % 60).padStart(2, '0');

            return (
                <div className={`fixed bottom-20 md:bottom-6 left-4 md:left-[264px] z-50 rounded-full shadow-xl flex items-center gap-2 px-3.5 py-2 text-xs font-bold border border-white/70 ${pronto ? 'bg-emerald-600 text-white animate-pulse' : 'neu-pill-accent'}`}>
                    <button onClick={onAbrirTreinos} className="flex items-center gap-2" title="Voltar para Treinos">
                        <Icon name="dumbbell" className="w-4 h-4" />
                        <span className="font-mono">{pronto ? 'Descanso pronto!' : `${mm}:${ss}`}</span>
                        {descansoTreino.exercicio && (
                            <span className="hidden sm:inline max-w-[130px] truncate opacity-90">• {descansoTreino.exercicio}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setDescansoTreino(null)}
                        className="ml-1 w-5 h-5 rounded-full bg-black/20 hover:bg-black/35 flex items-center justify-center text-[11px]"
                        title="Fechar timer de descanso"
                    >
                        ×
                    </button>
                </div>
            );
        }

        const TEMAS_DISPONIVEIS = [
            { id: 'padrao', nome: 'Padrão', icone: 'sliders' },
            { id: 'comic', nome: 'HQ', icone: 'zap' },
            { id: 'aventura', nome: 'Ilustrado', icone: 'sparkles' },
            { id: 'gumball', nome: 'Gumball', icone: 'smile' }
        ];

        const CORES_TEMA_PADRAO = [
            { id: 'petroleo', nome: 'Petróleo', swatch: '#1d3b3a' },
            { id: 'oceano', nome: 'Oceano', swatch: '#163a5f' },
            { id: 'indigo', nome: 'Índigo', swatch: '#2e2c6b' },
            { id: 'floresta', nome: 'Floresta', swatch: '#1f4529' },
            { id: 'ameixa', nome: 'Ameixa', swatch: '#4f254f' },
            { id: 'grafite', nome: 'Grafite', swatch: '#1e293b' }
        ];

        const ARTES_COMIC = [
            { id: '', nome: 'Papel (Sem arte)', src: '' },
            { id: 'central', nome: 'Central', src: 'art/central.jpg' },
            { id: 'compras', nome: 'Compras', src: 'art/compras.jpg' },
            { id: 'estudos', nome: 'Estudos', src: 'art/estudos.jpg' },
            { id: 'treinos', nome: 'Treinos', src: 'art/treinos.jpg' },
            { id: 'casa', nome: 'Casa', src: 'art/casa.jpg' },
            { id: 'rotina', nome: 'Rotina', src: 'art/rotina.jpg' },
            { id: 'financas', nome: 'Finanças', src: 'art/financas.jpg' },
            { id: 'projetos', nome: 'Projetos', src: 'art/projetos.jpg' },
            { id: 'desenvolvimento', nome: 'Desenv.', src: 'art/desenvolvimento.jpg' },
            { id: 'lazer', nome: 'Lazer', src: 'art/lazer.jpg' },
            { id: 'social', nome: 'Social', src: 'art/social.jpg' },
        ];

        const ARTES_AVENTURA = [
            { id: '', nome: 'Creme (Sem arte)', src: '' },
            { id: 'mascote', nome: 'Mascote', src: 'art/aventura/mascote.jpg' },
            { id: 'compras', nome: 'Compras', src: 'art/aventura/compras.jpg' },
            { id: 'estudos', nome: 'Estudos', src: 'art/aventura/estudos.jpg' },
            { id: 'treinos', nome: 'Treinos', src: 'art/aventura/treinos.jpg' },
            { id: 'casa', nome: 'Casa', src: 'art/aventura/casa.jpg' },
            { id: 'rotina', nome: 'Rotina', src: 'art/aventura/rotina.jpg' },
            { id: 'financas', nome: 'Finanças', src: 'art/aventura/financas.jpg' },
            { id: 'projetos', nome: 'Projetos', src: 'art/aventura/projetos.jpg' },
            { id: 'desenvolvimento', nome: 'Desenv.', src: 'art/aventura/desenvolvimento.jpg' },
            { id: 'lazer', nome: 'Lazer', src: 'art/aventura/lazer.jpg' },
            { id: 'social', nome: 'Social', src: 'art/aventura/social.jpg' },
        ];

        const ARTES_GUMBALL = [
            { id: '', nome: 'Céu de Elmore (Sem arte)', src: '' },
            { id: 'mascote', nome: 'Mascote', src: 'art/gumball/mascote.jpg' },
            { id: 'compras', nome: 'Compras', src: 'art/gumball/compras.jpg' },
            { id: 'estudos', nome: 'Estudos', src: 'art/gumball/estudos.jpg' },
            { id: 'treinos', nome: 'Treinos', src: 'art/gumball/treinos.jpg' },
            { id: 'casa', nome: 'Casa', src: 'art/gumball/casa.jpg' },
            { id: 'rotina', nome: 'Rotina', src: 'art/gumball/rotina.jpg' },
            { id: 'financas', nome: 'Finanças', src: 'art/gumball/financas.jpg' },
            { id: 'projetos', nome: 'Projetos', src: 'art/gumball/projetos.jpg' },
            { id: 'desenvolvimento', nome: 'Desenv.', src: 'art/gumball/desenvolvimento.jpg' },
            { id: 'lazer', nome: 'Lazer', src: 'art/gumball/lazer.jpg' },
            { id: 'social', nome: 'Social', src: 'art/gumball/social.jpg' },
        ];

        const ARTES_POR_TEMA = {
            comic: ARTES_COMIC,
            aventura: ARTES_AVENTURA,
            gumball: ARTES_GUMBALL,
        };

        const TEMA_CLASSES = ['tema-comic', 'tema-aventura', 'tema-gumball'];

        function OnboardingCasa({ user, conviteInicial, onConcluido, onSair, mostrarToast }) {
            const [modo, setModo] = useState(conviteInicial ? 'entrar' : 'criar');
            const [nomeCasa, setNomeCasa] = useState('Minha Casa');
            const [codigo, setCodigo] = useState(conviteInicial || '');
            const [salvando, setSalvando] = useState(false);
            const [erro, setErro] = useState('');

            const iniciais = ((user && (user.displayName || user.email)) || 'U').trim().charAt(0).toUpperCase();

            const criarCasa = async (e) => {
                e.preventDefault();
                if (salvando) return;
                setErro('');
                setSalvando(true);
                try {
                    const res = await CB.createHousehold(user, nomeCasa);
                    if (mostrarToast) mostrarToast(`Casa "${nomeCasa.trim()}" criada! Código: ${res.inviteCode}`);
                    if (onConcluido) onConcluido(res.householdId);
                } catch (err) {
                    setErro((err && err.message) || 'Não foi possível criar a casa.');
                } finally {
                    setSalvando(false);
                }
            };

            const entrarCasa = async (e) => {
                e.preventDefault();
                if (salvando) return;
                setErro('');
                setSalvando(true);
                try {
                    const res = await CB.joinHouseholdByCode(user, codigo);
                    if (mostrarToast) mostrarToast(`Você entrou em "${res.householdName}"!`);
                    if (onConcluido) onConcluido(res.householdId);
                } catch (err) {
                    setErro((err && err.message) || 'Código de convite inválido ou expirado.');
                } finally {
                    setSalvando(false);
                }
            };

            return (
                <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
                    <div className="bg-white rounded-3xl shadow-lg border border-slate-200 max-w-md w-full p-6 sm:p-8 space-y-5">
                        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-3 min-w-0">
                                {user && user.photoURL ? (
                                    <img src={user.photoURL} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center shrink-0">
                                        {iniciais}
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-slate-800 truncate">{(user && user.displayName) || 'Bem-vindo(a)!'}</p>
                                    <p className="text-[11px] text-slate-500 truncate">{(user && user.email) || ''}</p>
                                </div>
                            </div>
                            {(CB.canSignOut || CB.mode !== 'local') && onSair && (
                                <button type="button" onClick={onSair} className="text-xs font-semibold text-slate-500 hover:text-rose-600 shrink-0">
                                    {CB.isGuest ? 'Sair do modo convidado' : 'Sair da conta'}
                                </button>
                            )}
                        </div>

                        <div className="text-center space-y-1">
                            <div className="mx-auto w-12 h-12 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center">
                                <Icon name="home" className="w-6 h-6" />
                            </div>
                            <h1 className="text-lg font-bold text-slate-800">Configure sua Casa</h1>
                            <p className="text-xs text-slate-500">Crie um espaço compartilhado ou entre usando um código de convite.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                            <button
                                type="button"
                                onClick={() => { setModo('criar'); setErro(''); }}
                                className={`py-2 rounded-xl text-xs font-bold transition ${modo === 'criar' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600'}`}
                            >
                                Criar nova casa
                            </button>
                            <button
                                type="button"
                                onClick={() => { setModo('entrar'); setErro(''); }}
                                className={`py-2 rounded-xl text-xs font-bold transition ${modo === 'entrar' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600'}`}
                            >
                                Entrar com convite
                            </button>
                        </div>

                        {erro && (
                            <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl px-3.5 py-2.5 text-xs font-medium flex items-center gap-2">
                                <Icon name="alert-circle" className="w-4 h-4 shrink-0" />
                                <span>{erro}</span>
                            </div>
                        )}

                        {modo === 'criar' ? (
                            <form onSubmit={criarCasa} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Nome da casa ou família</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={50}
                                        value={nomeCasa}
                                        onChange={(e) => setNomeCasa(e.target.value)}
                                        placeholder="Ex: Minha Casa, Apartamento 402..."
                                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={salvando}
                                    className="w-full bg-violet-700 hover:bg-violet-600 disabled:opacity-50 text-white py-3 rounded-xl text-sm font-bold shadow flex items-center justify-center gap-2"
                                >
                                    <Icon name="plus" className="w-4 h-4" />
                                    <span>{salvando ? 'Criando...' : 'Criar Casa'}</span>
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={entrarCasa} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Código de convite</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={12}
                                        value={codigo}
                                        onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                                        placeholder="Ex: K7M4P9Q"
                                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={salvando}
                                    className="w-full bg-violet-700 hover:bg-violet-600 disabled:opacity-50 text-white py-3 rounded-xl text-sm font-bold shadow flex items-center justify-center gap-2"
                                >
                                    <Icon name="arrow-right" className="w-4 h-4" />
                                    <span>{salvando ? 'Entrando...' : 'Entrar na Casa'}</span>
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            );
        }

        function ModalMinhaCasa({ user, userProfile, casaAtiva, membrosCasa, minhasCasas, conviteInicial, onClose, onRecarregarCasas, mostrarToast }) {
            const [editandoNome, setEditandoNome] = useState(false);
            const [novoNome, setNovoNome] = useState((casaAtiva && casaAtiva.name) || '');
            const [acaoExtra, setAcaoExtra] = useState(conviteInicial ? 'entrar' : null); // null | 'criar' | 'entrar'
            const [nomeNovaCasa, setNomeNovaCasa] = useState('');
            const [codigoConvite, setCodigoConvite] = useState(conviteInicial || '');
            const [ocupado, setOcupado] = useState(false);

            useEffect(() => {
                setNovoNome((casaAtiva && casaAtiva.name) || '');
            }, [casaAtiva && casaAtiva.name]);

            const ehOwner = Boolean(casaAtiva && user && casaAtiva.ownerUid === user.uid);

            const copiarTexto = async (texto, msgOk) => {
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(texto);
                    } else {
                        const ta = document.createElement('textarea');
                        ta.value = texto;
                        document.body.appendChild(ta);
                        ta.select();
                        document.execCommand('copy');
                        document.body.removeChild(ta);
                    }
                    mostrarToast(msgOk);
                } catch (err) {
                    mostrarToast('Não foi possível copiar automaticamente.', 'erro');
                }
            };

            const salvarNovoNome = async (e) => {
                e.preventDefault();
                if (ocupado || !casaAtiva) return;
                setOcupado(true);
                try {
                    await CB.renameHousehold(casaAtiva.id, novoNome, casaAtiva.inviteCode);
                    setEditandoNome(false);
                    if (onRecarregarCasas) onRecarregarCasas();
                    mostrarToast('Nome da casa atualizado!');
                } catch (err) {
                    mostrarToast((err && err.message) || 'Erro ao renomear casa.', 'erro');
                } finally {
                    setOcupado(false);
                }
            };

            const regenerarCodigo = async () => {
                if (ocupado || !casaAtiva) return;
                if (!confirm('Gerar um novo código de convite? O código atual deixará de funcionar.')) return;
                setOcupado(true);
                try {
                    const novo = await CB.regenerateInviteCode(casaAtiva.id, casaAtiva.inviteCode, casaAtiva.name, user);
                    mostrarToast(`Novo código gerado: ${novo}`);
                } catch (err) {
                    mostrarToast((err && err.message) || 'Erro ao gerar novo código.', 'erro');
                } finally {
                    setOcupado(false);
                }
            };

            const removerMembro = async (membro) => {
                if (ocupado || !casaAtiva) return;
                if (!confirm(`Remover ${membro.nome} desta casa?`)) return;
                setOcupado(true);
                try {
                    await CB.removeMember(casaAtiva.id, membro.id);
                    mostrarToast(`${membro.nome} removido(a) da casa.`);
                } catch (err) {
                    mostrarToast((err && err.message) || 'Erro ao remover membro.', 'erro');
                } finally {
                    setOcupado(false);
                }
            };

            const trocarCasa = async (hhId) => {
                if (ocupado || !user || hhId === casaAtiva.id) return;
                setOcupado(true);
                try {
                    await CB.switchHousehold(user.uid, hhId);
                    mostrarToast('Casa alterada!');
                    onClose();
                } catch (err) {
                    mostrarToast((err && err.message) || 'Erro ao trocar de casa.', 'erro');
                } finally {
                    setOcupado(false);
                }
            };

            const criarOutraCasa = async (e) => {
                e.preventDefault();
                if (ocupado) return;
                setOcupado(true);
                try {
                    await CB.createHousehold(user, nomeNovaCasa);
                    if (onRecarregarCasas) onRecarregarCasas();
                    mostrarToast(`Casa "${nomeNovaCasa.trim()}" criada!`);
                    onClose();
                } catch (err) {
                    mostrarToast((err && err.message) || 'Erro ao criar casa.', 'erro');
                } finally {
                    setOcupado(false);
                }
            };

            const entrarOutraCasa = async (e) => {
                e.preventDefault();
                if (ocupado) return;
                setOcupado(true);
                try {
                    const res = await CB.joinHouseholdByCode(user, codigoConvite);
                    if (onRecarregarCasas) onRecarregarCasas();
                    mostrarToast(`Você entrou em "${res.householdName}"!`);
                    onClose();
                } catch (err) {
                    mostrarToast((err && err.message) || 'Código inválido ou expirado.', 'erro');
                } finally {
                    setOcupado(false);
                }
            };

            const sairDaCasa = async () => {
                if (ocupado || !casaAtiva) return;
                const aviso = ehOwner && membrosCasa.length > 1
                    ? 'Você é o dono(a) desta casa. Ao sair, a liderança será transferida automaticamente para outro membro. Continuar?'
                    : membrosCasa.length <= 1
                        ? 'Você é o único membro desta casa. Ao sair, o convite atual será encerrado. Continuar?'
                        : `Sair de "${casaAtiva.name}"?`;
                if (!confirm(aviso)) return;
                setOcupado(true);
                try {
                    await CB.leaveHousehold(user, casaAtiva, (userProfile && userProfile.householdIds) || []);
                    mostrarToast(`Você saiu de "${casaAtiva.name}".`);
                    onClose();
                } catch (err) {
                    mostrarToast((err && err.message) || 'Erro ao sair da casa.', 'erro');
                } finally {
                    setOcupado(false);
                }
            };

            const linkConvite = casaAtiva && casaAtiva.inviteCode
                ? `${window.location.origin}${window.location.pathname}?convite=${casaAtiva.inviteCode}`
                : '';

            return (
                <div className="fixed inset-0 z-[65] bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 sm:p-6 space-y-5 my-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-violet-100 text-violet-800">
                                        {ehOwner ? 'Dono(a)' : 'Membro'}
                                    </span>
                                    <span className="text-[11px] text-slate-500 font-semibold">
                                        {membrosCasa.length} membro(s)
                                    </span>
                                </div>
                                {editandoNome ? (
                                    <form onSubmit={salvarNovoNome} className="flex items-center gap-2 mt-2">
                                        <input
                                            type="text"
                                            required
                                            maxLength={50}
                                            value={novoNome}
                                            onChange={(e) => setNovoNome(e.target.value)}
                                            className="flex-1 border border-slate-300 rounded-xl px-3 py-1.5 text-sm font-bold"
                                        />
                                        <button type="submit" disabled={ocupado} className="bg-violet-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold">Salvar</button>
                                        <button type="button" onClick={() => setEditandoNome(false)} className="text-xs text-slate-500 px-2">Cancelar</button>
                                    </form>
                                ) : (
                                    <div className="flex items-center gap-2 mt-1">
                                        <h2 className="text-lg font-bold text-slate-800 truncate">{(casaAtiva && casaAtiva.name) || 'Minha Casa'}</h2>
                                        {ehOwner && (
                                            <button type="button" onClick={() => setEditandoNome(true)} className="text-slate-400 hover:text-violet-700 p-1" title="Renomear casa">
                                                <Icon name="edit" className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
                                <Icon name="x" className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Convite */}
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-700">Código de Convite</span>
                                {ehOwner && (
                                    <button type="button" onClick={regenerarCodigo} disabled={ocupado} className="text-[11px] font-bold text-violet-700 hover:underline flex items-center gap-1">
                                        <Icon name="refresh-cw" className="w-3 h-3" />
                                        <span>Novo código</span>
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                <code className="text-base sm:text-lg font-mono font-bold tracking-widest text-violet-800 bg-white border border-slate-200 px-3.5 py-1.5 rounded-xl">
                                    {(casaAtiva && casaAtiva.inviteCode) || '—'}
                                </code>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => copiarTexto(casaAtiva.inviteCode, 'Código copiado!')}
                                        className="bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                                    >
                                        <Icon name="copy" className="w-3.5 h-3.5" />
                                        <span>Copiar código</span>
                                    </button>
                                    {linkConvite && (
                                        <button
                                            type="button"
                                            onClick={() => copiarTexto(linkConvite, 'Link de convite copiado!')}
                                            className="bg-violet-700 hover:bg-violet-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                                        >
                                            <Icon name="link" className="w-3.5 h-3.5" />
                                            <span>Copiar link</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Membros */}
                        <div className="space-y-2">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Membros ({membrosCasa.length})</h3>
                            <div className="space-y-1.5 max-h-44 overflow-y-auto">
                                {membrosCasa.map((m) => (
                                    <div key={m.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 bg-white">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            {m.photoURL ? (
                                                <img src={m.photoURL} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                                                    {(m.nome || 'M').charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-800 truncate">
                                                    {m.nome} {user && m.id === user.uid && <span className="text-[10px] text-violet-700">(Você)</span>}
                                                </p>
                                                {m.email && <p className="text-[10px] text-slate-400 truncate">{m.email}</p>}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${m.role === 'owner' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                                                {m.role === 'owner' ? 'Dono' : 'Membro'}
                                            </span>
                                            {ehOwner && user && m.id !== user.uid && (
                                                <button type="button" onClick={() => removerMembro(m)} disabled={ocupado} className="text-slate-400 hover:text-rose-600 p-1" title="Remover membro">
                                                    <Icon name="trash-2" className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Trocar / Adicionar outra casa */}
                        <div className="space-y-2.5 pt-2 border-t border-slate-100">
                            {minhasCasas.length > 1 && (
                                <div className="space-y-1.5">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Suas Casas</h3>
                                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                                        {minhasCasas.map((hh) => {
                                            const ativa = casaAtiva && hh.id === casaAtiva.id;
                                            return (
                                                <div key={hh.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                                                    <span className="text-xs font-bold text-slate-800 truncate">{hh.name || 'Casa'}</span>
                                                    {ativa ? (
                                                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Ativa</span>
                                                    ) : (
                                                        <button type="button" onClick={() => trocarCasa(hh.id)} disabled={ocupado} className="text-[11px] font-bold text-violet-700 hover:underline">
                                                            Trocar
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setAcaoExtra((a) => a === 'criar' ? null : 'criar')}
                                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                                >
                                    <Icon name="plus" className="w-3.5 h-3.5" />
                                    <span>Criar outra casa</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAcaoExtra((a) => a === 'entrar' ? null : 'entrar')}
                                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                                >
                                    <Icon name="arrow-right" className="w-3.5 h-3.5" />
                                    <span>Entrar com código</span>
                                </button>
                            </div>

                            {acaoExtra === 'criar' && (
                                <form onSubmit={criarOutraCasa} className="flex gap-2 pt-1">
                                    <input
                                        type="text"
                                        required
                                        maxLength={50}
                                        value={nomeNovaCasa}
                                        onChange={(e) => setNomeNovaCasa(e.target.value)}
                                        placeholder="Nome da nova casa..."
                                        className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                                    />
                                    <button type="submit" disabled={ocupado} className="bg-violet-700 text-white px-4 py-2 rounded-xl text-xs font-bold">Criar</button>
                                </form>
                            )}

                            {acaoExtra === 'entrar' && (
                                <form onSubmit={entrarOutraCasa} className="flex gap-2 pt-1">
                                    <input
                                        type="text"
                                        required
                                        maxLength={12}
                                        value={codigoConvite}
                                        onChange={(e) => setCodigoConvite(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                                        placeholder="Código de convite..."
                                        className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono uppercase"
                                    />
                                    <button type="submit" disabled={ocupado} className="bg-violet-700 text-white px-4 py-2 rounded-xl text-xs font-bold">Entrar</button>
                                </form>
                            )}
                        </div>

                        {/* Sair da casa */}
                        <div className="pt-2 border-t border-slate-100 flex justify-between items-center gap-2">
                            <button type="button" onClick={sairDaCasa} disabled={ocupado} className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1">
                                <Icon name="log-out" className="w-3.5 h-3.5" />
                                <span>Sair desta casa</span>
                            </button>
                            <button type="button" onClick={onClose} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold">
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        function ModalInstrucoesIOS({ onClose }) {
            return (
                <div className="fixed inset-0 z-[75] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={onClose}>
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 sm:p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <img src="./icons/icon-192.png" alt="The One Hub" className="w-11 h-11 rounded-2xl border border-slate-200 bg-white shrink-0" />
                                <div className="min-w-0">
                                    <h3 className="text-base font-bold text-slate-800">Instalar no iPhone / iPad</h3>
                                    <p className="text-xs text-slate-500">Adicione à tela inicial pelo Safari</p>
                                </div>
                            </div>
                            <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1" aria-label="Fechar">
                                <Icon name="x" className="w-5 h-5" />
                            </button>
                        </div>
                        <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                            <li className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                                <span>Certifique-se de abrir o app no <strong>Safari</strong>.</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                                <span>Toque em <strong>Compartilhar</strong> (ícone de quadrado com seta para cima na barra do Safari).</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                                <span>Role e toque em <strong>Adicionar à Tela de Início</strong> e depois em <strong>Adicionar</strong>.</span>
                            </li>
                        </ol>
                        <button type="button" onClick={onClose} className="w-full neu-pill-accent py-2.5 rounded-xl text-xs sm:text-sm font-bold">
                            Entendi
                        </button>
                    </div>
                </div>
            );
        }

        function App() {
            const [user, setUser] = useState(null);
            const [authPronto, setAuthPronto] = useState(false);
            const [erroLogin, setErroLogin] = useState('');
            const [userProfile, setUserProfile] = useState(null);
            const [perfilPronto, setPerfilPronto] = useState(false);
            const [casaAtiva, setCasaAtiva] = useState(null);
            const [casaPronta, setCasaPronta] = useState(false);
            const [minhasCasas, setMinhasCasas] = useState([]);
            const [modalCasaAberto, setModalCasaAberto] = useState(false);
            const [conviteUrl, setConviteUrl] = useState(() => {
                try {
                    return (new URLSearchParams(window.location.search).get('convite') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
                } catch (e) { return ''; }
            });
            const [toast, setToast] = useState(null);
            const [moduloAtivo, setModuloAtivo] = useState('inicio');
            const [destinoSubAba, setDestinoSubAba] = useState(null);
            const [timerEstudo, setTimerEstudo] = useState(null);
            const [descansoTreino, setDescansoTreino] = useState(null);
            const [arteFundo, setArteFundo] = useState('');
            const [seletorFundoAberto, setSeletorFundoAberto] = useState(false);
            const [temaSelecionado, setTemaSelecionado] = useState('padrao');
            const [corPadrao, setCorPadrao] = useState(() => {
                try {
                    const attr = document.documentElement.getAttribute('data-cor');
                    if (attr && CORES_TEMA_PADRAO.some((c) => c.id === attr)) return attr;
                    const salvo = localStorage.getItem('cc2_accent_last');
                    if (salvo && CORES_TEMA_PADRAO.some((c) => c.id === salvo)) return salvo;
                } catch (e) {}
                return 'petroleo';
            });
            const [seletorTemaAberto, setSeletorTemaAberto] = useState(false);
            const [pwaMode, setPwaMode] = useState(() => (window.__hubPwa ? window.__hubPwa.getMode() : null));
            const [modalInstallIosAberto, setModalInstallIosAberto] = useState(false);
            const configRef = React.useRef(null);
            const conviteAutoAbertoRef = React.useRef(false);

            useEffect(() => {
                const syncPwa = () => setPwaMode(window.__hubPwa ? window.__hubPwa.getMode() : null);
                window.addEventListener('hub-pwa-change', syncPwa);
                syncPwa();
                return () => window.removeEventListener('hub-pwa-change', syncPwa);
            }, []);

            useEffect(() => {
                if (!seletorTemaAberto) return;
                const onKeyDown = (e) => { if (e.key === 'Escape') setSeletorTemaAberto(false); };
                const onMouseDown = (e) => {
                    if (configRef.current && !configRef.current.contains(e.target)) {
                        setSeletorTemaAberto(false);
                    }
                };
                document.addEventListener('keydown', onKeyDown);
                document.addEventListener('mousedown', onMouseDown);
                return () => {
                    document.removeEventListener('keydown', onKeyDown);
                    document.removeEventListener('mousedown', onMouseDown);
                };
            }, [seletorTemaAberto]);

            const instalarApp = async () => {
                setSeletorTemaAberto(false);
                const modo = window.__hubPwa ? window.__hubPwa.getMode() : pwaMode;
                if (modo === 'ios') {
                    setModalInstallIosAberto(true);
                    return;
                }
                if (modo === 'prompt' && window.__hubPwa) {
                    const res = await window.__hubPwa.promptInstall();
                    if (res && res.outcome === 'accepted') {
                        mostrarToast('App instalado com sucesso!');
                    }
                    setPwaMode(window.__hubPwa.getMode());
                }
            };

            const abrirModulo = (id, subAba = null, acao = null) => {
                setModuloAtivo(id);
                if (subAba || acao) {
                    setDestinoSubAba({ modulo: id, aba: subAba, acao, token: Date.now() });
                } else {
                    setDestinoSubAba(null);
                }
            };

            const temaAtivo = TEMAS_DISPONIVEIS.some((t) => t.id === temaSelecionado) ? temaSelecionado : 'padrao';
            const corAtiva = CORES_TEMA_PADRAO.some((c) => c.id === corPadrao) ? corPadrao : 'petroleo';
            const artesTema = ARTES_POR_TEMA[temaAtivo] || null;
            const temSeletorFundo = Boolean(artesTema);

            const mostrarToast = (msg, tipo = 'sucesso') => {
                setToast({ msg, tipo });
                setTimeout(() => setToast(null), 3500);
            };

            const executar = async (fn, erroMsg = 'Não foi possível concluir a operação.') => {
                try { await fn(); return true; }
                catch (err) { console.error(err); mostrarToast(erroMsg, 'erro'); return false; }
            };

            const sair = () => {
                const msg = CB.isGuest
                    ? 'Sair do modo convidado e voltar para a tela de login? Seus dados locais continuam salvos neste aparelho.'
                    : 'Sair da sua conta neste aparelho?';
                if (confirm(msg)) {
                    try {
                        localStorage.removeItem('cc2_accent_last');
                        localStorage.removeItem('cc2_theme_last');
                    } catch (e) {}
                    CB.signOut();
                }
            };

            useEffect(() => {
                return CB.onAuthChange((u) => {
                    setUser(u || null);
                    setAuthPronto(true);
                });
            }, []);

            // Perfil do usuário (users/{uid})
            useEffect(() => {
                if (!user || !user.uid) {
                    setUserProfile(null);
                    setPerfilPronto(false);
                    setCasaAtiva(null);
                    setCasaPronta(false);
                    setMinhasCasas([]);
                    CB.setActiveHouseholdId(null);
                    return;
                }
                let ativo = true;
                let unsub = null;
                setPerfilPronto(false);
                CB.ensureUserProfile(user)
                    .then(() => {
                        if (!ativo) return;
                        unsub = CB.subscribeUserProfile(user.uid, (prof) => {
                            if (!ativo) return;
                            setUserProfile(prof || { uid: user.uid, activeHouseholdId: null, householdIds: [] });
                            CB.setActiveHouseholdId(prof && prof.activeHouseholdId ? prof.activeHouseholdId : null);
                            setPerfilPronto(true);
                        }, (err) => {
                            console.error('Erro perfil usuário:', err);
                            if (ativo) setPerfilPronto(true);
                        });
                    })
                    .catch((err) => {
                        console.error('Erro ao garantir perfil:', err);
                        if (ativo) setPerfilPronto(true);
                    });
                return () => {
                    ativo = false;
                    if (unsub) unsub();
                };
            }, [user && user.uid]);

            // Casa ativa (households/{householdId})
            const activeHouseholdId = (userProfile && userProfile.activeHouseholdId) || null;
            useEffect(() => {
                if (!user || !user.uid || !perfilPronto) return;
                if (!activeHouseholdId) {
                    CB.setActiveHouseholdId(null);
                    setCasaAtiva(null);
                    setCasaPronta(true);
                    return;
                }
                CB.setActiveHouseholdId(activeHouseholdId);
                setCasaPronta(false);
                let ativo = true;
                const tratarPerdaAcesso = () => {
                    if (!ativo) return;
                    const restantes = ((userProfile && userProfile.householdIds) || []).filter((id) => id !== activeHouseholdId);
                    const proxima = restantes[0] || null;
                    CB.setActiveHouseholdId(proxima);
                    CB.updateUserProfile(user.uid, { householdIds: restantes, activeHouseholdId: proxima }).catch(() => {});
                    setCasaAtiva(null);
                    setCasaPronta(true);
                    mostrarToast('Seu acesso à casa anterior foi encerrado.', 'erro');
                };
                const unsub = CB.subscribeHousehold(activeHouseholdId, (hh) => {
                    if (!ativo) return;
                    const membros = (hh && Array.isArray(hh.memberUids)) ? hh.memberUids : [];
                    if (!hh || !membros.includes(user.uid)) {
                        tratarPerdaAcesso();
                        return;
                    }
                    setCasaAtiva(hh);
                    setCasaPronta(true);
                }, (err) => {
                    console.error('Erro casa ativa:', err);
                    if (err && err.code === 'permission-denied') {
                        tratarPerdaAcesso();
                    } else if (ativo) {
                        setCasaPronta(true);
                    }
                });
                return () => {
                    ativo = false;
                    if (unsub) unsub();
                };
            }, [user && user.uid, perfilPronto, activeHouseholdId]);

            const carregarMinhasCasas = React.useCallback(async () => {
                const ids = (userProfile && Array.isArray(userProfile.householdIds)) ? userProfile.householdIds : [];
                if (ids.length === 0) { setMinhasCasas([]); return; }
                const lista = await Promise.all(ids.map((id) => CB.getHousehold(id).catch(() => null)));
                setMinhasCasas(lista.filter(Boolean));
            }, [userProfile && JSON.stringify(userProfile.householdIds || [])]);

            useEffect(() => {
                if (modalCasaAberto || (userProfile && userProfile.householdIds && userProfile.householdIds.length > 1)) {
                    carregarMinhasCasas();
                }
            }, [modalCasaAberto, carregarMinhasCasas]);

            useEffect(() => {
                if (!conviteUrl || !casaAtiva || conviteAutoAbertoRef.current) return;
                if (casaAtiva.inviteCode !== conviteUrl) {
                    conviteAutoAbertoRef.current = true;
                    setModalCasaAberto(true);
                }
            }, [conviteUrl, casaAtiva]);

            const membrosCasa = React.useMemo(() => {
                if (!casaAtiva) return [];
                const map = casaAtiva.members || {};
                const uids = Array.isArray(casaAtiva.memberUids) ? casaAtiva.memberUids : Object.keys(map);
                return uids.map((id) => {
                    const m = map[id] || {};
                    return {
                        id,
                        uid: id,
                        nome: m.nome || m.displayName || (m.email ? m.email.split('@')[0] : 'Membro'),
                        email: m.email || '',
                        photoURL: m.photoURL || '',
                        role: m.role || (casaAtiva.ownerUid === id ? 'owner' : 'member'),
                        joinedAt: m.joinedAt || ''
                    };
                }).sort((a, b) => (a.role === 'owner' ? -1 : b.role === 'owner' ? 1 : a.nome.localeCompare(b.nome)));
            }, [casaAtiva]);

            const limparConviteDaUrl = () => {
                if (!conviteUrl) return;
                setConviteUrl('');
                try { window.history.replaceState({}, '', window.location.pathname); } catch (e) {}
            };

            // Persistência isolada por UID do tema e imagem de fundo
            useEffect(() => {
                if (!authPronto) return;
                if (!user || !user.uid) {
                    setTemaSelecionado('padrao');
                    return;
                }
                const temaPerfil = userProfile && userProfile.theme;
                if (temaPerfil && TEMAS_DISPONIVEIS.some((t) => t.id === temaPerfil)) {
                    setTemaSelecionado(temaPerfil);
                    try {
                        localStorage.setItem(`cc2_theme_${user.uid}`, temaPerfil);
                        localStorage.setItem('cc2_theme_last', temaPerfil);
                    } catch (e) {}
                    return;
                }
                try {
                    const salvo = localStorage.getItem(`cc2_theme_${user.uid}`);
                    if (salvo && TEMAS_DISPONIVEIS.some((t) => t.id === salvo)) {
                        setTemaSelecionado(salvo);
                        localStorage.setItem('cc2_theme_last', salvo);
                        return;
                    }
                } catch (e) {}
                setTemaSelecionado('padrao');
                try { localStorage.setItem('cc2_theme_last', 'padrao'); } catch (e) {}
            }, [authPronto, user && user.uid, userProfile && userProfile.theme]);

            // Persistência isolada por UID da cor do tema padrão
            useEffect(() => {
                if (!authPronto) return;
                if (!user || !user.uid) {
                    setCorPadrao('petroleo');
                    return;
                }
                const corPerfil = userProfile && userProfile.defaultColor;
                if (corPerfil && CORES_TEMA_PADRAO.some((c) => c.id === corPerfil)) {
                    setCorPadrao(corPerfil);
                    try {
                        localStorage.setItem(`cc2_accent_${user.uid}`, corPerfil);
                        localStorage.setItem('cc2_accent_last', corPerfil);
                    } catch (e) {}
                    return;
                }
                try {
                    const salvo = localStorage.getItem(`cc2_accent_${user.uid}`);
                    if (salvo && CORES_TEMA_PADRAO.some((c) => c.id === salvo)) {
                        setCorPadrao(salvo);
                        localStorage.setItem('cc2_accent_last', salvo);
                        return;
                    }
                } catch (e) {}
                setCorPadrao('petroleo');
                try { localStorage.setItem('cc2_accent_last', 'petroleo'); } catch (e) {}
            }, [authPronto, user && user.uid, userProfile && userProfile.defaultColor]);

            const selecionarTema = (novoTema) => {
                const valido = TEMAS_DISPONIVEIS.some((t) => t.id === novoTema) ? novoTema : 'padrao';
                setTemaSelecionado(valido);
                setSeletorTemaAberto(false);
                try { localStorage.setItem('cc2_theme_last', valido); } catch (e) {}
                if (user && user.uid) {
                    try { localStorage.setItem(`cc2_theme_${user.uid}`, valido); } catch (e) {}
                    CB.updateUserProfile(user.uid, { theme: valido }).catch(() => {});
                }
            };

            const selecionarCorPadrao = (novaCor) => {
                const valida = CORES_TEMA_PADRAO.some((c) => c.id === novaCor) ? novaCor : 'petroleo';
                setCorPadrao(valida);
                try { localStorage.setItem('cc2_accent_last', valida); } catch (e) {}
                if (user && user.uid) {
                    try { localStorage.setItem(`cc2_accent_${user.uid}`, valida); } catch (e) {}
                    CB.updateUserProfile(user.uid, { defaultColor: valida }).catch(() => {});
                }
            };

            useEffect(() => {
                TEMA_CLASSES.forEach((c) => document.body.classList.remove(c));
                if (temaAtivo !== 'padrao') document.body.classList.add(`tema-${temaAtivo}`);
                return () => TEMA_CLASSES.forEach((c) => document.body.classList.remove(c));
            }, [temaAtivo]);

            useEffect(() => {
                if (!authPronto) return;
                if (temaAtivo === 'padrao' && corAtiva !== 'petroleo') {
                    document.documentElement.setAttribute('data-cor', corAtiva);
                } else {
                    document.documentElement.removeAttribute('data-cor');
                }
            }, [authPronto, corAtiva, temaAtivo]);

            useEffect(() => {
                document.body.classList.toggle('inicio-ativa', moduloAtivo === 'inicio');
                return () => document.body.classList.remove('inicio-ativa');
            }, [moduloAtivo]);

            useEffect(() => {
                if (!user || !user.uid || !temSeletorFundo) return;
                const padraoTema = temaAtivo === 'comic' ? 'central' : 'mascote';
                try {
                    const salvo = localStorage.getItem(`cc2_${temaAtivo}_bg_${user.uid}`);
                    setArteFundo(salvo !== null ? salvo : padraoTema);
                } catch (e) { setArteFundo(padraoTema); }
            }, [user && user.uid, temaAtivo, temSeletorFundo]);

            useEffect(() => {
                if (!artesTema) {
                    document.body.style.setProperty('--comic-bg-art', 'none');
                    return;
                }
                const item = artesTema.find((a) => a.id === arteFundo);
                document.body.style.setProperty('--comic-bg-art', item && item.src ? `url('${item.src}')` : 'none');
                if (user && user.uid) {
                    try { localStorage.setItem(`cc2_${temaAtivo}_bg_${user.uid}`, arteFundo); } catch (e) {}
                }
            }, [artesTema, temaAtivo, arteFundo, user && user.uid]);

            // Persistência isolada por UID do cronômetro de estudos
            useEffect(() => {
                if (!user || !user.uid) { setTimerEstudo(null); return; }
                try {
                    const salvo = localStorage.getItem(`cc2_estudo_timer_${user.uid}`);
                    setTimerEstudo(salvo ? JSON.parse(salvo) : null);
                } catch (e) { setTimerEstudo(null); }
            }, [user && user.uid]);

            useEffect(() => {
                if (!user || !user.uid) return;
                try {
                    const k = `cc2_estudo_timer_${user.uid}`;
                    if (timerEstudo) localStorage.setItem(k, JSON.stringify(timerEstudo));
                    else localStorage.removeItem(k);
                } catch (e) {}
            }, [timerEstudo, user && user.uid]);

            // Persistência isolada por UID do timer de descanso de Treinos
            useEffect(() => {
                if (!user || !user.uid) { setDescansoTreino(null); return; }
                try {
                    const salvo = localStorage.getItem(`cc2_treino_descanso_${user.uid}`);
                    if (!salvo) { setDescansoTreino(null); return; }
                    const parsed = JSON.parse(salvo);
                    if (!parsed || !parsed.fim_ms || (Date.now() - parsed.fim_ms > 30 * 60 * 1000)) {
                        localStorage.removeItem(`cc2_treino_descanso_${user.uid}`);
                        setDescansoTreino(null);
                    } else if (Date.now() >= parsed.fim_ms && !parsed.notificado) {
                        const atrasoMs = Date.now() - parsed.fim_ms;
                        if (atrasoMs < 15000 && window.notificarFimDescanso) {
                            window.notificarFimDescanso(parsed);
                        }
                        setDescansoTreino({ ...parsed, notificado: true });
                    } else {
                        setDescansoTreino(parsed);
                    }
                } catch (e) { setDescansoTreino(null); }
            }, [user && user.uid]);

            useEffect(() => {
                if (!user || !user.uid) return;
                try {
                    const k = `cc2_treino_descanso_${user.uid}`;
                    if (descansoTreino) localStorage.setItem(k, JSON.stringify(descansoTreino));
                    else localStorage.removeItem(k);
                } catch (e) {}
            }, [descansoTreino, user && user.uid]);

            if (!authPronto) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Carregando...</div>;

            if (!user) {
                return (
                    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
                        <div className="bg-white rounded-3xl shadow-lg p-8 max-w-sm w-full text-center space-y-4 border border-slate-200">
                            <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-violet-100 text-violet-800 px-3 py-1 rounded-full">
                                Beta Fechado
                            </span>
                            <div className="mx-auto bg-violet-700 w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow">
                                <Icon name="home" className="w-7 h-7" />
                            </div>
                            <div className="space-y-1.5">
                                <h1 className="text-xl font-bold text-violet-800">The One Hub</h1>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Entre com sua conta Google para criar sua casa ou acessar uma casa existente com código de convite.
                                </p>
                            </div>
                            {conviteUrl && (
                                <div className="bg-violet-50 border border-violet-200 text-violet-800 rounded-2xl px-3 py-2 text-xs font-semibold">
                                    Convite detectado: <code className="font-mono font-bold">{conviteUrl}</code> — entre com sua conta Google para continuar.
                                </div>
                            )}
                            {erroLogin && <p className="text-xs text-rose-600">{erroLogin}</p>}
                            <button onClick={async () => { try { setErroLogin(''); await CB.signIn(); } catch (e) { setErroLogin('Erro ao entrar: ' + e.message); } }} className="w-full bg-violet-700 hover:bg-violet-600 text-white py-3 rounded-xl text-sm font-bold shadow">
                                Entrar com Google
                            </button>
                            <div className="flex items-center gap-3 text-[11px] text-slate-400">
                                <span className="h-px flex-1 bg-slate-200" />
                                <span>ou</span>
                                <span className="h-px flex-1 bg-slate-200" />
                            </div>
                            <button
                                type="button"
                                onClick={async () => { try { setErroLogin(''); await CB.signInAsGuest(); } catch (e) { setErroLogin('Erro ao entrar como convidado: ' + e.message); } }}
                                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                            >
                                <Icon name="user" className="w-4 h-4" />
                                <span>Entrar como convidado</span>
                            </button>
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                                No modo convidado, seus dados ficam salvos apenas neste aparelho (sem conta Google e sem sincronização na nuvem).
                            </p>
                        </div>
                    </div>
                );
            }

            if (!perfilPronto) {
                return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Carregando seu perfil...</div>;
            }

            if (!activeHouseholdId) {
                return (
                    <>
                        {toast && (
                            <div className={`fixed top-4 right-4 z-[60] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-2 ${toast.tipo === 'erro' ? 'bg-rose-700' : 'bg-violet-700'}`}>
                                <Icon name={toast.tipo === 'erro' ? 'alert-circle' : 'check-circle'} className="w-5 h-5" />
                                <span className="font-medium text-xs sm:text-sm">{toast.msg}</span>
                            </div>
                        )}
                        <OnboardingCasa
                            user={user}
                            conviteInicial={conviteUrl}
                            onConcluido={() => limparConviteDaUrl()}
                            onSair={sair}
                            mostrarToast={mostrarToast}
                        />
                    </>
                );
            }

            if (!casaPronta || !casaAtiva) {
                return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Carregando sua casa...</div>;
            }

            return (
                <>
                    {toast && (
                        <div className={`fixed top-4 right-4 z-[60] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-2 ${toast.tipo === 'erro' ? 'bg-rose-700' : 'bg-violet-700'}`}>
                            <Icon name={toast.tipo === 'erro' ? 'alert-circle' : 'check-circle'} className="w-5 h-5" />
                            <span className="font-medium text-xs sm:text-sm">{toast.msg}</span>
                        </div>
                    )}

                    <header className={`hub-topbar sticky top-0 z-30 ${(moduloAtivo !== 'inicio') ? 'md:pl-[264px]' : ''}`}>
                        <div className="max-w-6xl mx-auto px-4 md:px-7 py-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
                            {/* Linha superior no mobile / controles à direita no desktop */}
                            <div className="order-1 lg:order-2 flex items-center justify-between lg:justify-end gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => abrirModulo('inicio')}
                                    className="lg:hidden flex items-center gap-2 text-sm font-bold tracking-tight active:scale-[0.98] transition-transform"
                                >
                                    <span className="w-7 h-7 rounded-lg text-white flex items-center justify-center shrink-0" style={{ background: 'var(--primary)' }}>
                                        <Icon name="home" className="w-3.5 h-3.5" />
                                    </span>
                                    <span>The One Hub</span>
                                </button>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setModalCasaAberto(true)}
                                        className="neu-icon-btn min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                                        title={`Casa ativa: ${casaAtiva.name} (${membrosCasa.length} membro(s))`}
                                    >
                                        <Icon name="users" className="w-3.5 h-3.5" />
                                        <span className="max-w-[96px] sm:max-w-[150px] truncate">{casaAtiva.name}</span>
                                        <span className="text-[11px] opacity-65 tabular-nums">{membrosCasa.length}</span>
                                    </button>

                                    <div ref={configRef} className="relative shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => { setSeletorTemaAberto((v) => !v); setSeletorFundoAberto(false); }}
                                            className="neu-icon-btn min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                                            title="Configurações"
                                            aria-label="Configurações"
                                            aria-expanded={seletorTemaAberto}
                                        >
                                            <Icon name="settings" className="w-3.5 h-3.5" />
                                            <span className="hidden sm:inline">Configurações</span>
                                        </button>
                                        {seletorTemaAberto && (
                                            <div className="neu-card absolute right-0 top-11 z-50 w-72 sm:w-80 rounded-2xl p-3 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold">Configurações</span>
                                                    <button type="button" onClick={() => setSeletorTemaAberto(false)} className="p-1 opacity-70 hover:opacity-100" aria-label="Fechar configurações">
                                                        <Icon name="x" className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <span className="block text-[11px] font-semibold opacity-65 px-0.5">Tema visual</span>
                                                    <div className="grid grid-cols-2 gap-1.5">
                                                        {TEMAS_DISPONIVEIS.map((t) => (
                                                            <button
                                                                key={t.id}
                                                                type="button"
                                                                onClick={() => selecionarTema(t.id)}
                                                                className={`min-h-[36px] flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition ${
                                                                    temaAtivo === t.id ? 'neu-pill-lime' : 'hover:bg-slate-100 border border-slate-200/70'
                                                                }`}
                                                            >
                                                                <span className="flex items-center gap-1.5 min-w-0">
                                                                    <Icon name={t.icone} className="w-3.5 h-3.5 shrink-0" />
                                                                    <span className="truncate">{t.nome}</span>
                                                                </span>
                                                                {temaAtivo === t.id && <Icon name="check" className="w-3.5 h-3.5 shrink-0" />}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                {temaAtivo === 'padrao' && (
                                                    <div className="pt-2.5 border-t border-slate-200/80 space-y-1.5">
                                                        <span className="block text-[11px] font-semibold opacity-65 px-0.5">Cor do tema padrão</span>
                                                        <div className="grid grid-cols-2 gap-1.5">
                                                            {CORES_TEMA_PADRAO.map((c) => {
                                                                const ativa = corAtiva === c.id;
                                                                return (
                                                                    <button
                                                                        key={c.id}
                                                                        type="button"
                                                                        onClick={() => selecionarCorPadrao(c.id)}
                                                                        aria-pressed={ativa}
                                                                        className={`min-h-[36px] flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition border ${
                                                                            ativa ? 'border-violet-700 bg-violet-50 text-violet-900' : 'border-slate-200/70 hover:bg-slate-100 text-slate-700'
                                                                        }`}
                                                                    >
                                                                        <span className="flex items-center gap-2 min-w-0">
                                                                            <span className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0" style={{ background: c.swatch }} />
                                                                            <span className="truncate">{c.nome}</span>
                                                                        </span>
                                                                        {ativa && <Icon name="check" className="w-3.5 h-3.5 shrink-0 text-violet-700" />}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}
                                                {pwaMode && (
                                                    <div className="pt-2.5 border-t border-slate-200/80 space-y-1.5">
                                                        <span className="block text-[11px] font-semibold opacity-65 px-0.5">Aplicativo</span>
                                                        <button
                                                            type="button"
                                                            onClick={instalarApp}
                                                            className="w-full neu-pill-accent min-h-[38px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                                                        >
                                                            <Icon name="download" className="w-3.5 h-3.5" />
                                                            <span>Instalar app</span>
                                                        </button>
                                                    </div>
                                                )}
                                                {CB.canSignOut && (
                                                    <div className="pt-2.5 border-t border-slate-200/80 space-y-1.5">
                                                        <span className="block text-[11px] font-semibold opacity-65 px-0.5">Conta</span>
                                                        <p className="text-[11px] opacity-70 truncate px-0.5">
                                                            {CB.isGuest ? 'Modo convidado (salvo só neste aparelho)' : (user.email || user.displayName || 'Conta Google')}
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() => { setSeletorTemaAberto(false); sair(); }}
                                                            className="w-full min-h-[36px] px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200/80 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 flex items-center justify-center gap-2 transition"
                                                        >
                                                            <Icon name="log-out" className="w-3.5 h-3.5" />
                                                            <span>{CB.isGuest ? 'Entrar com Google / Sair' : 'Sair da conta'}</span>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {temSeletorFundo && (
                                        <div className="relative shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => { setSeletorFundoAberto((v) => !v); setSeletorTemaAberto(false); }}
                                                className="neu-icon-btn min-h-[36px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                                                title="Alterar imagem de fundo"
                                            >
                                                <Icon name="image" className="w-3.5 h-3.5" />
                                                <span className="hidden sm:inline">Fundo</span>
                                            </button>
                                            {seletorFundoAberto && (
                                                <div className="neu-card absolute right-0 top-11 z-50 w-64 rounded-2xl p-3">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-xs font-semibold">Imagem de fundo</span>
                                                        <button type="button" onClick={() => setSeletorFundoAberto(false)} className="p-1 opacity-70 hover:opacity-100" aria-label="Fechar">
                                                            <Icon name="x" className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-1.5 max-h-60 overflow-y-auto">
                                                        {artesTema.map((art) => (
                                                            <button
                                                                key={art.id || 'none'}
                                                                type="button"
                                                                onClick={() => { setArteFundo(art.id); setSeletorFundoAberto(false); }}
                                                                className={`p-1 text-[10px] font-semibold text-center transition border rounded-lg ${
                                                                    arteFundo === art.id ? 'neu-pill-lime' : 'border-slate-200 bg-white hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                {art.src ? (
                                                                    <img src={art.src} alt={art.nome} className="w-full h-10 object-cover rounded-sm mb-1" />
                                                                ) : (
                                                                    <div className="w-full h-10 flex items-center justify-center bg-slate-100 rounded-sm mb-1 text-[10px] text-slate-400">Nenhum</div>
                                                                )}
                                                                <span className="block truncate">{art.nome}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Trilho de navegação das 9 áreas */}
                            <nav aria-label="Áreas principais" className="order-2 lg:order-1 flex items-center gap-1 overflow-x-auto no-scrollbar -mx-1 px-1">
                                {AREAS_HUB.map(area => (
                                    <button
                                        key={area.id}
                                        type="button"
                                        onClick={() => abrirModulo(area.id)}
                                        className={`hub-tab flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap active:scale-[0.98] ${
                                            moduloAtivo === area.id ? 'ativo font-bold' : ''
                                        }`}
                                    >
                                        <Icon name={area.icone} className="w-3.5 h-3.5" />
                                        <span>{area.nome}</span>
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </header>

                    <React.Fragment key={casaAtiva.id}>
                    {moduloAtivo === 'inicio' && (
                        <ModuloInicio
                            user={user}
                            temaAtivo={temaAtivo}
                            casaAtiva={casaAtiva}
                            membrosCasa={membrosCasa}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            onAbrirModulo={abrirModulo}
                            timerEstudo={timerEstudo}
                            descansoTreino={descansoTreino}
                            pwaMode={pwaMode}
                            onInstalarApp={instalarApp}
                        />
                    )}
                    {moduloAtivo === 'compras' && (
                        <ModuloCompras
                            user={user}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'compras' ? destinoSubAba : null}
                        />
                    )}
                    {moduloAtivo === 'treinos' && (
                        <ModuloTreinos
                            user={user}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            descansoTreino={descansoTreino}
                            setDescansoTreino={setDescansoTreino}
                            temaAtivo={temaAtivo}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'treinos' ? destinoSubAba : null}
                        />
                    )}
                    {moduloAtivo === 'estudos' && (
                        <ModuloEstudos
                            user={user}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            timerEstudo={timerEstudo}
                            setTimerEstudo={setTimerEstudo}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'estudos' ? destinoSubAba : null}
                        />
                    )}
                    {moduloAtivo === 'financas' && (
                        <ModuloFinancas
                            user={user}
                            temaAtivo={temaAtivo}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'financas' ? destinoSubAba : null}
                        />
                    )}
                    {moduloAtivo === 'casa' && (
                        <ModuloCasa
                            user={user}
                            temaAtivo={temaAtivo}
                            casaAtiva={casaAtiva}
                            membrosCasa={membrosCasa}
                            onAbrirModalCasa={() => setModalCasaAberto(true)}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'casa' ? destinoSubAba : null}
                        />
                    )}
                    {moduloAtivo === 'lazer' && (
                        <ModuloLazer
                            user={user}
                            temaAtivo={temaAtivo}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'lazer' ? destinoSubAba : null}
                        />
                    )}
                    {moduloAtivo === 'rotina' && (
                        <ModuloRotina
                            user={user}
                            temaAtivo={temaAtivo}
                            casaAtiva={casaAtiva}
                            membrosCasa={membrosCasa}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            onAbrirModulo={abrirModulo}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'rotina' ? destinoSubAba : null}
                        />
                    )}
                    {moduloAtivo === 'dieta' && ModuloDieta && (
                        <ModuloDieta
                            user={user}
                            temaAtivo={temaAtivo}
                            mostrarToast={mostrarToast}
                            executar={executar}
                            sair={sair}
                            subAbaInicial={destinoSubAba && destinoSubAba.modulo === 'dieta' ? destinoSubAba : null}
                        />
                    )}
                    </React.Fragment>
                    {modalInstallIosAberto && (
                        <ModalInstrucoesIOS onClose={() => setModalInstallIosAberto(false)} />
                    )}
                    {modalCasaAberto && (
                        <ModalMinhaCasa
                            user={user}
                            userProfile={userProfile}
                            casaAtiva={casaAtiva}
                            membrosCasa={membrosCasa}
                            minhasCasas={minhasCasas}
                            conviteInicial={conviteUrl}
                            onClose={() => { setModalCasaAberto(false); limparConviteDaUrl(); }}
                            onRecarregarCasas={carregarMinhasCasas}
                            mostrarToast={mostrarToast}
                        />
                    )}
                    {moduloAtivo !== 'estudos' && (
                        <MiniTimerGlobal
                            timerEstudo={timerEstudo}
                            onAbrirEstudos={() => setModuloAtivo('estudos')}
                        />
                    )}
                    <MiniTimerDescansoGlobal
                        descansoTreino={descansoTreino}
                        setDescansoTreino={setDescansoTreino}
                        visivel={moduloAtivo !== 'treinos'}
                        onAbrirTreinos={() => setModuloAtivo('treinos')}
                    />
                    {window.MonitorLembreteAguaGlobal && (
                        <window.MonitorLembreteAguaGlobal user={user} mostrarToast={mostrarToast} />
                    )}
                </>
            );
        }

        function BannerAtualizacao() {
            const [disponivel, setDisponivel] = useState(Boolean(window.__hubSwWaitingReg));
            useEffect(() => {
                const onUpdate = () => setDisponivel(true);
                window.addEventListener('hub-sw-update', onUpdate);
                if (window.__hubSwWaitingReg) setDisponivel(true);
                return () => window.removeEventListener('hub-sw-update', onUpdate);
            }, []);
            if (!disponivel) return null;
            return (
                <div className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-900 text-white shadow-2xl border border-slate-700 text-xs sm:text-sm max-w-[calc(100vw-24px)]">
                    <span className="font-semibold whitespace-nowrap">Nova versão disponível</span>
                    <button
                        type="button"
                        onClick={() => { if (window.__aplicarAtualizacaoHub) window.__aplicarAtualizacaoHub(); }}
                        className="px-3 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold whitespace-nowrap transition-colors"
                    >
                        Atualizar
                    </button>
                    <button
                        type="button"
                        aria-label="Fechar aviso"
                        onClick={() => setDisponivel(false)}
                        className="text-slate-400 hover:text-white font-bold px-1"
                    >
                        ✕
                    </button>
                </div>
            );
        }

        ReactDOM.createRoot(document.getElementById('root')).render(
            <>
                <App />
                <BannerAtualizacao />
            </>
        );
})();
