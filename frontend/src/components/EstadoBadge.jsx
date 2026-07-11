const ESTADOS = {
  NO_RESPONDIDO: { texto: 'Sin respuestas', clase: 'bg-neon-amber/15 text-neon-amber border-neon-amber/40' },
  NO_SOLUCIONADO: { texto: 'En progreso', clase: 'bg-neon-cyan/15 text-neon-cyan border-neon-cyan/40' },
  SOLUCIONADO: { texto: 'Resuelta', clase: 'bg-neon-green/15 text-neon-green border-neon-green/40' },
  CERRADO: { texto: 'Cerrada', clase: 'bg-slate-500/15 text-slate-400 border-slate-500/40' },
};

export default function EstadoBadge({ estado }) {
  const { texto, clase } = ESTADOS[estado] ?? ESTADOS.NO_RESPONDIDO;
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold ${clase}`}>
      {texto}
    </span>
  );
}
