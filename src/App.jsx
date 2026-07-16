import { useEffect, useMemo, useRef, useState } from "react";

const BASE = import.meta.env.BASE_URL;

const NAV_ITEMS = [
  { id: "work", label: "Projetos" },
  { id: "capabilities", label: "Capacidades" },
  { id: "lab", label: "Lab" },
  { id: "about", label: "Sobre" },
];

const PROJECTS = [
  {
    id: "swaytrip",
    number: "01",
    name: "SwayTrip",
    eyebrow: "Produto digital · Travel tech",
    year: "2026",
    description:
      "Um companheiro de viagem que reúne planejamento, roteiro, despesas, clima e descoberta de lugares em uma única experiência.",
    longDescription:
      "O projeto transforma uma jornada complexa em uma interface leve e orientada por contexto. Inclui autenticação, múltiplas viagens, previsão do tempo, geolocalização, descoberta de lugares próximos, roteiros e controle de despesas.",
    contribution:
      "Estratégia de produto, arquitetura de informação, interface, experiência mobile e desenvolvimento front-end.",
    stack: ["React 19", "Vite", "Leaflet", "Geolocation", "Local-first"],
    metric: "6 fluxos integrados",
    metricLabel: "em um só produto",
    type: "travel",
    href: "https://github.com/Champolinha/voyagee-app",
    accent: "blue",
  },
  {
    id: "lua-de-mel",
    number: "02",
    name: "Lua de Mel",
    eyebrow: "App mobile · Planejamento",
    year: "2026",
    description:
      "Um centro de comando pessoal para transformar planilhas, reservas, orçamento e roteiro em uma experiência mobile clara.",
    longDescription:
      "Desenhado para uso real durante uma viagem, o app organiza contagem regressiva, checklist, logística, custos, passeios e um roteiro diário. Os dados podem ser sincronizados a partir de Google Sheets e a aplicação também é empacotada para Android.",
    contribution:
      "Modelagem da experiência, sistema visual, arquitetura de dados, PWA e implementação mobile com Capacitor.",
    stack: ["React", "Capacitor", "PWA", "Google Sheets", "Tailwind"],
    metric: "PWA + Android",
    metricLabel: "uma base, dois formatos",
    type: "honeymoon",
    href: "https://github.com/Champolinha/lua-de-mel",
    accent: "pink",
  },
  {
    id: "cinematic",
    number: "03",
    name: "Cinematic Compositor",
    eyebrow: "Blender add-on · Creative tools",
    year: "2026",
    description:
      "Color grading e pós-produção cinematográfica dentro do Blender, com controles acessíveis na lateral do Compositor e da Viewport.",
    longDescription:
      "O add-on reúne bloom, streaks, lens ghosts, nitidez, curvas RGB, balanço de cor, vinheta, granulação e efeitos de lente em um fluxo não destrutivo. A implementação considera diferenças entre versões do Blender e cria o pipeline de nodes automaticamente.",
    contribution:
      "Design da ferramenta, arquitetura do add-on, integração com a API bpy e automação do compositor.",
    stack: ["Python", "Blender API", "Node systems", "Color grading"],
    metric: "12+ controles",
    metricLabel: "em um pipeline integrado",
    type: "cinematic",
    href: "https://github.com/Champolinha/cinematic-compositor",
    accent: "orange",
  },
  {
    id: "asset-library",
    number: "04",
    name: "Remote Asset Library",
    eyebrow: "3D pipeline · Infraestrutura criativa",
    year: "2026",
    description:
      "Uma biblioteca pessoal de assets 3D servida remotamente para o Blender 5.2, com catálogo e download sob demanda.",
    longDescription:
      "A solução organiza vegetação, mobiliário, iluminação, pessoas e estruturas para eventos em um catálogo remoto consumido diretamente pelo Blender. Os assets são indexados, versionados e entregues sob demanda por GitHub Pages e releases.",
    contribution:
      "Arquitetura do acervo, taxonomia, metadados, publicação remota e experiência de distribuição.",
    stack: ["Blender 5.2", "Remote assets", "GitHub Pages", "Metadata"],
    metric: "314 assets",
    metricLabel: "em 5 categorias",
    type: "assets",
    href: "https://github.com/Champolinha/blender-asset-library",
    accent: "lime",
  },
];

