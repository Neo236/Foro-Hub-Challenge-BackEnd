import { Link } from 'react-router-dom';
import Sigil from '../components/Sigil';

// 404 como 'encuentro' JRPG: te topás con un slime en una zona inexplorada.
export default function PaginaPerdida() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <section className="panel-neon relative p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center border border-bone/25 bg-ink-abyss/50 text-emerald">
          <Sigil name="slime" size={40} />
        </div>
        <p className="eyebrow-label text-xs text-bone-dim">Zona inexplorada</p>
        <h1 className="title-pixel mt-2 text-lg text-gold">Error 404</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-bone-dim">
          Te perdiste en un reino desconocido. Este camino no lleva a ninguna misión.
        </p>
        <Link to="/" className="btn-neon mt-6">Volver al pueblo</Link>
      </section>
    </div>
  );
}
