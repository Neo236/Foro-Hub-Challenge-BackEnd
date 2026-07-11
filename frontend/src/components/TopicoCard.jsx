import { Link } from 'react-router-dom';
import { Clock, BookOpen } from 'lucide-react';
import EstadoBadge from './EstadoBadge';

export function fechaRelativa(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutos = Math.floor(diffMs / 60000);
  if (minutos < 1) return 'recién';
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? 'hace 1 día' : `hace ${dias} días`;
}

export default function TopicoCard({ topico }) {
  return (
    <Link
      to={`/mision/${topico.id}`}
      className="panel-neon panel-neon-hover block p-5"
      aria-label={`Ver misión: ${topico.titulo}`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-100 leading-snug">{topico.titulo}</h3>
        <EstadoBadge estado={topico.status} />
      </div>

      <p className="mb-4 line-clamp-2 text-sm text-slate-400">{topico.mensaje}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neon-violet-strong/30 text-[10px] font-bold text-neon-violet">
            {topico.autor?.charAt(0).toUpperCase() ?? '?'}
          </span>
          {topico.autor}
        </span>
        <span className="flex items-center gap-1 text-neon-cyan/80">
          <BookOpen size={12} aria-hidden /> {topico.curso}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={12} aria-hidden /> {fechaRelativa(topico.fechaCreacion)}
        </span>
      </div>
    </Link>
  );
}