const CAPABILITIES = [
  {
    index: "01",
    title: "Produto digital",
    text: "Da ideia ao fluxo: transformo necessidades em produtos claros, desejáveis e prontos para evoluir.",
    tags: ["Estratégia", "UX", "Prototipação"],
  },
  {
    index: "02",
    title: "Creative development",
    text: "Interfaces responsivas com movimento, interação e atenção obsessiva aos pequenos detalhes.",
    tags: ["React", "Canvas", "Performance"],
  },
  {
    index: "03",
    title: "Ferramentas 3D",
    text: "Sistemas e automações que encurtam o caminho entre uma visão criativa e o resultado final.",
    tags: ["Blender", "Python", "Pipelines"],
  },
  {
    index: "04",
    title: "Sistemas conectados",
    text: "Produtos que combinam dados, APIs e serviços em experiências simples para quem usa.",
    tags: ["APIs", "Automação", "Dados"],
  },
];

const PALETTES = [
  { name: "Signal", hue: 78, color: "#c7ff35" },
  { name: "Voltage", hue: 224, color: "#5b7cfa" },
  { name: "Heat", hue: 14, color: "#ff6846" },
  { name: "Bloom", hue: 322, color: "#ff58b0" },
];

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
}

function GenerativeField({
  density = 56,
  speed = 0.65,
  hue = 78,
  interactive = true,
  label = "Campo visual generativo",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    let frame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationId;
    const pointer = { x: 0, y: 0, active: false };
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const particles = Array.from({ length: density }, (_, index) => ({
      phase: index * 0.91 + Math.random() * 4,
      radius: 0.16 + Math.random() * 0.35,
      size: 0.7 + Math.random() * 2.2,
      orbit: 0.45 + Math.random() * 1.1,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (event) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = () => {
      const time = reducedMotion ? 0.35 : frame * 0.008 * speed;
      context.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const minSide = Math.min(width, height);
      const positions = particles.map((particle, index) => {
        const ring = index % 3;
        const angle =
          particle.phase + time * particle.orbit + ring * Math.PI * 0.22;
        const radius = minSide * (particle.radius + ring * 0.035);
        let x =
          centerX +
          Math.cos(angle) * radius * (0.78 + Math.sin(time) * 0.04);
        let y =
          centerY +
          Math.sin(angle * 1.13) * radius * 0.72 +
          Math.cos(time + particle.phase) * 9;

        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const force = Math.max(0, 115 - distance) / 115;
          x += (dx / distance) * force * 44;
          y += (dy / distance) * force * 44;
        }

        return { x, y, size: particle.size };
      });

      const glow = context.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        minSide * 0.56,
      );
      glow.addColorStop(0, `hsla(${hue}, 95%, 62%, .16)`);
      glow.addColorStop(0.52, `hsla(${(hue + 72) % 360}, 90%, 60%, .06)`);
      glow.addColorStop(1, "transparent");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      for (let i = 0; i < positions.length; i += 1) {
        for (let j = i + 1; j < positions.length; j += 1) {
          const distance = Math.hypot(
            positions[i].x - positions[j].x,
            positions[i].y - positions[j].y,
          );
          const threshold = minSide * 0.16;
          if (distance < threshold) {
            context.beginPath();
            context.moveTo(positions[i].x, positions[i].y);
            context.lineTo(positions[j].x, positions[j].y);
            context.strokeStyle = `hsla(${hue}, 92%, 68%, ${
              (1 - distance / threshold) * 0.17
            })`;
            context.lineWidth = 0.7;
            context.stroke();
          }
        }
      }

      positions.forEach((position, index) => {
        context.beginPath();
        context.arc(position.x, position.y, position.size, 0, Math.PI * 2);
        context.fillStyle =
          index % 7 === 0
            ? `hsla(${(hue + 75) % 360}, 100%, 72%, .9)`
            : `hsla(${hue}, 96%, 70%, .65)`;
        context.fill();
      });

      if (!reducedMotion) {
        frame += 1;
        animationId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [density, hue, interactive, speed]);

  return <canvas ref={canvasRef} aria-label={label} role="img" />;
}

function Arrow({ diagonal = false }) {
  return (
    <span className="arrow" aria-hidden="true">
      {diagonal ? "↗" : "→"}
    </span>
  );
}

function ProjectVisual({ type }) {
  if (type === "travel") {
    return (
      <div className="travel-ui" aria-hidden="true">
        <div className="travel-phone">
          <div className="phone-topline">
            <span>9:41</span>
            <span>● ●</span>
          </div>
          <p className="phone-kicker">PRÓXIMA VIAGEM</p>
          <h3>Buenos Aires</h3>
          <div className="travel-hero-card">
            <span>17 — 23 JUL</span>
            <strong>06 dias</strong>
          </div>
          <div className="travel-route">
            <span className="route-dot" />
            <div>
              <small>HOJE · 18:30</small>
              <b>Elena Restaurante</b>
            </div>
            <span>12 min</span>
          </div>
          <div className="phone-nav">
            <span>⌂</span>
            <span>⌁</span>
            <span>◎</span>
          </div>
        </div>
        <div className="travel-stamp">TRIP<br />MODE</div>
      </div>
    );
  }

  if (type === "honeymoon") {
    return (
      <div className="honeymoon-ui" aria-hidden="true">
        <div className="moon-orbit">
          <span className="moon-core">♥</span>
        </div>
        <div className="budget-card">
          <small>ORÇAMENTO DA VIAGEM</small>
          <strong>R$ 24.680</strong>
          <div className="budget-bar"><span /></div>
          <p><span>68% planejado</span><span>32% livre</span></p>
        </div>
        <div className="timeline-card">
          <span>18:20</span>
          <b>Sunset cruise</b>
          <em>Confirmado</em>
        </div>
      </div>
    );
  }

  if (type === "cinematic") {
    return (
      <div className="cinematic-ui" aria-hidden="true">
        <div className="cinematic-frame">
          <div className="cinematic-before"><span>RAW</span></div>
          <div className="cinematic-after"><span>GRADE</span></div>
          <div className="frame-divider" />
          <div className="cinematic-flare" />
        </div>
        <div className="grade-panel">
          <div><span>Bloom</span><i style={{ "--value": "76%" }} /></div>
          <div><span>Grain</span><i style={{ "--value": "38%" }} /></div>
          <div><span>Vignette</span><i style={{ "--value": "58%" }} /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="asset-ui" aria-hidden="true">
      <div className="asset-grid">
        <img src={`${BASE}project-assets/yucca.webp`} alt="" />
        <img src={`${BASE}project-assets/chair.webp`} alt="" />
        <img src={`${BASE}project-assets/light.webp`} alt="" />
        <img src={`${BASE}project-assets/agave.webp`} alt="" />
        <img src={`${BASE}project-assets/portal.webp`} alt="" />
        <img src={`${BASE}project-assets/anthurium.webp`} alt="" />
      </div>
      <div className="asset-counter">
        <strong>314</strong>
        <span>REMOTE<br />ASSETS</span>
      </div>
    </div>
  );
}

function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;

    const closeWithEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.body.classList.add("modal-open");
    window.addEventListener("keydown", closeWithEscape);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", closeWithEscape);
    };
  }, [onClose, project]);

  if (!project) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <article
        className={`project-modal accent-${project.accent}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <span>{project.number} / {project.year}</span>
          <button type="button" onClick={onClose} aria-label="Fechar projeto">
            FECHAR <b>×</b>
          </button>
        </div>

        <div className="modal-visual">
          <ProjectVisual type={project.type} />
        </div>

        <div className="modal-content">
          <p className="eyebrow">{project.eyebrow}</p>
          <h2 id="project-modal-title">{project.name}</h2>
          <p className="modal-lead">{project.longDescription}</p>

          <div className="modal-columns">
            <div>
              <span className="mini-label">CONTRIBUIÇÃO</span>
              <p>{project.contribution}</p>
            </div>
            <div>
              <span className="mini-label">TECNOLOGIAS</span>
              <div className="tag-list">
                {project.stack.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <div>
              <strong>{project.metric}</strong>
              <span>{project.metricLabel}</span>
            </div>
            <a href={project.href} target="_blank" rel="noreferrer">
              VER REPOSITÓRIO <Arrow diagonal />
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}

function CommandPalette({ open, onClose, onThemeToggle }) {
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="command-backdrop" onMouseDown={onClose} role="presentation">
      <div
        className="command-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Navegação rápida"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="command-search">
          <span>⌘</span>
          <p>Ir para...</p>
          <kbd>ESC</kbd>
        </div>
        <div className="command-group">
          <small>NAVEGAÇÃO</small>
          {NAV_ITEMS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                scrollToSection(item.id);
                onClose();
              }}
            >
              <span>0{index + 1}</span>
              {item.label}
              <Arrow />
            </button>
          ))}
        </div>
        <div className="command-group">
          <small>AÇÕES</small>
          <button type="button" onClick={onThemeToggle}>
            <span>05</span>
            Alternar tema
            <span aria-hidden="true">◐</span>
          </button>
          <a href="https://github.com/Champolinha" target="_blank" rel="noreferrer">
            <span>06</span>
            Abrir GitHub
            <Arrow diagonal />
          </a>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState("dark");
  const [selectedProject, setSelectedProject] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [labDensity, setLabDensity] = useState(72);
  const [labSpeed, setLabSpeed] = useState(0.8);
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const palette = PALETTES[paletteIndex];
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0b0c0f" : "#f0eee7");
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? window.scrollY / scrollable : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const reveals = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    reveals.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onPointerMove = (event) => {
      document.documentElement.style.setProperty(
        "--pointer-x",
        `${event.clientX}px`,
      );
      document.documentElement.style.setProperty(
        "--pointer-y",
        `${event.clientY}px`,
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const toggleTheme = () => {
    setTheme((value) => (value === "dark" ? "light" : "dark"));
  };

  return (
    <>
      <div className="cursor-glow" aria-hidden="true" />
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <a className="skip-link" href="#main">Pular para o conteúdo</a>

      <header className="site-header">
        <button
          className="brand"
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Voltar ao topo"
        >
          <span>R</span><i /> <span>A</span>
        </button>

        <nav aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            className="command-trigger"
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Abrir navegação rápida"
          >
            <span>MENU</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Ativar tema ${theme === "dark" ? "claro" : "escuro"}`}
          >
            <span className="theme-dot" />
            {theme === "dark" ? "DARK" : "LIGHT"}
          </button>
        </div>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="hero-meta">
              <p>RODRIGO AMORIM</p>
              <p>DESIGN + DEVELOPMENT + 3D</p>
              <p>BRASIL · {currentYear}</p>
            </div>

            <h1 id="hero-title">
              <span>CRIO O QUE</span>
              <span>AINDA NÃO</span>
              <em>TEM FORMA.</em>
            </h1>

            <div className="hero-bottom">
              <p>
                Produto digital, código e 3D unidos para transformar ideias em
                experiências <strong>úteis, expressivas e memoráveis.</strong>
              </p>
              <button
                className="round-cta"
                type="button"
                onClick={() => scrollToSection("work")}
                aria-label="Explorar projetos"
              >
                <span>VER<br />PROJETOS</span>
                <Arrow />
              </button>
            </div>
          </div>

          <div className="hero-stage">
            <GenerativeField density={64} speed={0.65} hue={78} />
            <div className="stage-grid" aria-hidden="true" />
            <div className="stage-label top">
              <span className="live-dot" /> CREATIVE SYSTEM / ONLINE
            </div>
            <div className="stage-label bottom">
              <span>MOVE O CURSOR</span>
              <span>[ INTERACTIVE FIELD ]</span>
            </div>
            <div className="stage-coordinates" aria-hidden="true">
              <span>X 22.9068</span>
              <span>Y 43.1729</span>
            </div>
            <div className="signal-badge" aria-hidden="true">
              <span>RA</span>
              <small>SIGNAL<br />NO. 01</small>
            </div>
          </div>
        </section>

        <div className="ticker" aria-label="Áreas de atuação">
          <div className="ticker-track">
            {[0, 1].map((copy) => (
              <div className="ticker-group" key={copy} aria-hidden={copy === 1}>
                <span>PRODUTO DIGITAL</span><i>✦</i>
                <span>CREATIVE DEVELOPMENT</span><i>✦</i>
                <span>EXPERIÊNCIAS 3D</span><i>✦</i>
                <span>AUTOMAÇÃO</span><i>✦</i>
              </div>
            ))}
          </div>
        </div>

        <section className="work-section page-section" id="work">
          <div className="section-intro reveal">
            <div>
              <span className="section-number">01</span>
              <p className="eyebrow">TRABALHOS SELECIONADOS</p>
            </div>
            <h2>
              PRODUTOS COM <em>PULSO.</em><br />
              SISTEMAS COM <em>PROPÓSITO.</em>
            </h2>
            <p>
              Projetos reais em diferentes escalas — do gesto na interface à
              infraestrutura que mantém uma biblioteca 3D viva.
            </p>
          </div>

          <div className="project-grid">
            {PROJECTS.map((project, index) => (
              <button
                className={`project-card project-card-${project.type} reveal`}
                style={{ "--delay": `${index * 70}ms` }}
                key={project.id}
                type="button"
                onClick={() => setSelectedProject(project)}
                aria-label={`Abrir case ${project.name}`}
              >
                <div className="project-card-meta">
                  <span>{project.number}</span>
                  <span>{project.eyebrow}</span>
                  <span>{project.year}</span>
                </div>

                <div className="project-visual">
                  <ProjectVisual type={project.type} />
                </div>

                <div className="project-card-copy">
                  <div>
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>
                  </div>
                  <span className="project-open"><Arrow diagonal /></span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="capabilities-section page-section" id="capabilities">
          <div className="capabilities-heading reveal">
            <span className="section-number">02</span>
            <p className="eyebrow">O QUE EU CONECTO</p>
            <h2>DO RASCUNHO<br />AO <span>REAL.</span></h2>
          </div>

          <div className="capability-list">
            {CAPABILITIES.map((capability, index) => (
              <article
                className="capability-card reveal"
                style={{ "--delay": `${index * 70}ms` }}
                key={capability.index}
              >
                <span className="capability-index">{capability.index}</span>
                <h3>{capability.title}</h3>
                <p>{capability.text}</p>
                <div>
                  {capability.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
                <i aria-hidden="true">↗</i>
              </article>
            ))}
          </div>
        </section>

        <section className="lab-section page-section" id="lab">
          <div className="lab-copy reveal">
            <span className="section-number">03</span>
            <p className="eyebrow">GENERATIVE PLAYGROUND</p>
            <h2>A INTERFACE TAMBÉM PODE SER <em>MATÉRIA.</em></h2>
            <p>
              Este campo é desenhado em tempo real no navegador. Ajuste a
              densidade, mude a energia e escolha a frequência da composição.
            </p>

            <div className="lab-controls">
              <label>
                <span>DENSIDADE <b>{labDensity}</b></span>
                <input
                  type="range"
                  min="28"
                  max="110"
                  value={labDensity}
                  onChange={(event) => setLabDensity(Number(event.target.value))}
                />
              </label>
              <label>
                <span>ENERGIA <b>{labSpeed.toFixed(1)}</b></span>
                <input
                  type="range"
                  min="0.2"
                  max="1.8"
                  step="0.1"
                  value={labSpeed}
                  onChange={(event) => setLabSpeed(Number(event.target.value))}
                />
              </label>
            </div>

            <div className="palette-controls" aria-label="Escolher frequência">
              {PALETTES.map((option, index) => (
                <button
                  key={option.name}
                  className={index === paletteIndex ? "active" : ""}
                  type="button"
                  onClick={() => setPaletteIndex(index)}
                  style={{ "--swatch": option.color }}
                  aria-pressed={index === paletteIndex}
                >
                  <i /> {option.name}
                </button>
              ))}
            </div>
          </div>

          <div
            className="lab-canvas reveal"
            style={{ "--lab-accent": palette.color }}
          >
            <GenerativeField
              density={labDensity}
              speed={labSpeed}
              hue={palette.hue}
              label={`Campo generativo ${palette.name}`}
            />
            <div className="lab-readout top">
              <span>FIELD_03</span>
              <span>{palette.name.toUpperCase()}</span>
            </div>
            <div className="lab-readout bottom">
              <span>RENDER / REAL-TIME</span>
              <span>{labDensity} NODES</span>
            </div>
            <div className="lab-crosshair" aria-hidden="true"><i /><b /></div>
          </div>
        </section>

        <section className="about-section page-section" id="about">
          <div className="about-mark reveal" aria-hidden="true">
            <div className="pixel-field">
              {Array.from({ length: 49 }, (_, index) => (
                <i key={index} className={[3, 9, 15, 16, 17, 23, 29, 30, 31, 37, 45].includes(index) ? "on" : ""} />
              ))}
            </div>
            <span>R/A</span>
          </div>

          <div className="about-copy reveal">
            <span className="section-number">04</span>
            <p className="eyebrow">SOBRE</p>
            <h2>
              CURIOSIDADE É O MÉTODO.<br />
              <em>FAZER</em> É A LINGUAGEM.
            </h2>
            <p className="about-lead">
              Sou Rodrigo Amorim. Gosto de atravessar fronteiras entre
              disciplinas: imaginar uma experiência, desenhar seu sistema e
              construir o que faz tudo funcionar.
            </p>
            <div className="about-notes">
              <p>
                <span>01 / ABORDAGEM</span>
                Cada projeto começa entendendo o que precisa mudar — não qual
                tela precisa existir.
              </p>
              <p>
                <span>02 / PROCESSO</span>
                Protótipos rápidos, decisões explícitas e tecnologia a serviço
                da experiência.
              </p>
              <p>
                <span>03 / INTERESSES</span>
                Produtos digitais, interfaces expressivas, ferramentas
                criativas, 3D e automação.
              </p>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-status reveal">
            <span className="live-dot" />
            DISPONÍVEL PARA NOVAS CONVERSAS
          </div>
          <div className="contact-title reveal">
            <p>TEM UMA IDEIA?</p>
            <h2>VAMOS DAR<br /><em>FORMA</em> A ELA.</h2>
          </div>
          <div className="contact-actions reveal">
            <a
              className="contact-primary"
              href="https://github.com/Champolinha"
              target="_blank"
              rel="noreferrer"
            >
              CONVERSAR PELO GITHUB <Arrow diagonal />
            </a>
            <button type="button" onClick={() => scrollToSection("work")}>
              REVER PROJETOS <Arrow />
            </button>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-brand">RODRIGO AMORIM®</div>
        <p>DESIGN · CODE · 3D</p>
        <p>© {currentYear} / FEITO COM INTENÇÃO</p>
      </footer>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onThemeToggle={toggleTheme}
      />
    </>
  );
}

export default App;
