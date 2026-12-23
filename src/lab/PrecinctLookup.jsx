// The app's two-step lookup drawn on real precincts, for one point. Of the app's 54,718 rectangles, 29
// are in the whole 1000 by 600 map picture and 15 touch the part drawn here (checked against the shipped database,
// 2026-12-22), so the three left are the app's own.
import { labPrecinctShapes } from './precinctShapes.js';

const POINT = [556, 274]; // Inside three rectangles and well inside one real shape.
const CROP = '274 78 460 440';

const inRing = (ring, [x, y]) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

const precincts = labPrecinctShapes.map(({ id, shapes }) => {
  const xs = shapes.flat().map(([x]) => x);
  const ys = shapes.flat().map(([, y]) => y);
  return { id, shapes, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
});
const left = precincts.filter(({ box: [x1, y1, x2, y2] }) => (
  POINT[0] >= x1 && POINT[0] <= x2 && POINT[1] >= y1 && POINT[1] <= y2
));
const match = left.find(({ shapes }) => shapes.some((ring) => inRing(ring, POINT)));

const Boxes = ({ items, className }) => items.map(({ id, box: [x1, y1, x2, y2] }) => (
  <rect key={id} x={x1} y={y1} width={x2 - x1} height={y2 - y1} className={className} />
));
const Shapes = ({ items, className }) => items.flatMap(({ id, shapes }) => shapes.map((ring, index) => (
  <polygon key={`${id}-${index}`} points={ring.map((point) => point.join(',')).join(' ')} className={className} />
)));

const steps = [
  {
    title: 'Tap the map, or open the app',
    count: '54,718 shapes',
    text: 'Either way the input is one coordinate.',
    drawing: <Shapes items={precincts} className="px-faint" />,
  },
  {
    title: 'Rectangle pass',
    count: `${left.length} left`,
    text: 'Every precinct is wrapped in a simple box, and an index drops every box that does not contain the coordinate.',
    drawing: <><Boxes items={precincts} className="px-faint" /><Boxes items={left} className="px-left" /></>,
  },
  {
    title: 'Boundary pass',
    count: '1 precinct',
    text: 'The few precincts left get their real shape traced to find the one holding the coordinate.',
    drawing: <><Shapes items={left} className="px-left" /><Shapes items={[match]} className="px-match" /></>,
  },
];

export default function PrecinctLookup() {
  return (
    <figure className="px-lookup">
      <ol>
        {steps.map(({ title, count, text, drawing }) => (
          <li key={title}>
            <h3>{title}</h3>
            <svg viewBox={CROP} aria-hidden="true">
              <image href="/projects/precinctly/map.webp" width="1000" height="600" />
              {drawing}
              <circle cx={POINT[0]} cy={POINT[1]} r="12" className="px-point" />
            </svg>
            <p><strong>{count}</strong>{text}</p>
          </li>
        ))}
      </ol>
      <figcaption>The whole lookup runs on the phone without a server or a network request.</figcaption>
    </figure>
  );
}
