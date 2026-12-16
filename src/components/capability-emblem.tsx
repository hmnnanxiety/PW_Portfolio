import "@/styles/capability-emblem.css";

function Terminal() {
  return <>
    <rect x="4" y="12" width="68" height="52" rx="5" /><path d="M4 24h68" />
    {[11,17,23].map((x,i) => <circle className="terminal-dot" key={x} cx={x} cy="18" r="1.4" fill="currentColor" style={{animationDelay: i * -0.28 + "s"}} />)}
    <path className="bracket left" d="m26 32-6 6 6 6"/><path className="slash" d="m39 30-5 16"/>
    <path className="bracket right" d="m46 32 6 6-6 6"/><path className="cursor" d="M60 34v10"/>
    <path className="syntax" d="M13 51h22"/><path className="syntax second" d="M13 56h35"/>
  </>;
}

function SpeedGraph() {
  return <>
    <path opacity=".3" d="M7 12v51h62"/>
    {["M10 57C36 57 40 18 66 18", "M10 57C14 20 32 18 66 18"].map((d,i) =>
      <g key={d} className={i ? "curve fast" : "curve slow"}>
        <path d={d}/><g style={{offsetPath: `path('${d}')`}} className="playhead">
          <circle r="3" fill="currentColor" stroke="var(--surface)"/>
        </g>
      </g>)}
    {[[10,57,16],[66,18,-16]].map(([x,y,length]) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <g className={length>0?"handle first":"handle"}><g className="arm"><path d={`M0 0h${length}`} opacity=".55"/><circle cx={length} r="1.5"/></g><path d="m0-3 3 3-3 3-3-3Z" fill="var(--surface)"/></g>
      </g>)}
  </>;
}

function Telemetry() {
  const points = [[12,56],[29,35],[45,42],[62,19]];
  return <>
    <path opacity=".45" d="M7 12v51h62"/>
    <path className="trend" pathLength="1" d="m12 56 17-21 16 7 17-23"/>
    {[0,1].map(i=><circle key={i} className={i?"ping echo":"ping"} cx="62" cy="19" r="5"/>)}
    {points.map(([x,y],i)=><circle key={x} className="data-node" style={{animationDelay:i*60+"ms"}} cx={x} cy={y} r="2.6" fill="var(--surface)"/>)}
  </>;
}

function Wireframe() {
  return <>
    <rect x="6" y="12" width="64" height="52" rx="4"/><path d="M6 23h64"/>
    <rect className="sidebar" x="12" y="30" width="14" height="26" rx="1.5"/>
    <g className="content-block"><rect x="32" y="30" width="31" height="13" rx="1.5"/><path d="M32 49h23m-23 6h16"/></g>
    <rect className="selection" x="12" y="30" width="14" height="26" fill="currentColor" stroke="none"/>
    {[[28,28],[65,28],[28,57],[65,57]].map(([x,y])=><rect key={x+"-"+y} className="corner" x={x-2} y={y-2} width="4" height="4" fill="var(--surface)"/>)}
  </>;
}

const designs = [Terminal, SpeedGraph, Telemetry, Wireframe];
export function CapabilityEmblem({index}: {index:number}) {
  const Design = designs[index];
  return <svg className="cap-emblem" viewBox="0 0 76 76" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><Design/></svg>;
}
