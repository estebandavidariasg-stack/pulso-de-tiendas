"use client";

import {
  useEffect,
  useEffectEvent,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { nextIndex, parseHash } from "./navigation";
import type {
  CoverSlide,
  DemoSlide,
  ImpactSlide,
  NextSlide,
  ProblemSlide,
  Slide,
  SolutionSlide,
} from "./slides";

/*
 * Todas las diapositivas están siempre en la página y solo se ve la activa. Así
 * las imágenes ya están cargadas al avanzar y al imprimir salen todas.
 */
const DECK_CSS = `
@page { size: 1280px 720px; margin: 0; }

@media screen {
  [data-slide] { visibility: hidden; }
  [data-ready] [data-active],
  /* Antes de que React cargue, la dirección (#3) decide cuál se ve. */
  [data-deck]:not([data-ready]) [data-slide]:target,
  [data-deck]:not([data-ready]):not(:has([data-slide]:target)) [data-active] {
    visibility: visible;
    z-index: 1;
  }
}

@media screen and (prefers-reduced-motion: no-preference) {
  /* La nueva entra como una cortina; la anterior espera debajo a que termine. */
  [data-direction] [data-slide] { transition: visibility 0s 0.5s; }
  [data-direction] [data-active] {
    transition: none;
    animation: pitch-forward 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  }
  [data-direction="back"] [data-active] { animation-name: pitch-back; }
}
@keyframes pitch-forward { from { clip-path: inset(0 0 0 100%); } to { clip-path: inset(0); } }
@keyframes pitch-back { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }

@media print {
  /* Solo las diapositivas: fuera encabezados, avisos y herramientas. */
  body *:not(:has([data-deck])):not([data-deck]):not([data-deck] *) { display: none; }
  html, body, body *:has([data-deck]) {
    display: block; height: auto; min-height: 0; max-width: none; margin: 0; padding: 0;
  }
  [data-deck] { position: static; }
  [data-slide] {
    position: relative; width: 1280px; height: 720px;
    break-after: page; print-color-adjust: exact;
  }
  [data-slide]:last-of-type { break-after: auto; }
}
`;

/** Fondo de cada tipo de diapositiva. */
const TONE: Record<Slide["type"], string> = {
  cover: "bg-primary text-primary-foreground",
  problem: "bg-background text-foreground",
  solution: "bg-background text-foreground",
  demo: "bg-muted text-foreground",
  impact: "bg-background text-foreground",
  next: "bg-primary text-primary-foreground",
};

/** Diapositivas cuya esquina inferior derecha, donde va el indicador, es de color. */
const PRIMARY_CORNER: ReadonlySet<Slide["type"]> = new Set([
  "cover",
  "impact",
  "next",
]);

/*
 * --u es la unidad de toda la diapositiva: el 1 % del ancho en 16:9. Se limita por
 * el alto para que nada se salga en otras proporciones, y tiene un mínimo para el
 * celular. Las composiciones horizontales miran la proporción de la diapositiva con
 * @container: `landscape:` no sirve porque al crear el PDF mira el papel.
 */
const FRAME =
  "[--u:max(7px,min(1cqw,1.778cqh))] px-[calc(var(--u)*6)] pt-[calc(var(--u)*5.5)] pb-[max(5rem,calc(var(--u)*8))]";
const BODY =
  "text-[length:calc(var(--u)*2.9)] leading-[1.28] text-pretty [overflow-wrap:anywhere]";
const SMALL =
  "text-[length:max(1rem,calc(var(--u)*1.9))] leading-[1.35] text-pretty [overflow-wrap:anywhere]";
const FOCUS =
  "outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current";

export function Deck({ slides }: { slides: Slide[] }) {
  const total = slides.length;
  const initialHash = useSyncExternalStore(noSubscription, readHash, readServerHash);
  // Al navegar manda este estado y no la dirección, que Next escribe con retraso.
  const [visited, setVisited] = useState<{
    index: number;
    direction: "forward" | "back";
  }>();
  const index = Math.min(
    visited?.index ?? parseHash(initialHash ?? "", total),
    // Por si se borran diapositivas mientras se está viendo la última.
    Math.max(total - 1, 0),
  );

  function show(target: number) {
    if (target === index) return false;
    setVisited({ index: target, direction: target > index ? "forward" : "back" });
    return true;
  }

  function press(key: string) {
    const target = nextIndex(index, key, total);
    if (!show(target)) return false;
    // Sin llenar el historial: "atrás" sale de la presentación de una vez.
    window.history.replaceState(null, "", `#${target + 1}`);
    return true;
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (elementUsesKey(event.target, event.key)) return;
    if (press(event.key)) event.preventDefault();
  });

  // Solo ocurre si alguien cambia el número en la barra de direcciones.
  const onHashChange = useEffectEvent(() => {
    show(parseHash(readHash(), total));
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => onKeyDown(event);
    const handleHashChange = () => onHashChange();
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  // Tercio izquierdo retrocede; el resto avanza.
  function onSlideClick(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest("a, button")) {
      return;
    }
    press(event.clientX < window.innerWidth / 3 ? "ArrowLeft" : "ArrowRight");
  }

  if (total === 0) return null;

  return (
    <main
      data-deck
      data-ready={initialHash === null ? undefined : ""}
      data-direction={visited?.direction}
      aria-roledescription="presentación"
      className="fixed inset-0 z-50 overflow-hidden bg-background font-sans select-none"
    >
      <style>{DECK_CSS}</style>

      <div onClick={onSlideClick}>
        {slides.map((slide, i) => (
          <section
            key={i}
            id={String(i + 1)}
            data-slide
            data-active={i === index ? "" : undefined}
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${total}`}
            className={cn(
              "absolute inset-0 overflow-x-hidden overflow-y-auto [container-type:size]",
              TONE[slide.type],
            )}
          >
            <SlideContent slide={slide} />
          </section>
        ))}
      </div>

      <nav
        aria-label="Diapositivas"
        className={cn(
          "absolute right-[max(0.5rem,2vw)] bottom-[max(0.5rem,1.5vw)] z-10 flex items-center text-[length:max(1rem,1.25vw)] print:hidden",
          PRIMARY_CORNER.has(slides[index].type)
            ? "text-primary-foreground"
            : "text-muted-foreground",
        )}
      >
        <NavButton
          label="Diapositiva anterior"
          disabled={index === 0}
          onClick={() => press("ArrowLeft")}
        >
          <ArrowLeft aria-hidden className="size-[1.25em]" />
        </NavButton>
        <span aria-hidden className="min-w-[3.5em] text-center tabular-nums">
          {index + 1} / {total}
        </span>
        <NavButton
          label="Diapositiva siguiente"
          disabled={index === total - 1}
          onClick={() => press("ArrowRight")}
        >
          <ArrowRight aria-hidden className="size-[1.25em]" />
        </NavButton>
      </nav>

      <p aria-live="polite" className="sr-only print:hidden">
        Diapositiva {index + 1} de {total}: {headingOf(slides[index])}
      </p>
    </main>
  );
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      // No usa `disabled` para que quien navega con teclado no pierda el foco.
      aria-disabled={disabled}
      onClick={onClick}
      onMouseDown={keepFocus}
      className={cn(
        "grid size-[max(2.75rem,2.6em)] place-items-center rounded-lg transition-colors",
        FOCUS,
        disabled ? "opacity-40" : "hover:bg-current/10",
      )}
    >
      {children}
    </button>
  );
}

function SlideContent({ slide }: { slide: Slide }) {
  switch (slide.type) {
    case "cover":
      return <Cover slide={slide} />;
    case "problem":
      return <Problem slide={slide} />;
    case "solution":
      return <Solution slide={slide} />;
    case "demo":
      return <Demo slide={slide} />;
    case "impact":
      return <Impact slide={slide} />;
    case "next":
      return <Next slide={slide} />;
  }
}

function Cover({ slide }: { slide: CoverSlide }) {
  return (
    <div className={cn(FRAME, "flex min-h-full flex-col justify-between gap-[calc(var(--u)*4)]")}>
      <Title as="h1" text={slide.title} scale={1.25} />
      <div className="flex flex-col gap-[calc(var(--u)*2.5)] [@container_(min-aspect-ratio:1/1)]:flex-row [@container_(min-aspect-ratio:1/1)]:items-end [@container_(min-aspect-ratio:1/1)]:justify-between [@container_(min-aspect-ratio:1/1)]:gap-[calc(var(--u)*6)]">
        <p className={cn(BODY, "max-w-[calc(var(--u)*52)]")}>{slide.tagline}</p>
        {slide.team && (
          <p className={cn(SMALL, "[@container_(min-aspect-ratio:1/1)]:max-w-[calc(var(--u)*26)] [@container_(min-aspect-ratio:1/1)]:text-right")}>
            {slide.team}
          </p>
        )}
      </div>
    </div>
  );
}

function Problem({ slide }: { slide: ProblemSlide }) {
  return (
    <div className={cn(FRAME, "flex min-h-full flex-col justify-between gap-[calc(var(--u)*4)]")}>
      <Title text={slide.title} />
      {(slide.detail || slide.source) && (
        <div className="grid gap-[calc(var(--u)*2.5)] [@container_(min-aspect-ratio:1/1)]:grid-cols-[1fr_1.5fr] [@container_(min-aspect-ratio:1/1)]:items-end [@container_(min-aspect-ratio:1/1)]:gap-[calc(var(--u)*6)]">
          {slide.detail && (
            <p className={cn(BODY, "[@container_(min-aspect-ratio:1/1)]:col-start-2 [@container_(min-aspect-ratio:1/1)]:row-start-1")}>
              {slide.detail}
            </p>
          )}
          {slide.source && (
            <p className={cn(SMALL, "text-muted-foreground [@container_(min-aspect-ratio:1/1)]:col-start-1 [@container_(min-aspect-ratio:1/1)]:row-start-1")}>
              {slide.source}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Solution({ slide }: { slide: SolutionSlide }) {
  return (
    <div
      className={cn(
        FRAME,
        "flex min-h-full flex-col gap-[calc(var(--u)*5)] [@container_(min-aspect-ratio:1/1)]:grid [@container_(min-aspect-ratio:1/1)]:grid-cols-[1fr_1.1fr] [@container_(min-aspect-ratio:1/1)]:gap-[calc(var(--u)*6)]",
      )}
    >
      <Title text={slide.title} scale={0.66} columnClass="[@container_(min-aspect-ratio:1/1)]:[--column:38cqw]" />
      <ol className="flex flex-1 flex-col">
        {slide.steps.map((step, i) => (
          <li
            key={i}
            className={cn(
              BODY,
              "flex flex-1 gap-[calc(var(--u)*2)] border-t-2 border-foreground py-[calc(var(--u)*1.8)]",
            )}
          >
            <span aria-hidden className="font-heading font-bold text-primary tabular-nums">
              {i + 1}
            </span>
            <span className="min-w-0">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Demo({ slide }: { slide: DemoSlide }) {
  // Si la captura no carga, queda la versión sin imagen en vez de un hueco roto.
  const [failedSrc, setFailedSrc] = useState<string>();
  const image = slide.image?.src === failedSrc ? undefined : slide.image;

  return (
    <div
      className={cn(
        FRAME,
        "flex min-h-full flex-col gap-[calc(var(--u)*4)]",
        image
          ? "[@container_(min-aspect-ratio:1/1)]:grid [@container_(min-aspect-ratio:1/1)]:grid-cols-[1fr_2.1fr] [@container_(min-aspect-ratio:1/1)]:gap-[calc(var(--u)*4)]"
          : "justify-between",
      )}
    >
      <div className={cn("flex flex-col items-start justify-between gap-[calc(var(--u)*4)]", !image && "flex-1")}>
        <Title
          text={slide.title}
          scale={image ? 0.55 : 1}
          columnClass={image ? "[@container_(min-aspect-ratio:1/1)]:[--column:26cqw]" : undefined}
        />
        <a
          href={slide.link.href}
          target="_blank"
          rel="noopener"
          onMouseDown={keepFocus}
          className={cn(
            "inline-flex items-center gap-[0.5em] rounded-lg bg-primary px-[1.1em] py-[0.7em] text-[length:calc(var(--u)*2.5)] leading-tight font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-primary",
            FOCUS,
          )}
        >
          {slide.link.label}
          <span className="sr-only">(se abre en otra pestaña)</span>
          <ArrowUpRight aria-hidden className="size-[1.1em] shrink-0" />
        </a>
      </div>
      {image && (
        <div className="flex items-start justify-center">
          <Image
            src={image.src}
            alt={image.alt}
            // Solo reservan espacio; la proporción real la da el archivo.
            width={1600}
            height={900}
            unoptimized
            loading="eager"
            onError={() => setFailedSrc(image.src)}
            className="h-auto max-h-[55cqh] w-auto max-w-full rounded-lg border [@container_(min-aspect-ratio:1/1)]:max-h-[calc(100cqh-var(--u)*5.5-max(5rem,var(--u)*8))]"
          />
        </div>
      )}
    </div>
  );
}

function Impact({ slide }: { slide: ImpactSlide }) {
  return (
    <div className="grid min-h-full auto-rows-fr [@container_(min-aspect-ratio:1/1)]:grid-cols-2">
      <div className={cn(FRAME, "pb-[calc(var(--u)*5)] [@container_(min-aspect-ratio:1/1)]:pr-[calc(var(--u)*4)]")}>
        <Title
          as="p"
          text={slide.before}
          scale={0.66}
          className="font-medium text-muted-foreground"
          columnClass="[@container_(min-aspect-ratio:1/1)]:[--column:39cqw]"
        />
      </div>
      <div
        className={cn(
          FRAME,
          "flex flex-col justify-between gap-[calc(var(--u)*4)] bg-primary text-primary-foreground [@container_(min-aspect-ratio:1/1)]:pl-[calc(var(--u)*4)]",
        )}
      >
        <Title text={slide.after} scale={0.66} columnClass="[@container_(min-aspect-ratio:1/1)]:[--column:39cqw]" />
        {slide.evidence && <p className={SMALL}>{slide.evidence}</p>}
      </div>
    </div>
  );
}

function Next({ slide }: { slide: NextSlide }) {
  return (
    <div className={cn(FRAME, "flex min-h-full flex-col justify-between gap-[calc(var(--u)*4)]")}>
      <Title text={slide.title} />
      <div className="flex flex-col gap-[calc(var(--u)*2.5)] [@container_(min-aspect-ratio:1/1)]:flex-row [@container_(min-aspect-ratio:1/1)]:items-end [@container_(min-aspect-ratio:1/1)]:justify-between [@container_(min-aspect-ratio:1/1)]:gap-[calc(var(--u)*6)]">
        <p className={cn(BODY, "max-w-[calc(var(--u)*48)]")}>{slide.ask}</p>
        {slide.contact && (
          // Un enlace por renglón y algo más pequeño que el cuerpo, para que una dirección larga no se parta.
          <p className="text-[length:max(1rem,calc(var(--u)*2.3))] leading-[1.4] font-semibold whitespace-pre-line [overflow-wrap:anywhere] [@container_(min-aspect-ratio:1/1)]:max-w-[calc(var(--u)*46)] [@container_(min-aspect-ratio:1/1)]:shrink-0 [@container_(min-aspect-ratio:1/1)]:text-right">
            {slide.contact}
          </p>
        )}
      </div>
    </div>
  );
}

function Title({
  as: Tag = "h2",
  text,
  scale = 1,
  className,
  columnClass,
}: {
  as?: "h1" | "h2" | "p";
  text: string;
  scale?: number;
  className?: string;
  /** Ancho de la columna (--column) cuando el título no ocupa toda la diapositiva. */
  columnClass?: string;
}) {
  return (
    <Tag
      style={titleSize(text, scale)}
      className={cn(
        "font-heading leading-[1.04] font-bold tracking-[-0.025em] text-balance [--column:86cqw] [overflow-wrap:anywhere]",
        columnClass,
        className,
      )}
    >
      {text}
    </Tag>
  );
}

/**
 * Letra tan grande como permitan el largo del texto y su palabra más larga, para
 * que un título escrito con prisa no se corte ni se parta a mitad de palabra.
 */
function titleSize(text: string, scale: number): CSSProperties {
  const longestWord = Math.max(...text.split(/\s+/).map((word) => word.length), 1);
  const units =
    text.length <= 12 ? 13 : text.length <= 30 ? 9.8 : text.length <= 60 ? 7.4 : text.length <= 90 ? 6.2 : 5;

  return {
    fontSize: `min(calc(var(--u) * ${units * scale}), calc(var(--column) / ${longestWord * 0.62}))`,
  };
}

function headingOf(slide: Slide): string {
  return slide.type === "impact" ? slide.after : slide.title;
}

/** Evita que el ratón deje el foco en un botón y la barra espaciadora lo repita. */
function keepFocus(event: MouseEvent) {
  event.preventDefault();
}

/** Teclas que el elemento con foco necesita para sí: la presentación las respeta. */
function elementUsesKey(target: EventTarget | null, key: string): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.closest("input, textarea, select")) return true;
  return key === " " && target.closest("a, button") !== null;
}

function noSubscription() {
  return () => {};
}

function readHash(): string {
  return window.location.hash;
}

/** En el servidor la dirección aún no se conoce. */
function readServerHash(): null {
  return null;
}
