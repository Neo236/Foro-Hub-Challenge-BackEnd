// Sigil.jsx — Sigilos pixel-art (SVG inline, monocromo) para StackQuest.
// Estetica JRPG 16-bit (Dragon Quest). Reemplazan emojis de sistema.
// Cada sigilo es una silueta de 16x16 hecha solo con <rect> (pixel-art nitido).
// Todos los rect usan fill="currentColor": heredan el color del texto via CSS,
// asi el mismo sigilo sirve en oro, hueso o arcano segun la clase del padre.

export default function Sigil({ name, size = 16, className = '' }) {
  const sigils = {
    // sword — espada vertical: punta arriba, hoja fina, guarda a ~2/3, pomo abajo
    sword: (
      <>
        <rect x="7" y="1" width="1" height="1" fill="currentColor" />
        <rect x="7" y="2" width="2" height="8" fill="currentColor" />
        <rect x="3" y="10" width="10" height="1" fill="currentColor" />
        <rect x="7" y="11" width="2" height="3" fill="currentColor" />
        <rect x="6" y="14" width="4" height="1" fill="currentColor" />
      </>
    ),

    // gear — engranaje: cuerpo cuadrado-redondeado, 4 dientes y agujero central
    gear: (
      <>
        <rect x="6" y="2" width="4" height="2" fill="currentColor" />
        <rect x="4" y="4" width="8" height="2" fill="currentColor" />
        <rect x="4" y="6" width="2" height="4" fill="currentColor" />
        <rect x="10" y="6" width="2" height="4" fill="currentColor" />
        <rect x="4" y="10" width="8" height="2" fill="currentColor" />
        <rect x="2" y="6" width="2" height="4" fill="currentColor" />
        <rect x="12" y="6" width="2" height="4" fill="currentColor" />
        <rect x="6" y="12" width="4" height="2" fill="currentColor" />
      </>
    ),

    // brackets — simbolo de codigo < >: dos chevrons enfrentados
    brackets: (
      <>
        {/* chevron izquierdo < */}
        <rect x="6" y="4" width="2" height="1" fill="currentColor" />
        <rect x="5" y="5" width="2" height="1" fill="currentColor" />
        <rect x="4" y="6" width="2" height="1" fill="currentColor" />
        <rect x="3" y="7" width="2" height="2" fill="currentColor" />
        <rect x="4" y="9" width="2" height="1" fill="currentColor" />
        <rect x="5" y="10" width="2" height="1" fill="currentColor" />
        <rect x="6" y="11" width="2" height="1" fill="currentColor" />
        {/* chevron derecho > */}
        <rect x="8" y="4" width="2" height="1" fill="currentColor" />
        <rect x="9" y="5" width="2" height="1" fill="currentColor" />
        <rect x="10" y="6" width="2" height="1" fill="currentColor" />
        <rect x="11" y="7" width="2" height="2" fill="currentColor" />
        <rect x="10" y="9" width="2" height="1" fill="currentColor" />
        <rect x="9" y="10" width="2" height="1" fill="currentColor" />
        <rect x="8" y="11" width="2" height="1" fill="currentColor" />
      </>
    ),

    // whale — ballena estilo Docker: cuerpo ovalado, chorro arriba, cola (fluke)
    whale: (
      <>
        <rect x="4" y="2" width="3" height="1" fill="currentColor" />
        <rect x="5" y="3" width="1" height="4" fill="currentColor" />
        <rect x="4" y="7" width="8" height="1" fill="currentColor" />
        <rect x="3" y="8" width="2" height="1" fill="currentColor" />
        <rect x="6" y="8" width="7" height="1" fill="currentColor" />
        <rect x="3" y="9" width="10" height="1" fill="currentColor" />
        <rect x="4" y="10" width="8" height="1" fill="currentColor" />
        <rect x="12" y="5" width="2" height="3" fill="currentColor" />
      </>
    ),

    // cloud — nube: dos bultos redondeados arriba y base plana
    cloud: (
      <>
        <rect x="4" y="5" width="2" height="1" fill="currentColor" />
        <rect x="8" y="5" width="3" height="1" fill="currentColor" />
        <rect x="3" y="6" width="10" height="1" fill="currentColor" />
        <rect x="2" y="7" width="12" height="1" fill="currentColor" />
        <rect x="2" y="8" width="12" height="2" fill="currentColor" />
      </>
    ),

    // database — cilindro: elipse arriba, cuerpo con 2 franjas, base curva
    database: (
      <>
        <rect x="5" y="2" width="6" height="1" fill="currentColor" />
        <rect x="3" y="3" width="10" height="2" fill="currentColor" />
        <rect x="3" y="5" width="10" height="2" fill="currentColor" />
        <rect x="3" y="8" width="10" height="2" fill="currentColor" />
        <rect x="3" y="11" width="10" height="2" fill="currentColor" />
        <rect x="4" y="13" width="8" height="1" fill="currentColor" />
      </>
    ),

    // map — mapa plegado: rectangulo con 2 pliegues verticales y una X (destino)
    map: (
      <>
        <rect x="2" y="3" width="12" height="1" fill="currentColor" />
        <rect x="2" y="12" width="12" height="1" fill="currentColor" />
        <rect x="2" y="4" width="1" height="8" fill="currentColor" />
        <rect x="13" y="4" width="1" height="8" fill="currentColor" />
        <rect x="6" y="4" width="1" height="8" fill="currentColor" />
        <rect x="9" y="4" width="1" height="8" fill="currentColor" />
        {/* marca X (tesoro) */}
        <rect x="3" y="6" width="1" height="1" fill="currentColor" />
        <rect x="5" y="6" width="1" height="1" fill="currentColor" />
        <rect x="4" y="7" width="1" height="1" fill="currentColor" />
        <rect x="3" y="8" width="1" height="1" fill="currentColor" />
        <rect x="5" y="8" width="1" height="1" fill="currentColor" />
      </>
    ),

    // slime — slime de Dragon Quest: gota redondeada, dos ojos y boca ancha
    slime: (
      <>
        <rect x="7" y="3" width="2" height="1" fill="currentColor" />
        <rect x="6" y="4" width="4" height="1" fill="currentColor" />
        <rect x="5" y="5" width="6" height="1" fill="currentColor" />
        <rect x="4" y="6" width="8" height="1" fill="currentColor" />
        {/* filas con ojos (huecos en col 6 y 9) */}
        <rect x="3" y="7" width="3" height="2" fill="currentColor" />
        <rect x="7" y="7" width="2" height="2" fill="currentColor" />
        <rect x="10" y="7" width="3" height="2" fill="currentColor" />
        <rect x="2" y="9" width="12" height="1" fill="currentColor" />
        {/* fila con boca (hueco cols 6-9) */}
        <rect x="2" y="10" width="4" height="1" fill="currentColor" />
        <rect x="10" y="10" width="4" height="1" fill="currentColor" />
        <rect x="2" y="11" width="12" height="1" fill="currentColor" />
      </>
    ),

    // quest — marcador de mision: signo de exclamacion grueso (barra + punto)
    quest: (
      <>
        <rect x="6" y="2" width="4" height="8" fill="currentColor" />
        <rect x="6" y="11" width="4" height="3" fill="currentColor" />
      </>
    ),

    // compass — brujula / rosa de los vientos: rombo de 4 puntas con centro
    compass: (
      <>
        <rect x="7" y="2" width="2" height="3" fill="currentColor" />
        <rect x="6" y="5" width="4" height="1" fill="currentColor" />
        <rect x="5" y="6" width="6" height="1" fill="currentColor" />
        <rect x="2" y="7" width="12" height="2" fill="currentColor" />
        <rect x="5" y="9" width="6" height="1" fill="currentColor" />
        <rect x="6" y="10" width="4" height="1" fill="currentColor" />
        <rect x="7" y="11" width="2" height="3" fill="currentColor" />
      </>
    ),

    // bug — bicho: cuerpo ovalado, 2 antenas arriba, 3 patas por lado
    bug: (
      <>
        {/* antenas */}
        <rect x="4" y="1" width="1" height="1" fill="currentColor" />
        <rect x="5" y="2" width="1" height="1" fill="currentColor" />
        <rect x="11" y="1" width="1" height="1" fill="currentColor" />
        <rect x="10" y="2" width="1" height="1" fill="currentColor" />
        {/* cuerpo */}
        <rect x="6" y="3" width="4" height="1" fill="currentColor" />
        <rect x="5" y="4" width="6" height="1" fill="currentColor" />
        <rect x="4" y="5" width="8" height="3" fill="currentColor" />
        <rect x="5" y="8" width="6" height="2" fill="currentColor" />
        <rect x="6" y="10" width="4" height="1" fill="currentColor" />
        <rect x="7" y="11" width="2" height="1" fill="currentColor" />
        {/* patas izquierda */}
        <rect x="2" y="5" width="2" height="1" fill="currentColor" />
        <rect x="2" y="7" width="2" height="1" fill="currentColor" />
        <rect x="2" y="9" width="3" height="1" fill="currentColor" />
        {/* patas derecha */}
        <rect x="12" y="5" width="2" height="1" fill="currentColor" />
        <rect x="12" y="7" width="2" height="1" fill="currentColor" />
        <rect x="11" y="9" width="3" height="1" fill="currentColor" />
      </>
    ),

    // bolt — rayo: zigzag diagonal grueso
    bolt: (
      <>
        <rect x="9" y="2" width="3" height="1" fill="currentColor" />
        <rect x="8" y="3" width="3" height="1" fill="currentColor" />
        <rect x="7" y="4" width="3" height="1" fill="currentColor" />
        <rect x="6" y="5" width="3" height="1" fill="currentColor" />
        <rect x="5" y="6" width="6" height="1" fill="currentColor" />
        <rect x="7" y="7" width="3" height="1" fill="currentColor" />
        <rect x="6" y="8" width="3" height="1" fill="currentColor" />
        <rect x="5" y="9" width="3" height="1" fill="currentColor" />
        <rect x="4" y="10" width="3" height="1" fill="currentColor" />
        <rect x="4" y="11" width="2" height="1" fill="currentColor" />
      </>
    ),

    // castle — castillo: base con almenas (merlones) arriba y una puerta/arco
    castle: (
      <>
        {/* merlones */}
        <rect x="2" y="2" width="2" height="1" fill="currentColor" />
        <rect x="5" y="2" width="2" height="1" fill="currentColor" />
        <rect x="8" y="2" width="2" height="1" fill="currentColor" />
        <rect x="11" y="2" width="2" height="1" fill="currentColor" />
        {/* muro */}
        <rect x="2" y="3" width="11" height="7" fill="currentColor" />
        {/* arco de la puerta (hueco en col 7) */}
        <rect x="2" y="10" width="5" height="1" fill="currentColor" />
        <rect x="8" y="10" width="5" height="1" fill="currentColor" />
        {/* laterales de la puerta (hueco cols 6-8) */}
        <rect x="2" y="11" width="4" height="3" fill="currentColor" />
        <rect x="9" y="11" width="4" height="3" fill="currentColor" />
      </>
    ),

    // trophy — copa: caliz con dos asas, tallo y base
    trophy: (
      <>
        {/* caliz */}
        <rect x="4" y="3" width="8" height="3" fill="currentColor" />
        <rect x="5" y="6" width="6" height="1" fill="currentColor" />
        <rect x="6" y="7" width="4" height="1" fill="currentColor" />
        {/* asa izquierda */}
        <rect x="3" y="3" width="1" height="1" fill="currentColor" />
        <rect x="2" y="4" width="1" height="1" fill="currentColor" />
        <rect x="3" y="5" width="1" height="1" fill="currentColor" />
        {/* asa derecha */}
        <rect x="12" y="3" width="1" height="1" fill="currentColor" />
        <rect x="13" y="4" width="1" height="1" fill="currentColor" />
        <rect x="12" y="5" width="1" height="1" fill="currentColor" />
        {/* tallo */}
        <rect x="7" y="8" width="2" height="3" fill="currentColor" />
        {/* base */}
        <rect x="6" y="11" width="4" height="1" fill="currentColor" />
        <rect x="4" y="12" width="8" height="2" fill="currentColor" />
      </>
    ),
  };

  const content = sigils[name] || sigils.quest;

  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {content}
    </svg>
  );
}
