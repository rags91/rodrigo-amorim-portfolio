import { useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  PROJECT_FILTERS,
  getProjectGroup,
  projects,
} from "./projects";

const NAV_ITEMS = [
  { id: "work", label: "Projetos 3D" },
  { id: "addons", label: "Add-ons" },
  { id: "process", label: "Processo" },
  { id: "about", label: "Sobre" },
];

const ADDONS = [
  {
    number: "01",
    name: "Cinematic Compositor",
    status: "Público · 2026",
    description:
      "Color grading e pós-produção cinematográfica dentro do Blender, com um pipeline não destrutivo criado automaticamente no Compositor.",
    metric: "12+",
    metricLabel: "controles de imagem",
    tags: ["Python", "Blender API", "Compositor", "Color grading"],
    href: "https://github.com/Champolinha/cinematic-compositor",
    type: "compositor",
  },
  {
    number: "02",
    name: "Remote Asset Library",
    status: "Público · 2026",
    description:
      "Biblioteca remota de assets 3D para o Blender, organizada para distribuir, versionar e baixar recursos sob demanda.",
    metric: "314",
    metricLabel: "assets catalogados",
    tags: ["Blender 5.2", "Metadata", "Remote assets", "Pipeline"],
    href: "https://github.com/Champolinha/blender-asset-library",
    type: "library",
  },
];

const CAPABILITIES = [
  {
    index: "01",
    title: "Modelagem & cena",
    text: "Estruturas, mobiliário, props e ambientes completos construídos para comunicar escala, fluxo e intenção.",
    tags: ["Blender", "Blockout", "Detalhamento"],
  },
  {
    index: "02",
    title: "Lookdev & luz",
    text: "Materiais, texturas e iluminação pensados para aproximar a imagem da experiência física antes da montagem.",
    tags: ["Cycles", "Materiais", "Lighting"],
  },
  {
    index: "03",
    title: "Visualização",
    text: "Imagens claras e realistas que ajudam marcas, agências e equipes a apresentar, aprovar e executar projetos.",
    tags: ["Cenografia", "Eventos", "Ativações"],
  },
  {
    index: "04",
    title: "Technical art",
    text: "Add-ons, automações e bibliotecas que reduzem tarefas repetitivas e tornam o fluxo dentro do Blender mais inteligente.",
    tags: ["Python", "Blender API", "Pipelines"],
  },
];

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
}

function Arrow({ diagonal = false }) {
  return (
    <span className="arrow" aria-hidden="true">
      {diagonal ? "↗" : "→"}
    </span>
  );
}

