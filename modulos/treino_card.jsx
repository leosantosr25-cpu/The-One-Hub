(function () {
    const { useState, useEffect, useRef, useMemo } = React;
    const L = 1080, A = 1920;

    const FRASES = {
        engracada: [
            'Treino pago. O sofá que lute.',
            'Fui pelo shape, fiquei pelo ar-condicionado.',
            'Amanhã a escada é minha inimiga.',
            'Levantei peso. Agora levantar do sofá é outra história.',
            'Meu músculo pediu arrego. Recusado.',
            'O personal da minha cabeça mandou mais uma.',
            'Suei tanto que já conta como banho. Não conta.',
            'Hoje o halter perdeu.',
            'Treinei. Pode liberar a marmita dupla.',
            'Se eu sumir, procurem no leg press.'
        ],
        motivacional: [
            'Hoje você fez mais do que a preguiça queria.',
            'Uma série de cada vez, uma versão melhor por vez.',
            'Constância vence pressa.',
            'O treino de hoje é a força de amanhã.',
            'Você apareceu. Isso já é metade da vitória.',
            'Devagar também é para a frente.',
            'Disciplina é cumprir o combinado com você.',
            'Cada repetição conta a seu favor.',
            'Forte se constrói em dias comuns.',
            'Orgulho do que você fez hoje.'
        ]
    };

    const TEMAS = {
        padrao: { titulo: 'TREINO CONCLUÍDO', fonte: '"Barlow Condensed", sans-serif', texto: '"Inter", sans-serif', fundo: '#0f1f1f', painel: '#ffffff', tinta: '#10201f', suave: '#5b6b6a', destaque: '#c7f36b', sobre: '#ffffff', borda: null, raio: 36, arte: 'art/treinos.jpg' },
        comic: { titulo: 'MISSÃO: TREINO!', fonte: '"Bangers", cursive', texto: '"Inter", sans-serif', fundo: '#f5b800', painel: '#fdf6e3', tinta: '#141619', suave: '#4b4f57', destaque: '#ff4d2e', sobre: '#141619', borda: '#08090b', raio: 8, arte: 'art/treinos.jpg' },
        aventura: { titulo: 'MISSÃO CUMPRIDA', fonte: '"Fredoka", sans-serif', texto: '"Nunito", sans-serif', fundo: '#8fd3f4', painel: '#fffdf5', tinta: '#1f3a5f', suave: '#4a6384', destaque: '#f7c631', sobre: '#1f3a5f', borda: '#1f3a5f', raio: 48, arte: 'art/aventura/treinos.jpg' },
        gumball: { titulo: 'ARRASOU NO TREINO!', fonte: '"Fredoka", sans-serif', texto: '"Nunito", sans-serif', fundo: '#00a8e8', painel: '#ffffff', tinta: '#141b2d', suave: '#475569', destaque: '#ffd60a', sobre: '#ffffff', borda: '#141b2d', raio: 40, arte: 'art/gumball/treinos.jpg' }
    };

    // ==================== DADOS DO TREINO ====================
    // Conta só as séries marcadas como feitas. Treinos antigos sem nenhuma marcação contam todas.
    const seriesDaSessao = (sessao) => {
        const exs = sessao.exercicios || [];
        const algumaMarcada = exs.some((e) => (e.series || []).some((s) => s.concluida));
        const contarTodas = !algumaMarcada && sessao.contagem !== 'marcadas';
        return exs
            .map((e) => ({ ...e, series: (e.series || []).filter((s) => contarTodas || s.concluida) }))
            .filter((e) => e.series.length > 0);
    };
    const chaveEx = (e) => e.exercicio_id || e.nome;
    const maiorKg = (e) => Math.max(0, ...e.series.map((s) => Number(s.kg) || 0));
    const quando = (s) => String(s.inicio_iso || s.data || '');
    const volumeDe = (exs) => Math.round(exs.reduce((a, e) => a + e.series.reduce((b, s) => b + (Number(s.kg) || 0) * (Number(s.reps) || 0), 0), 0));
    const segundaDe = (iso) => {
        const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7));
        return dt.getTime();
    };
    const num = (v) => Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

    function resumirTreino(sessao, sessoes, metaSemanal) {
        const exs = seriesDaSessao(sessao);
        const anteriores = (sessoes || []).filter((s) => s.id !== sessao.id && quando(s) < quando(sessao));
        let topo = null;
        let recordes = 0;
        exs.forEach((e) => {
            const kg = maiorKg(e);
            if (kg > 0 && (!topo || kg > topo.kg)) topo = { kg, nome: e.nome };
            const antes = anteriores.flatMap((s) => seriesDaSessao(s).filter((x) => chaveEx(x) === chaveEx(e)).map(maiorKg));
            if (antes.length && kg > Math.max(...antes)) recordes++;
        });
        const volume = volumeDe(exs);
        const ultimoIgual = anteriores.filter((s) => s.titulo === sessao.titulo).sort((a, b) => quando(b).localeCompare(quando(a)))[0];
        const volAntes = ultimoIgual ? volumeDe(seriesDaSessao(ultimoIgual)) : 0;
        const naSemana = anteriores.filter((s) => s.data && segundaDe(s.data) === segundaDe(sessao.data)).length + 1;

        const conquistas = [];
        if (recordes > 0) conquistas.push(recordes === 1 ? 'Recorde de carga!' : `${recordes} recordes de carga!`);
        if (volAntes > 0 && volume > volAntes) conquistas.push(`+${num(volume - volAntes)} kg que da última vez`);
        if (metaSemanal) conquistas.push(naSemana >= metaSemanal ? `Meta da semana batida (${naSemana}/${metaSemanal})` : `${naSemana}º de ${metaSemanal} treinos na semana`);

        return {
            volume,
            series: exs.reduce((a, e) => a + e.series.length, 0),
            reps: exs.reduce((a, e) => a + e.series.reduce((b, s) => b + (Number(s.reps) || 0), 0), 0),
            duracao: Number(sessao.duracao_min) || 0,
            exercicios: exs.length,
            grupos: [...new Set(exs.map((e) => e.grupo).filter(Boolean))],
            topo,
            conquistas
        };
    }

    const listaNumeros = (r) => [
        r.volume > 0
            ? { id: 'volume', rotulo: 'Carga total', valor: `${num(r.volume)} kg` }
            : { id: 'volume', rotulo: 'Exercícios', valor: num(r.exercicios) },
        { id: 'series', rotulo: 'Séries', valor: num(r.series) },
        { id: 'duracao', rotulo: 'Duração', valor: `${r.duracao} min` },
        { id: 'reps', rotulo: 'Repetições', valor: num(r.reps) }
    ];

    // ==================== DESENHO ====================
    const caixa = (c, x, y, w, h, r) => {
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
    };
    const estrela = (c, x, y, raio, pontas, interno, cor, borda, giro = 0) => {
        c.beginPath();
        for (let i = 0; i < pontas * 2; i++) {
            const r = i % 2 ? raio * interno : raio;
            const a = (Math.PI * i) / pontas - Math.PI / 2 + giro;
            c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.closePath();
        c.fillStyle = cor; c.fill();
        if (borda) { c.strokeStyle = borda; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(); }
    };
    const halter = (c, x, y, giro, cor, borda) => {
        c.save(); c.translate(x, y); c.rotate(giro);
        [[-62, -10, 124, 20], [-78, -38, 26, 76], [52, -38, 26, 76], [-100, -24, 20, 48], [80, -24, 20, 48]].forEach(([a, b, w, h]) => {
            caixa(c, a, b, w, h, 7);
            c.fillStyle = cor; c.fill();
            if (borda) { c.strokeStyle = borda; c.lineWidth = 6; c.stroke(); }
        });
        c.restore();
    };
    const texto = (c, t, x, y, maxW, tam, fonte, peso, cor, alinhar = 'center') => {
        c.textAlign = alinhar; c.textBaseline = 'alphabetic'; c.fillStyle = cor;
        let s = tam;
        do { c.font = `${peso} ${s}px ${fonte}`; s -= 2; } while (c.measureText(t).width > maxW && s > 14);
        c.fillText(t, x, y);
    };
    const quebrar = (c, t, maxW) => {
        const linhas = [''];
        t.split(' ').forEach((p) => {
            const i = linhas.length - 1;
            const tentativa = linhas[i] ? `${linhas[i]} ${p}` : p;
            if (c.measureText(tentativa).width <= maxW || !linhas[i]) linhas[i] = tentativa;
            else linhas.push(p);
        });
        return linhas;
    };

    function fundoTema(c, id, t) {
        c.fillStyle = t.fundo; c.fillRect(0, 0, L, A);
        if (id === 'padrao') {
            const g = c.createLinearGradient(0, 0, L, A);
            g.addColorStop(0, '#1d3b3a'); g.addColorStop(1, '#081312');
            c.fillStyle = g; c.fillRect(0, 0, L, A);
        } else if (id === 'comic') {
            c.fillStyle = 'rgba(255,255,255,0.28)';
            for (let i = 0; i < 36; i += 2) {
                c.beginPath(); c.moveTo(540, 760);
                c.arc(540, 760, 1800, (i * Math.PI) / 18, ((i + 1) * Math.PI) / 18); c.fill();
            }
            c.fillStyle = 'rgba(8,9,11,0.14)';
            for (let y = 0; y < A; y += 30) for (let x = (y / 30) % 2 ? 15 : 0; x < L; x += 30) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
        } else if (id === 'aventura') {
            const g = c.createLinearGradient(0, 0, 0, A);
            g.addColorStop(0, '#8fd3f4'); g.addColorStop(1, '#c4ecd6');
            c.fillStyle = g; c.fillRect(0, 0, L, A);
            c.fillStyle = '#ffffff';
            [[30, 40], [1060, 250], [70, 1290], [1010, 1450]].forEach(([x, y]) => {
                [[0, 0, 62], [66, 14, 46], [-64, 18, 44]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); });
            });
        } else {
            const cores = ['#ffd60a', '#ff5c8d', '#22c55e', '#ffffff', '#ff7a00'];
            for (let i = 0; i < 130; i++) {
                if ((i * 631) % A > 1530) continue;
                c.save(); c.translate((i * 397) % L, (i * 631) % A); c.rotate(i);
                c.fillStyle = cores[i % cores.length];
                if (i % 3) { caixa(c, -18, -6, 36, 12, 6); c.fill(); } else { c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); }
                c.restore();
            }
        }
    }

    function enfeites(c, id, t) {
        if (id === 'padrao') {
            halter(c, 930, 1210, -0.5, t.destaque);
        } else if (id === 'comic') {
            estrela(c, 915, 300, 125, 12, 0.68, '#ff4d2e', t.borda, 0.2);
            texto(c, 'POW!', 915, 322, 160, 68, t.fonte, 400, '#ffffff');
            halter(c, 140, 1190, -0.45, '#00d8ff', t.borda);
        } else if (id === 'aventura') {
            estrela(c, 98, 275, 74, 5, 0.48, '#f7c631', t.borda, -0.2);
            estrela(c, 985, 345, 52, 5, 0.48, '#ff7eb6', t.borda, 0.3);
            estrela(c, 970, 1170, 82, 5, 0.48, '#f7c631', t.borda, 0.15);
            halter(c, 140, 1190, -0.4, '#ff8f85', t.borda);
        } else {
            // fitas adesivas e adesivos originais
            [[120, 262, -0.7], [960, 262, 0.7]].forEach(([x, y, g]) => {
                c.save(); c.translate(x, y); c.rotate(g); c.fillStyle = 'rgba(255,214,10,0.92)'; c.fillRect(-105, -28, 210, 56); c.restore();
            });
            estrela(c, 945, 1175, 100, 14, 0.82, '#ff5c8d', t.borda);
            texto(c, 'UHUU!', 945, 1192, 140, 48, t.fonte, 700, '#ffffff');
            halter(c, 150, 1185, -0.35, '#22c55e', t.borda);
        }
    }

    function fotoRecortada(c, img, x, y, w, h, zoom, desloc) {
        const escala = Math.max(w / img.width, h / img.height) * zoom;
        const iw = img.width * escala, ih = img.height * escala;
        c.drawImage(img, x - (iw - w) * (0.5 - desloc.x), y - (ih - h) * (0.5 - desloc.y), iw, ih);
    }

    function desenhar(canvas, { temaId, sessao, resumo, img, zoom, desloc, frase, visiveis }) {
        const c = canvas.getContext('2d');
        const t = TEMAS[temaId] || TEMAS.padrao;
        fundoTema(c, temaId, t);

        // Título
        if (t.borda) texto(c, t.titulo, 548, 138, 960, 112, t.fonte, temaId === 'comic' ? 400 : 700, t.borda);
        texto(c, t.titulo, 540, 130, 960, 112, t.fonte, temaId === 'comic' ? 400 : 800, temaId === 'padrao' ? t.destaque : '#ffffff');
        const [ano, mes, dia] = String(sessao.data || '').split('-');
        texto(c, `${sessao.titulo}  |  ${dia}/${mes}/${ano}`, 540, 196, 900, 38, t.texto, 700, t.sobre);

        // Foto
        const fx = 60, fy = 240, fw = 960, fh = 990;
        if (t.borda) { c.fillStyle = t.borda; caixa(c, fx - 6, fy + 10, fw + 30, fh + 20, t.raio + 10); c.fill(); }
        c.fillStyle = t.painel; caixa(c, fx - 12, fy - 12, fw + 24, fh + 24, t.raio + 8); c.fill();
        c.save(); caixa(c, fx, fy, fw, fh, t.raio); c.clip();
        c.fillStyle = '#000'; c.fillRect(fx, fy, fw, fh);
        if (img) fotoRecortada(c, img, fx, fy, fw, fh, zoom, desloc);
        c.restore();
        enfeites(c, temaId, t);

        // Números
        const itens = listaNumeros(resumo).filter((i) => visiveis[i.id]);
        if (itens.length) {
            const colunas = itens.length === 1 ? 1 : 2;
            const linhas = Math.ceil(itens.length / colunas);
            const alt = linhas === 1 ? 250 : 122;
            itens.forEach((it, i) => {
                const sozinho = colunas === 2 && i === itens.length - 1 && itens.length % 2 === 1;
                const w = colunas === 1 || sozinho ? 960 : 470;
                const x = 60 + (colunas === 2 && !sozinho ? (i % 2) * 490 : 0);
                const y = 1266 + Math.floor(i / colunas) * (alt + 16);
                c.fillStyle = t.painel; caixa(c, x, y, w, alt, Math.min(t.raio, 30)); c.fill();
                if (t.borda) { c.strokeStyle = t.borda; c.lineWidth = 6; c.stroke(); }
                texto(c, it.valor, x + w / 2, y + alt / 2 + 8, w - 40, 72, t.fonte, temaId === 'comic' ? 400 : 800, t.tinta);
                texto(c, it.rotulo, x + w / 2, y + alt - 16, w - 40, 28, t.texto, 600, t.suave);
            });
        }

        // Grupos e maior carga
        const detalhes = [];
        if (visiveis.topo && resumo.topo) detalhes.push(`Maior carga: ${num(resumo.topo.kg)} kg em ${resumo.topo.nome}`);
        if (visiveis.grupos) detalhes.push(`${resumo.exercicios} exercício(s)${resumo.grupos.length ? `: ${resumo.grupos.join(', ')}` : ''}`);
        detalhes.forEach((d, i) => texto(c, d, 540, 1578 + i * 44, 960, 32, t.texto, 700, t.sobre));

        // Conquista principal
        if (visiveis.conquistas && resumo.conquistas.length) {
            const linha = resumo.conquistas.slice(0, 2).join('  •  ');
            c.font = `800 32px ${t.texto}`;
            const w = Math.min(960, c.measureText(linha).width + 70);
            c.fillStyle = t.destaque; caixa(c, 540 - w / 2, 1650, w, 68, 34); c.fill();
            if (t.borda) { c.strokeStyle = t.borda; c.lineWidth = 5; c.stroke(); }
            texto(c, linha, 540, 1695, w - 40, 32, t.texto, 800, temaId === 'comic' ? '#ffffff' : t.tinta);
        }

        // Frase
        const corFrase = temaId === 'gumball' ? '#ffffff' : t.sobre;
        c.font = `700 52px ${t.texto}`;
        const linhas = quebrar(c, `“${frase}”`, 940).slice(0, 3);
        const base = 1810 - ((linhas.length - 1) * 58) / 2;
        linhas.forEach((ln, i) => texto(c, ln, 540, base + i * 58, 960, 52, t.texto, 700, corFrase));
    }

    // ==================== TELA ====================
    function CartaoTreino({ sessao, sessoes, metaSemanal, temaAtivo, onFechar }) {
        const temaId = TEMAS[temaAtivo] ? temaAtivo : 'padrao';
        const t = TEMAS[temaId];
        const resumo = useMemo(() => resumirTreino(sessao, sessoes, metaSemanal), [sessao, sessoes, metaSemanal]);
        const canvasRef = useRef(null);
        const arquivoRef = useRef(null);
        const arraste = useRef(null);
        const [foto, setFoto] = useState(null);
        const [arte, setArte] = useState(null);
        const [zoom, setZoom] = useState(1);
        const [desloc, setDesloc] = useState({ x: 0, y: 0 });
        const [tom, setTom] = useState('engracada');
        const [indice, setIndice] = useState(() => Math.floor(Math.random() * 10));
        const [visiveis, setVisiveis] = useState({ volume: true, series: true, duracao: true, reps: true, topo: true, grupos: true, conquistas: true });
        const [fontes, setFontes] = useState(false);
        const [aviso, setAviso] = useState('');
        const frase = FRASES[tom][indice % FRASES[tom].length];

        useEffect(() => {
            const img = new Image();
            img.onload = () => setArte(img);
            img.src = t.arte;
        }, [t.arte]);

        useEffect(() => {
            if (!document.fonts) { setFontes(true); return; }
            const amostra = 'Treino ÇÃÉ 123';
            Promise.all([`400 40px ${t.fonte}`, `800 40px ${t.fonte}`, `700 40px ${t.texto}`].map((f) => document.fonts.load(f, amostra)))
                .catch(() => {}).then(() => setFontes(true));
        }, [t]);

        // O arquivo fica pronto antes do toque: o celular só compartilha em resposta direta ao toque.
        useEffect(() => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            arquivoRef.current = null;
            desenhar(canvas, { temaId, sessao, resumo, img: foto || arte, zoom: foto ? zoom : 1, desloc: foto ? desloc : { x: 0, y: 0 }, frase, visiveis });
            const espera = setTimeout(() => canvas.toBlob((b) => {
                if (b) arquivoRef.current = new File([b], `treino-${sessao.data}.png`, { type: 'image/png' });
            }, 'image/png'), 250);
            return () => clearTimeout(espera);
        }, [temaId, sessao, resumo, foto, arte, zoom, desloc, frase, visiveis, fontes]);

        const escolherFoto = (e) => {
            const arquivo = e.target.files && e.target.files[0];
            e.target.value = '';
            if (!arquivo) return;
            const url = URL.createObjectURL(arquivo);
            const img = new Image();
            img.onload = () => { setFoto(img); setZoom(1); setDesloc({ x: 0, y: 0 }); setAviso(''); URL.revokeObjectURL(url); };
            img.onerror = () => { setAviso('Não consegui abrir essa foto. Tente outra em JPG ou PNG.'); URL.revokeObjectURL(url); };
            img.src = url;
        };

        const salvar = () => {
            const arquivo = arquivoRef.current;
            if (!arquivo) return setAviso('Preparando a imagem, toque de novo.');
            const url = URL.createObjectURL(arquivo);
            const a = document.createElement('a');
            a.href = url; a.download = arquivo.name;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
        };

        const compartilhar = async () => {
            const arquivo = arquivoRef.current;
            if (!arquivo) return setAviso('Preparando a imagem, toque de novo.');
            if (!navigator.canShare || !navigator.canShare({ files: [arquivo] })) {
                salvar();
                return setAviso('Este aparelho não compartilha direto. Salvei a imagem para você postar.');
            }
            try { await navigator.share({ files: [arquivo] }); }
            catch (e) { if (e.name !== 'AbortError') setAviso('Não deu para compartilhar. Use "Salvar imagem".'); }
        };

        const mover = (e) => {
            if (!arraste.current || !foto) return;
            const r = e.currentTarget.getBoundingClientRect();
            const escala = L / r.width;
            const k = Math.max(960 / foto.width, 990 / foto.height) * zoom;
            const sobraX = foto.width * k - 960, sobraY = foto.height * k - 990;
            const dx = (e.clientX - arraste.current.x) * escala, dy = (e.clientY - arraste.current.y) * escala;
            arraste.current = { x: e.clientX, y: e.clientY };
            const limitar = (v) => Math.max(-0.5, Math.min(0.5, v));
            setDesloc((d) => ({ x: sobraX > 1 ? limitar(d.x + dx / sobraX) : 0, y: sobraY > 1 ? limitar(d.y + dy / sobraY) : 0 }));
        };

        const botao = 'min-h-[44px] px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer';
        const chip = (ativo) => `min-h-[36px] px-3 rounded-full text-xs font-semibold border ${ativo ? 'bg-lime-300 border-lime-300 text-slate-900' : 'border-white/30 text-white'}`;
        const opcoes = [...listaNumeros(resumo).map((i) => [i.id, i.rotulo]), ['topo', 'Maior carga'], ['grupos', 'Músculos'], ['conquistas', 'Conquistas']];

        return ReactDOM.createPortal(
            <div role="dialog" aria-modal="true" aria-label="Cartão do treino" className="fixed inset-0 overflow-y-auto" style={{ zIndex: 200, background: 'rgba(8,15,20,0.96)' }}>
                <div className="max-w-4xl mx-auto p-4 grid gap-4 md:grid-cols-2 md:items-start">
                    <div className="md:col-span-2 flex items-center justify-between gap-3 text-white">
                        <p className="text-lg font-bold" style={{ color: '#fff' }}>Treino salvo. Monte seu cartão</p>
                        <button type="button" onClick={onFechar} className={`${botao} border border-white/30 text-white`}>Fechar</button>
                    </div>

                    <canvas
                        ref={canvasRef} width={L} height={A}
                        className="w-full max-w-[380px] h-auto mx-auto rounded-2xl"
                        style={{ touchAction: foto ? 'none' : 'auto', cursor: foto ? 'grab' : 'default' }}
                        onPointerDown={(e) => { if (foto) { arraste.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); } }}
                        onPointerMove={mover}
                        onPointerUp={() => { arraste.current = null; }}
                        onPointerCancel={() => { arraste.current = null; }}
                    />

                    <div className="space-y-4 text-white">
                        <div className="grid grid-cols-2 gap-2">
                            <label className={`${botao} bg-white text-slate-900`}>Tirar foto<input type="file" accept="image/*" capture="user" className="sr-only" onChange={escolherFoto} /></label>
                            <label className={`${botao} border border-white/30`}>Da galeria<input type="file" accept="image/*" className="sr-only" onChange={escolherFoto} /></label>
                        </div>
                        {foto && (
                            <label className="block text-xs font-semibold">
                                Zoom (arraste a foto no cartão para posicionar)
                                <input type="range" min="1" max="3" step="0.02" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full mt-2" />
                            </label>
                        )}

                        <div className="flex flex-wrap gap-2">
                            <button type="button" className={chip(tom === 'engracada')} onClick={() => setTom('engracada')}>Frase engraçada</button>
                            <button type="button" className={chip(tom === 'motivacional')} onClick={() => setTom('motivacional')}>Motivacional</button>
                            <button type="button" className={chip(false)} onClick={() => setIndice((i) => i + 1)}>Trocar frase</button>
                        </div>

                        <div>
                            <p className="text-xs font-semibold mb-2" style={{ color: '#fff' }}>O que mostrar</p>
                            <div className="flex flex-wrap gap-2">
                                {opcoes.map(([id, rotulo]) => (
                                    <button key={id} type="button" aria-pressed={visiveis[id]} className={chip(visiveis[id])} onClick={() => setVisiveis((v) => ({ ...v, [id]: !v[id] }))}>{rotulo}</button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <button type="button" onClick={compartilhar} className={`${botao} bg-lime-300 text-slate-900`}>Compartilhar</button>
                            <button type="button" onClick={salvar} className={`${botao} border border-white/30`}>Salvar imagem</button>
                        </div>
                        {aviso && <p role="status" className="text-xs" style={{ color: '#fde68a' }}>{aviso}</p>}
                        <p className="text-[11px] opacity-70" style={{ color: '#fff' }}>Sua foto fica só neste aparelho.</p>
                    </div>
                </div>
            </div>,
            document.body
        );
    }

    window.CartaoTreino = CartaoTreino;
    window.resumirTreino = resumirTreino;
})();
