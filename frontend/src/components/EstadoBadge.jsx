// Chips 'potion' planos: cada hue codifica un estado del juego (sin glow, borde de hueso).
const ESTADOS = {
  NO_RESPONDIDO: { texto: 'Sin respuestas', punto: 'bg-gold', txt: 'text-gold', bd: 'border-gold/45' },
  NO_SOLUCIONADO: { texto: 'En progreso', punto: 'bg-arcane', txt: 'text-arcane', bd: 'border-arcane/45' },
  SOLUCIONADO: { texto: 'Resuelta', punto: 'bg-emerald', txt: 'text-emerald', bd: 'border-emerald/45' },
  CERRADO: { texto: 'Cerrada', punto: 'bg-ember', txt: 'text-ember', bd: 'border-ember/45' },
};

export default function EstadoBadge({ estado }) {
  const e = ESTADOS[estado] ?? ESTADOS.NO_RESPONDIDO;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border ${e.bd} bg-ink-abyss/50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${e.txt}`}
    >
      <span className={`inline-block h-1.5 w-1.5 ${e.punto}`} aria-hidden></span>
      {e.texto}
    </span>
  );
}