function NodeField({
  density = 52,
  speed = 0.55,
  hue = 78,
  label = "Campo procedural inspirado em nodes",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    let frame = 0;
    let width = 0;
    let height = 0;
    let animationId;
    let dpr = 1;
    const pointer = { x: 0, y: 0, active: false };
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const particles = Array.from({ length: density }, (_, index) => ({
      phase: index * 0.71 + Math.random() * 3,
      radius: 0.13 + Math.random() * 0.38,
      size: 0.75 + Math.random() * 2,
      orbit: 0.4 + Math.random() * 0.9,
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
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = () => {
      const time = reducedMotion ? 0.4 : frame * 0.008 * speed;
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const minSide = Math.min(width, height);
      context.clearRect(0, 0, width, height);

      const points = particles.map((particle, index) => {
        const ring = index % 4;
        const angle = particle.phase + time * particle.orbit;
        const radius = minSide * (particle.radius + ring * 0.018);
        let x = centerX + Math.cos(angle) * radius * 0.96;
        let y =
          centerY +
          Math.sin(angle * 1.17) * radius * 0.63 +
          Math.cos(time + particle.phase) * 8;

        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const force = Math.max(0, 120 - distance) / 120;
          x += (dx / distance) * force * 34;
          y += (dy / distance) * force * 34;
        }

        return { x, y, size: particle.size };
      });

      const glow = context.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        minSide * 0.58,
      );
      glow.addColorStop(0, `hsla(${hue}, 96%, 62%, .18)`);
      glow.addColorStop(0.55, `hsla(${hue + 55}, 90%, 58%, .05)`);
      glow.addColorStop(1, "transparent");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      points.forEach((point, index) => {
        for (let compare = index + 1; compare < points.length; compare += 1) {
          const distance = Math.hypot(
            point.x - points[compare].x,
            point.y - points[compare].y,
          );
          const threshold = minSide * 0.145;
          if (distance < threshold) {
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(points[compare].x, points[compare].y);
            context.strokeStyle = `hsla(${hue}, 92%, 70%, ${
              (1 - distance / threshold) * 0.16
            })`;
            context.lineWidth = 0.75;
            context.stroke();
          }
        }

        context.beginPath();
        context.arc(point.x, point.y, point.size, 0, Math.PI * 2);
        context.fillStyle =
          index % 8 === 0
            ? `hsla(${hue + 60}, 100%, 75%, .9)`
            : `hsla(${hue}, 95%, 70%, .62)`;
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
  }, [density, hue, speed]);

  return <canvas ref={canvasRef} role="img" aria-label={label} />;
}

function ProjectModal({ project, onClose }) {
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (!project) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") {
        setImageIndex((current) => (current + 1) % project.images.length);
      }
      if (event.key === "ArrowLeft") {
        setImageIndex(
          (current) =>
            (current - 1 + project.images.length) % project.images.length,
        );
      }
    };

    document.body.classList.add("modal-open");
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, project]);

  if (!project) return null;

  const previousImage = () => {
    setImageIndex(
      (current) =>
        (current - 1 + project.images.length) % project.images.length,
    );
  };

  const nextImage = () => {
    setImageIndex((current) => (current + 1) % project.images.length);
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <article
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <span>
            PROJETO {String(project.id).padStart(2, "0")} / {project.client}
          </span>
          <button type="button" onClick={onClose} aria-label="Fechar projeto">
            FECHAR <b>×</b>
          </button>
        </div>

        <div className="modal-gallery">
          <img
            src={project.images[imageIndex]}
            alt={`${project.title} — imagem ${imageIndex + 1}`}
          />
          {project.images.length > 1 && (
            <>
              <button
                className="gallery-arrow previous"
                type="button"
                onClick={previousImage}
                aria-label="Imagem anterior"
              >
                ←
              </button>
              <button
                className="gallery-arrow next"
                type="button"
                onClick={nextImage}
                aria-label="Próxima imagem"
              >
                →
              </button>
            </>
          )}
          <div className="gallery-count">
            {String(imageIndex + 1).padStart(2, "0")} /{" "}
            {String(project.images.length).padStart(2, "0")}
          </div>
        </div>

        <div className="modal-content">
          <div className="modal-title-block">
            <p className="eyebrow">
              {CATEGORY_LABELS[project.category] ?? project.category}
            </p>
            <h2 id="project-modal-title">{project.title}</h2>
          </div>
          <div className="modal-description">
            <span className="mini-label">SOBRE O PROJETO</span>
            <p>{project.description}</p>
          </div>
          <div className="modal-stat">
            <strong>{String(project.images.length).padStart(2, "0")}</strong>
            <span>IMAGENS<br />NA GALERIA</span>
          </div>
        </div>

        {project.images.length > 1 && (
          <div className="modal-thumbnails" aria-label="Miniaturas da galeria">
            {project.images.map((image, index) => (
              <button
                className={index === imageIndex ? "active" : ""}
                type="button"
                key={image}
                onClick={() => setImageIndex(index)}
                aria-label={`Ver imagem ${index + 1}`}
                aria-pressed={index === imageIndex}
              >
                <img src={image} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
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
          <small>LINKS & AÇÕES</small>
          <button type="button" onClick={onThemeToggle}>
            <span>05</span>
            Alternar tema
            <span aria-hidden="true">◐</span>
          </button>
          <a
            href="https://github.com/Champolinha"
            target="_blank"
            rel="noreferrer"
          >
            <span>06</span>
            GitHub
            <Arrow diagonal />
          </a>
          <a
            href="https://www.linkedin.com/in/rodrigoamorim91/"
            target="_blank"
            rel="noreferrer"
          >
            <span>07</span>
            LinkedIn
            <Arrow diagonal />
          </a>
        </div>
      </div>
    </div>
  );
}

function AddonVisual({ type }) {
  if (type === "compositor") {
    return (
      <div className="addon-visual compositor-visual" aria-hidden="true">
        <div className="compositor-image">
          <span className="raw-label">RAW</span>
          <span className="grade-label">GRADE</span>
          <i />
        </div>
        <div className="compositor-panel">
          <p><span>Bloom</span><b style={{ "--value": "78%" }} /></p>
          <p><span>Grain</span><b style={{ "--value": "36%" }} /></p>
          <p><span>Vignette</span><b style={{ "--value": "58%" }} /></p>
        </div>
      </div>
    );
  }

  return (
    <div className="addon-visual library-visual" aria-hidden="true">
      <div className="library-grid">
        <img src="./project-assets/yucca.webp" alt="" />
        <img src="./project-assets/chair.webp" alt="" />
        <img src="./project-assets/light.webp" alt="" />
        <img src="./project-assets/agave.webp" alt="" />
        <img src="./project-assets/portal.webp" alt="" />
        <img src="./project-assets/anthurium.webp" alt="" />
      </div>
      <div className="library-readout">
        <strong>314</strong>
        <span>REMOTE<br />ASSETS</span>
      </div>
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState("dark");
  const [selectedProject, setSelectedProject] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(9);
  const [scrollProgress, setScrollProgress] = useState(0);
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const heroProject = projects.find((project) => project.id === 1) ?? projects[0];

  const filteredProjects = useMemo(
    () =>
      activeFilter === "all"
        ? projects
        : projects.filter(
            (project) => getProjectGroup(project.category) === activeFilter,
          ),
    [activeFilter],
  );

  const visibleProjects = filteredProjects.slice(0, visibleCount);

  const toggleTheme = () => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  const selectFilter = (filter) => {
    setActiveFilter(filter);
    setVisibleCount(9);
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0b0c0f" : "#f1eee5");
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((current) => !current);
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
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.08 },
    );
    const elements = document.querySelectorAll(".reveal");
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [visibleProjects.length]);

  useEffect(() => {
    const onPointerMove = (event) => {
      document.documentElement.style.setProperty("--cursor-x", `${event.x}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.y}px`);
    };
    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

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
              <p>3D GENERALIST + TECHNICAL ARTIST</p>
              <p>RIO DE JANEIRO · {currentYear}</p>
            </div>

            <h1 id="hero-title">
              <span>CRIO O QUE</span>
              <span>AINDA NÃO</span>
              <em>TEM FORMA.</em>
            </h1>

            <div className="hero-bottom">
              <p>
                Visualização 3D para eventos, cenografia, ativações e produtos.
                Ferramentas Blender para fazer o fluxo criativo{" "}
                <strong>ir mais longe.</strong>
              </p>
              <button
                className="round-cta"
                type="button"
                onClick={() => scrollToSection("work")}
                aria-label="Explorar projetos 3D"
              >
                <span>VER<br />PROJETOS</span>
                <Arrow />
              </button>
            </div>
          </div>

          <div className="hero-stage">
            <img
              className="hero-render"
              src={heroProject.images[0]}
              alt="Render do projeto Cazuza para Coca-Cola"
              fetchPriority="high"
            />
            <div className="stage-shade" aria-hidden="true" />
            <div className="stage-grid" aria-hidden="true" />
            <div className="stage-label top">
              <span className="live-dot" /> BLENDER / CYCLES / ONLINE
            </div>
            <div className="stage-label bottom">
              <span>SELECTED RENDER</span>
              <span>[ CAZUZA × COCA-COLA ]</span>
            </div>
            <div className="stage-coordinates" aria-hidden="true">
              <span>CAM 01</span>
              <span>FRAME 2026</span>
            </div>
            <div className="signal-badge" aria-hidden="true">
              <span>3D</span>
              <small>SCENE<br />NO. 01</small>
            </div>
          </div>
        </section>

        <div className="ticker" aria-label="Áreas de atuação">
          <div className="ticker-track">
            {[0, 1].map((copy) => (
              <div className="ticker-group" key={copy} aria-hidden={copy === 1}>
                <span>MODELAGEM 3D</span><i>✦</i>
                <span>CENOGRAFIA</span><i>✦</i>
                <span>LOOK DEVELOPMENT</span><i>✦</i>
                <span>BLENDER ADD-ONS</span><i>✦</i>
                <span>TECHNICAL ART</span><i>✦</i>
              </div>
            ))}
          </div>
        </div>

        <section className="work-section page-section" id="work">
          <div className="section-intro reveal">
            <div>
              <span className="section-number">01</span>
              <p className="eyebrow">PORTFÓLIO 3D</p>
            </div>
            <h2>
              IDEIAS VIRAM <em>ESPAÇO.</em><br />
              ESPAÇOS VIRAM <em>IMAGEM.</em>
            </h2>
            <p>
              {projects.length} projetos para marcas, agências, eventos e
              experiências — da primeira massa ao render de aprovação.
            </p>
          </div>

          <div className="project-toolbar reveal">
            <div className="project-filters" aria-label="Filtrar projetos">
              {PROJECT_FILTERS.map((filter) => (
                <button
                  className={activeFilter === filter.id ? "active" : ""}
                  type="button"
                  key={filter.id}
                  onClick={() => selectFilter(filter.id)}
                  aria-pressed={activeFilter === filter.id}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <p>
              MOSTRANDO {visibleProjects.length} / {filteredProjects.length}
            </p>
          </div>

          <div className="project-grid">
            {visibleProjects.map((project, index) => (
              <button
                className={`project-card reveal ${
                  index === 0 || index % 7 === 0 ? "project-card-wide" : ""
                }`}
                style={{ "--delay": `${(index % 9) * 45}ms` }}
                key={project.id}
                type="button"
                onClick={() => setSelectedProject(project)}
                aria-label={`Abrir projeto ${project.title}`}
              >
                <div className="project-image">
                  <img
                    src={project.images[0]}
                    alt=""
                    loading={index < 3 ? "eager" : "lazy"}
                  />
                  <div className="project-image-overlay">
                    <span>{String(project.images.length).padStart(2, "0")} IMAGENS</span>
                    <b>ABRIR GALERIA <Arrow diagonal /></b>
                  </div>
                </div>
                <div className="project-card-copy">
                  <div className="project-card-meta">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <span>{project.client}</span>
                    <span>{CATEGORY_LABELS[project.category] ?? project.category}</span>
                  </div>
                  <h3>{project.title}</h3>
                </div>
              </button>
            ))}
          </div>

          {visibleCount < filteredProjects.length && (
            <div className="load-more reveal">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 9)}
              >
                MOSTRAR MAIS PROJETOS
                <span>+{Math.min(9, filteredProjects.length - visibleCount)}</span>
              </button>
            </div>
          )}
        </section>

        <section className="addons-section page-section" id="addons">
          <div className="section-intro reveal">
            <div>
              <span className="section-number">02</span>
              <p className="eyebrow">BLENDER TOOLS</p>
            </div>
            <h2>
              MENOS ATRITO.<br />
              MAIS <em>CRIAÇÃO.</em>
            </h2>
            <p>
              Ferramentas próprias que transformam necessidades reais do
              trabalho 3D em fluxos mais rápidos, organizados e consistentes.
            </p>
          </div>

          <div className="addons-grid">
            {ADDONS.map((addon, index) => (
              <article
                className={`addon-card addon-${addon.type} reveal`}
                style={{ "--delay": `${index * 90}ms` }}
                key={addon.name}
              >
                <div className="addon-card-meta">
                  <span>{addon.number}</span>
                  <span>{addon.status}</span>
                </div>
                <AddonVisual type={addon.type} />
                <div className="addon-copy">
                  <p className="eyebrow">BLENDER ADD-ON</p>
                  <h3>{addon.name}</h3>
                  <p>{addon.description}</p>
                  <div className="addon-bottom">
                    <div className="addon-tags">
                      {addon.tags.map((tag) => <span key={tag}>{tag}</span>)}
                    </div>
                    <div className="addon-metric">
                      <strong>{addon.metric}</strong>
                      <span>{addon.metricLabel}</span>
                    </div>
                  </div>
                  <a href={addon.href} target="_blank" rel="noreferrer">
                    VER PROJETO NO GITHUB <Arrow diagonal />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="tool-lab reveal">
            <div className="tool-lab-copy">
              <p className="eyebrow">PROCEDURAL MINDSET</p>
              <h3>FERRAMENTAS NASCEM DO PRÓPRIO PROCESSO.</h3>
              <p>
                Quando uma tarefa se repete, procuro transformá-la em sistema.
                É aí que arte 3D, lógica e desenvolvimento se encontram.
              </p>
              <div>
                <span>PYTHON</span>
                <span>BPY</span>
                <span>NODES</span>
                <span>AUTOMAÇÃO</span>
              </div>
            </div>
            <div className="tool-lab-canvas">
              <NodeField />
              <span className="node-label top">NODE_FIELD / LIVE</span>
              <span className="node-label bottom">MOVE O CURSOR</span>
            </div>
          </div>
        </section>

        <section className="process-section page-section" id="process">
          <div className="process-heading reveal">
            <span className="section-number">03</span>
            <p className="eyebrow">COMO O TRABALHO GANHA FORMA</p>
            <h2>DO BRIEFING<br />AO <span>REAL.</span></h2>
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

        <section className="about-section page-section" id="about">
          <div className="about-mark reveal" aria-hidden="true">
            <div className="about-wire">
              <i /><i /><i /><i /><i /><i />
            </div>
            <span>R/A</span>
            <small>3D GENERALIST<br />TECHNICAL ARTIST</small>
          </div>

          <div className="about-copy reveal">
            <span className="section-number">04</span>
            <p className="eyebrow">SOBRE</p>
            <h2>
              VISÃO CRIATIVA.<br />
              PRECISÃO <em>TÉCNICA.</em>
            </h2>
            <p className="about-lead">
              Sou Rodrigo Amorim, 3D Generalist focado em soluções visuais para
              empresas e agências. Desenvolvo projetos da modelagem inicial ao
              render final para estandes, press kits, produtos, ativações de
              marca, eventos corporativos e materiais promocionais.
            </p>
            <div className="about-notes">
              <p>
                <span>01 / OBJETIVO</span>
                Criar imagens realistas e funcionais que ajudem a visualizar,
                apresentar e aprovar cada projeto.
              </p>
              <p>
                <span>02 / ABORDAGEM</span>
                Combinar leitura criativa do briefing com atenção a escala,
                materiais, luz e viabilidade.
              </p>
              <p>
                <span>03 / FERRAMENTAS</span>
                Blender, Cycles, Twinmotion, Photoshop, Illustrator, Affinity e
                Python.
              </p>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-status reveal">
            <span className="live-dot" />
            DISPONÍVEL PARA PROJETOS E COLABORAÇÕES
          </div>
          <div className="contact-title reveal">
            <p>VAMOS CONVERSAR?</p>
            <h2>VAMOS DAR<br /><em>FORMA</em> À IDEIA.</h2>
          </div>
          <div className="contact-actions reveal">
            <a className="contact-primary" href="mailto:gomessa.rodrigo@gmail.com">
              GOMESSA.RODRIGO@GMAIL.COM <Arrow diagonal />
            </a>
            <a
              href="https://www.linkedin.com/in/rodrigoamorim91/"
              target="_blank"
              rel="noreferrer"
            >
              LINKEDIN <Arrow diagonal />
            </a>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-brand">RODRIGO AMORIM®</div>
        <p>3D GENERALIST · TECHNICAL ARTIST</p>
        <p>© {currentYear} / RIO DE JANEIRO</p>
      </footer>

      <ProjectModal
        key={selectedProject?.id ?? "closed"}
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
