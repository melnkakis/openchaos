/**
 * The title of Year 2: a tower crane standing on "OPENCHAOS" and lowering a
 * "2" beside it, so the name reads "OpenChaos 2" while the 2 swings lightly.
 * Everything shares one drawing, so the ground, the title, the 2 and
 * "under construction" line up exactly whatever the screen size.
 */
export function Crane() {
  // "OPENCHAOS" in Anton at 152px is 652 wide (measured in the browser): the ground
  // ends there, and the 2 hangs just past it.
  const titleEnd = 654;
  const ground = 250;
  // Anton's capitals are 0.87 of its size: at 152px they fill the 132px below the ground.
  const titleBaseline = 394;

  const mastLeft = 60;
  const mastRight = 80;
  const mastTop = 50;
  const jibTop = 50;
  const jibBottom = 64;
  const jibStart = 0;
  const jibEnd = 808;

  const block = { left: 690, width: 92, top: ground + 12, bottom: titleBaseline };
  const trolley = block.left + block.width / 2;
  const blockRight = block.left + block.width;

  const mastBraces: string[] = [];
  for (let y = mastTop; y < ground; y += 20) {
    mastBraces.push(`M${mastLeft} ${y} L${mastRight} ${y + 20} M${mastRight} ${y} L${mastLeft} ${y + 20}`);
  }
  const jibBraces: string[] = [];
  for (let x = mastRight; x + 16 <= jibEnd; x += 16) {
    jibBraces.push(`M${x} ${jibBottom} L${x + 8} ${jibTop} L${x + 16} ${jibBottom}`);
  }
  const apex = (mastLeft + mastRight) / 2;

  return (
    <svg className="y2-crane" viewBox="-4 0 820 448" role="img" aria-labelledby="y2-crane-title">
      <title id="y2-crane-title">OpenChaos 2, under construction</title>

      {/* Mast, standing on the title */}
      <g className="y2-crane-steel">
        <path d={`M${mastLeft} ${mastTop} V${ground} M${mastRight} ${mastTop} V${ground}`} />
        <path d={mastBraces.join(" ")} className="y2-crane-thin" />
        <rect x={mastLeft - 8} y={ground - 8} width={mastRight - mastLeft + 16} height="8" />
      </g>

      {/* Apex and the ties that hold the jibs */}
      <g className="y2-crane-steel">
        <path d={`M${mastLeft + 4} ${jibTop} L${apex} 12 L${mastRight - 4} ${jibTop}`} />
        <path d={`M${apex} 12 L${jibStart + 8} ${jibTop}`} className="y2-crane-thin" />
        <path d={`M${apex} 12 L${jibEnd - 140} ${jibTop}`} className="y2-crane-thin" />
      </g>

      {/* Jib and counter-jib */}
      <g className="y2-crane-steel">
        <path d={`M${jibStart} ${jibTop} H${jibEnd} M${jibStart} ${jibBottom} H${jibEnd}`} />
        <path d={jibBraces.join(" ")} className="y2-crane-thin" />
        <path d={`M${jibEnd} ${jibTop} V${jibBottom}`} />
      </g>

      {/* Counterweight and cab */}
      <rect x={jibStart + 2} y={jibBottom} width="40" height="24" className="y2-crane-weight" />
      <rect x={mastRight} y={jibBottom} width="26" height="20" className="y2-crane-cab" />
      <rect x={mastRight + 14} y={jibBottom + 4} width="8" height="8" className="y2-crane-window" />

      {/* Trolley */}
      <rect x={trolley - 14} y={jibBottom} width="28" height="8" className="y2-crane-weight" />

      {/* The ground ends where the title ends */}
      <rect x="0" y={ground} width={titleEnd} height="10" className="y2-crane-ground" />

      <text x="0" y={titleBaseline} className="y2-crane-title">
        OPENCHAOS
      </text>
      <text x="2" y={titleBaseline + 44} textLength={blockRight - 2} lengthAdjust="spacing" className="y2-crane-sub">
        UNDER CONSTRUCTION
      </text>

      {/* The 2 swings from the trolley, beside the title */}
      <g className="y2-crane-load" style={{ transformOrigin: `${trolley}px ${jibBottom + 8}px` }}>
        <path d={`M${trolley - 4} ${jibBottom + 8} V${block.top - 26} M${trolley + 4} ${jibBottom + 8} V${block.top - 26}`} className="y2-crane-cable" />
        <path d={`M${trolley} ${block.top - 26} L${block.left + 8} ${block.top} M${trolley} ${block.top - 26} L${blockRight - 8} ${block.top}`} className="y2-crane-cable" />
        <path d={`M${trolley - 6} ${block.top - 32} h12 v8 h-12 z`} className="y2-crane-weight" />
        <rect x={block.left} y={block.top} width={block.width} height={block.bottom - block.top} rx="4" className="y2-crane-block" />
        <text x={trolley} y={block.bottom - 16} textAnchor="middle" className="y2-crane-two">
          2
        </text>
      </g>
    </svg>
  );
}
