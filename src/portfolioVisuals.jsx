import { useState, useEffect, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { erewhonIngredients } from './lab/erewhonIngredients.js';
import { labPrecinctShapes } from './lab/precinctShapes.js';
import OverlayDialog from './lab/OverlayDialog.jsx';
import { projectDemos } from './lab/projectDemos.jsx';
import DitherAvatar from './vendor/dither-kit/DitherAvatar.jsx';

// === WOBBLE SYSTEM ===
// Motion tiers mapped to physical weight. Erewhon matches the source archive's 140ms boil.
const WOBBLE_SPEED_MS = { erewhon: 140, alive: 170, calm: 600, slow: 1300 };
const WOBBLE_FRAME_COUNT = { erewhon: 4, alive: 3, calm: 3, slow: 3 };

const WobbleDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      {[
        { id: 'wobble-alive', speed: 'alive', baseFrequency: '0.012 0.009', scale: 6.5, seed: 13 },
        { id: 'wobble-calm', speed: 'calm', baseFrequency: '0.02 0.016', scale: 2.2, seed: 29 },
        { id: 'wobble-erewhon', speed: 'erewhon', type: 'fractalNoise', baseFrequency: '0.045', scale: 2.6, seed: 3, seeds: [3, 17, 29, 41] },
        { id: 'wobble-slow', speed: 'slow', baseFrequency: '0.012 0.01', scale: 2.2, seed: 89 },
      ].map(f => (
        <filter key={f.id} id={f.id} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence
            data-wobble={f.speed}
            data-seeds={(f.seeds || [f.seed, f.seed + 100, f.seed + 200]).join(',')}
            type={f.type || 'turbulence'}
            baseFrequency={f.baseFrequency}
            numOctaves="2"
            seed={f.seed}
            result="warp"
          />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale={f.scale} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ))}
    </defs>
  </svg>
);

// Read after the first render, so the page React builds matches the prerendered one.
const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  return reduced;
};

export const useWobbleLoop = (rootRef) => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frames = { erewhon: 0, alive: 0, calm: 0, slow: 0 };
    const last = { erewhon: 0, alive: 0, calm: 0, slow: 0 };
    let raf;

    const tick = (time) => {
      for (const speed of Object.keys(WOBBLE_SPEED_MS)) {
        if (time - last[speed] >= WOBBLE_SPEED_MS[speed]) {
          last[speed] = time;
          frames[speed] = (frames[speed] + 1) % WOBBLE_FRAME_COUNT[speed];
          rootRef.current?.querySelectorAll(`[data-wobble="${speed}"]`).forEach((node) => {
            node.setAttribute('seed', node.dataset.seeds.split(',')[frames[speed]]);
          });
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rootRef]);
};

// Sketched frame border, slow tier — drawn inside the parent, which must be position: relative
const WobblyFrameBorder = ({ stroke = '#9a9d98', strokeWidth = 1.5, radius = 12 }) => (
  <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex: 2 }} aria-hidden="true">
    <rect x="2.5" y="2.5" width="calc(100% - 5px)" height="calc(100% - 5px)" rx={radius} fill="none" stroke={stroke} strokeWidth={strokeWidth} filter="url(#wobble-slow)" />
  </svg>
);

// Hand-drawn, slightly wobbling project icons (white line art on the accent tile)
const ProjIcon = ({ size = 20, style, paths }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true"
    style={{ ...style, fill: 'none', stroke: 'currentColor', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round', filter: 'url(#wobble-calm)', overflow: 'visible' }}
    dangerouslySetInnerHTML={{ __html: paths }} />
);
const IconCyberCredit = (p) => <ProjIcon {...p} paths={`<circle cx="32" cy="32" r="18"/><path d="M32 22 L40 32 L32 42 L24 32 Z"/>`} />;
const IconIceCream = (p) => <ProjIcon {...p} paths={`<path d="M20 27 Q21 18 27 17 Q29 11 34 14 Q41 12 42 20 Q46 23 43 27 Z"/><path d="M23 27 L32 51 L41 27"/>`} />;
const IconCodeBrackets = (p) => <ProjIcon {...p} paths={`<path d="M22 21 L12 32 L22 43"/><path d="M42 21 L52 32 L42 43"/><path d="M37 17 L27 47"/>`} />;
const IconBriefcase = (p) => <ProjIcon {...p} paths={`<rect x="12" y="23" width="40" height="28" rx="4"/><path d="M25 23 V17 H39 V23"/><path d="M12 35 H52"/>`} />;

const projects = [
  {
    id: 'pocket-room', title: 'Pocket Room', desc: 'A Mac app that grades and exports clips from my DJI Osmo Pocket', tech: ['Electron', 'JavaScript', 'WebGL', 'FFmpeg', 'Swift'], repo: 'https://github.com/gaoe03/pocket-room', type: 'Sep 2026',
    category: 'Mac App' },
  {
    id: 'image-tagger', title: 'Image Tagger', desc: 'Searches a 20,000-image art reference archive I saved from Twitter. I built one for my travel clips too.', tech: ['Python', 'Swift', 'OpenAI models'], type: 'Nov 2025',
    category: 'Personal Tool' },
  {
    id: 'precinct', title: 'Precinctly', desc: 'Reads the political lean and demographics of the precinct you\'re standing in', tech: ['SwiftUI', 'MapKit', 'SQLite', 'HTML', 'CSS', 'JavaScript'], link: 'https://precinct.gaoethan.com/', appStoreUrl: 'https://apps.apple.com/us/app/precinctly/id6792189622', repo: 'https://github.com/gaoe03/precinctly', live: true, type: 'Jun 2026',
    category: 'iOS App' },
  {
    id: 'erewhon', title: 'Erewhon Smoothie Archive', desc: 'An illustrated archive of Erewhon smoothies from 2021 onward', tech: ['JavaScript', 'Algolia', 'GitHub Actions'], link: 'https://erewhon.vercel.app/', repo: 'https://github.com/gaoe03/erewhon', live: true, type: 'Jul 2026',
    category: 'Web App' },
  {
    id: 'tweetfetch', title: 'TweetFetch', desc: 'Discord bot for browsing and searching archived Twitter likes', tech: ['Python', 'Discord.py', 'AsyncIO'], link: 'https://github.com/gaoe03/TweetFetch', type: 'Mar 2025',
    category: 'Discord Bot' },
  {
    id: 'synth', title: 'Synth', desc: 'Discord bot for experimenting with text generation models', tech: ['Python', 'Discord.py', 'TextSynth API'], link: 'https://github.com/gaoe03/Synth', type: 'Dec 2022',
    category: 'Discord Bot' },
  {
    id: 'stockx-guess', title: 'StockX Guess', desc: 'Browser game where you guess sneaker market prices', tech: ['JavaScript', 'HTML', 'CSS'], link: 'https://github.com/pyangmain/Sneaker-Price-Guessing-Game', type: 'Aug 2022',
    category: 'Web Game' },
  {
    id: 'cybercredit', title: 'CyberCredit', desc: 'On-chain credit scoring for DeFi lending protocols', tech: ['JavaScript', 'TypeScript', 'CyberConnect API'], link: 'https://github.com/gaoe03/cybercredit', type: 'Apr 2022',
    category: 'Hackathon' }
];

// Coordinates placed visually on SVG landmasses
const travelLocations = [
  // Coordinates calculated from SVG path analysis
  { id: 'tohoku', title: 'Tohoku', gradient: 'linear-gradient(135deg, #3d5a4a 0%, #5a7c6a 100%)', mapX: 725, mapY: 405, country: 'Japan', videos: [
    { id: 'gao-life-1', num: '1', url: 'https://www.youtube.com/watch?v=cUowHezVU8c', thumbnail: '/thumbnails/gaolife-1.jpg' },
    { id: 'gao-life-10', num: '10', url: 'https://www.youtube.com/watch?v=ukYOT5AMOp4', thumbnail: '/thumbnails/gaolife-10.jpg' },
    { id: 'gao-life-11', num: '11', url: 'https://www.youtube.com/watch?v=Fu0z2q9QfTk', thumbnail: '/thumbnails/gaolife-11.jpg' },
  ] },
  { id: 'hokkaido', title: 'Hokkaido', gradient: 'linear-gradient(135deg, #2d4a5a 0%, #4a6a7c 100%)', mapX: 725, mapY: 388, country: 'Japan', videos: [
    { id: 'gao-life-2', num: '2', url: 'https://www.youtube.com/watch?v=xY8n0mokf9w', thumbnail: '/thumbnails/gaolife-1pt2.jpg' },
    { id: 'gao-life-9', num: '9', url: 'https://www.youtube.com/watch?v=UpKTOCX7Q18', thumbnail: '/thumbnails/gaolife-9.jpg' },
  ] },
  { id: 'hong-kong', title: 'Hong Kong', gradient: 'linear-gradient(135deg, #4a3d5a 0%, #6a5a7c 100%)', mapX: 682, mapY: 462, country: 'China', videos: [
    { id: 'gao-life-3', num: '3', url: 'https://www.youtube.com/watch?v=DhuqgmEaplg', thumbnail: '/thumbnails/gaolife-2.jpg' },
    { id: 'gao-life-8', num: '8', url: 'https://www.youtube.com/watch?v=GbgN3Ej5cWI', thumbnail: '/thumbnails/gaolife-8.jpg' },
  ] },
  { id: 'guangdong', title: 'Guangdong', gradient: 'linear-gradient(135deg, #5a4a2d 0%, #7c6a4a 100%)', mapX: 677, mapY: 456, country: 'China', videos: [
    { id: 'gao-life-4', num: '4', url: 'https://www.youtube.com/watch?v=oHXrmyAfnkc', thumbnail: '/thumbnails/gaolife-3.jpg' },
  ] },
  { id: 'sichuan', title: 'Sichuan', gradient: 'linear-gradient(135deg, #2d5a4a 0%, #4a7c59 100%)', mapX: 638, mapY: 428, country: 'China', videos: [
    { id: 'gao-life-5', num: '5', url: 'https://www.youtube.com/watch?v=bOl0s6UcLQI', thumbnail: '/thumbnails/gaolife-4.jpg' },
  ] },
  { id: 'yunnan', title: 'Yunnan', gradient: 'linear-gradient(135deg, #5a3d2d 0%, #7c5a4a 100%)', mapX: 640, mapY: 447, country: 'China', videos: [
    { id: 'gao-life-6', num: '6', url: 'https://www.youtube.com/watch?v=3eXUCCUpVOU', thumbnail: '/thumbnails/gaolife-5.jpg' },
  ] },
  { id: 'oregon', title: 'Oregon', gradient: 'linear-gradient(135deg, #2d4a3d 0%, #4a7c5a 100%)', mapX: 138, mapY: 410, country: 'USA', videos: [
    { id: 'gao-life-7', num: '7', url: 'https://www.youtube.com/watch?v=XIAJCIYQvZM', thumbnail: '/thumbnails/gaolife-6.jpg' },
  ] },
];

const MAP_PIN_HIT_RADIUS = 11;

const selectNearestMapLocation = (event, locations, onSelectLocation) => {
  const transform = event.currentTarget.getScreenCTM();
  if (!transform) return;

  const pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
  const nearest = locations.reduce((closest, location) => {
    const distance = Math.hypot(pointer.x - location.mapX, pointer.y - location.mapY);
    return distance < closest.distance ? { location, distance } : closest;
  }, { location: null, distance: Infinity });

  if (nearest.location && nearest.distance <= MAP_PIN_HIT_RADIUS) {
    onSelectLocation(nearest.location.id);
  }
};

// Interactive map component for gao life videos
const TravelMap = ({ locations, onSelectLocation, selectedLocationId }) => {
  // East Asia map using accurate geographic SVG paths from simple-world-map
  // ViewBox cropped to show East Asia region
  const reducedMotion = useReducedMotion();

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '800px', margin: '0 auto', background: '#fff', borderRadius: '14px', padding: '8px' }}>
      <WobblyFrameBorder radius={12} />
      <svg viewBox="568 365 180 115" style={{ width: '100%', height: 'auto', background: '#e8f4f8', borderRadius: '10px', display: 'block' }} onClick={(event) => selectNearestMapLocation(event, locations, onSelectLocation)}>

        <g filter="url(#wobble-calm)">
        {/* China - accurate geographic outline */}
        <path
          d="M594.498,386.128l-2.99,7.521l-4.124-0.217l-4.349,9.518l3.691,4.701l-7.606,10.504l-3.907-0.658l-2.611,3.285l0.648,1.971l3.043,0.217l1.521,3.5l3.044,0.658l9.344,12.04v6.129l4.563,2.844l4.996-0.873l6.303,3.719l7.605,2.187l3.691-0.439l4.132-0.441l8.687-5.688l2.828,0.44l1.08,2.567l2.396,0.718l3.26,4.813l-2.17,4.814l1.306,3.285l3.69,1.312l0.647,3.942l4.35,0.439l0.647-1.971l6.302-3.285l3.907,0.217l4.563,5.03l3.043-1.312l1.954,0.216l0.873,2.412l1.521,0.216l2.169-3.06l8.688-3.285l7.823-9.413l2.61-8.974l-0.217-5.912l-3.259-0.656l1.953-2.188l-0.434-3.501l-8.255-8.314v-4.157l2.386-3.062l2.388-1.098l0.216-2.412h-6.085l-1.089,3.285l-2.828-0.656l-3.475-3.718l2.17-5.688l3.043-3.285l2.827,0.217l-0.434,5.031l1.521,1.313l3.691-3.717l1.306-0.216l-0.433-2.844l3.476-4.158l2.61,0.216l1.521-4.813l1.781-0.942l0.182-3l-1.729-1.815l-0.147-4.736l3.329-0.217l-0.216-12.214l-2.334,1.4L694.267,377l-3.897-0.009l-11.298-6.354l-8.16-9.837l-8.281-0.086l-2.107,1.833l2.68,6.137l-0.935,5.758l-3.335,1.383l-1.876-0.147l-0.139,5.696l1.954,0.441l3.476-1.53l4.563,2.187v2.188l-3.26,0.216l-2.611,5.688l-2.386,0.215l-8.472,11.16l-8.902,3.941l-6.086,0.441l-4.124-2.844l-5.869,3.068l-6.302-1.971l-1.521-4.158l-10.642-0.657l-5.646-9.188h-2.386l-1.92-4.262L594.498,386.128z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.5"
        />

        {/* Taiwan - accurate geographic outline */}
        <path
          d="M695.686,453.76l-3.06,2.334l-0.163,4.494l2.646,3.078l0.656-0.58L695.686,453.76z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />

        {/* North Korea - accurate geographic outline */}
        <path
          d="M687.751,407.047l1.59,0.666l0.484,5.566l3.155,0.183l2.974-3.483l-1.029-0.916l0.121-3.734l2.731-3.303l-1.392-2.506l0.908-1.039l0.501-2.592l-1.582-0.719l-1.35,0.684l-1.668,5.064l-2.697-0.232l-3.12,3.682L687.751,407.047z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />

        {/* South Korea - accurate geographic outline */}
        <path
          d="M696.446,410.443l5.342,4.356l0.909,4.22l-0.183,2.264l-2.61,2.939l-2.248,0.12l-2.551-5.506l-0.968-2.629l1.028-0.795l-0.242-1.099l-1.271-0.569L696.446,410.443z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />

        {/* Japan - all islands with accurate geographic outlines */}
        {/* Kyushu */}
        <path
          d="M709.317,426.193l-1.41,1.418l0.579,1.996l1.236,0.086l0.83,4.332l0.993,1.08l1.738-1.582l0.151-4.773l-2-2.125L709.317,426.193z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />
        {/* Shikoku */}
        <path
          d="M716.688,422.188l-2.659,2.156l-0.591,2.719l1.812,1.25l2.625-2.75l0.37-3.062L716.688,422.188z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />
        {/* Honshu (main island) */}
        <path
          d="M713.613,418.033l-4.219,4.832v2.322l2.604-0.312l4.085-3.592l2.731-0.502l0.663,0.779l0.015,2.377l0.688,1.25h1.255l1.763-2.158l0.743-2.836l3.552-0.086l3.476-4.166l-1.814-6.916l-0.83-3.664l1.815-1.496l-4.133-6.241l-0.944-0.744l-1.875,0.744l-0.481,2.584v2.083l0.994,1.167l0.328,5.498l-2.56,3.164l-1.485-0.917l-1.159,2.584l-0.251,2.412l0.909,1.418l-0.579,1.08l-1.902-1.582h-1.322l-1.157,0.666L713.613,418.033z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />
        {/* Hokkaido */}
        <path
          d="M720.729,380.396l-1.321,1.168l0.665,2.498l1.158,1.166l-0.086,3.83l-1.487,0.578l-1.158,2.584l3.388,4.659l2.23-0.752l0.415-1.167l-2.396-2.161l1.487-1.919l1.572,0.25l3.43,2.305l0.37-2.584l1.63-2.979l2.281-2.312l-2.469-1.125l-0.944-1.801l-1.236,0.83l-1.071,1.331l-2.316-0.501l-2.396-1.582L720.729,380.396z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />
        {/* Small northern islands */}
        <path
          d="M733.201,377.812l-2.317,3.25l0.164,1.582l1.158-0.502l2.723-3.414L733.201,377.812z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />
        <path
          d="M736.261,373.066l-0.829,2.248l0.086,1.496l1.409-0.918l1.322-2.662v-0.994L736.261,373.066z"
          fill="#e8e4df"
          stroke="#c5c0b8"
          strokeWidth="0.4"
        />
        </g>

        {/* Location markers */}
        {locations.map((location) => (
          <g key={location.id} className="map-pin" tabIndex={0} role="button" aria-label={`${location.title}, ${location.videos.length} ${location.videos.length === 1 ? 'video' : 'videos'}`} aria-pressed={selectedLocationId === location.id} style={{ cursor: 'pointer' }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectLocation(location.id); } }}>
            {/* Transparent oversized hit area so the marker is tappable on mobile */}
            <circle cx={location.mapX} cy={location.mapY} r="11" fill="transparent" />
            {/* Pulse animation ring - shows on selected, subtle on others */}
            <circle
              cx={location.mapX}
              cy={location.mapY}
              r={selectedLocationId === location.id ? 4 : 3}
              fill="none"
              stroke={selectedLocationId === location.id ? 'var(--portfolio-accent, #4A7C59)' : '#999'}
              strokeWidth="0.8"
              opacity={0.3}
            >
              {!reducedMotion && <animate attributeName="r" from="3" to="6" dur={selectedLocationId === location.id ? '1.5s' : '2.5s'} repeatCount="indefinite" />}
              {!reducedMotion && <animate attributeName="opacity" from="0.4" to="0" dur={selectedLocationId === location.id ? '1.5s' : '2.5s'} repeatCount="indefinite" />}
            </circle>
            {/* Main marker */}
            <circle
              cx={location.mapX}
              cy={location.mapY}
              r={selectedLocationId === location.id ? 3 : 2}
              fill={selectedLocationId === location.id ? 'var(--portfolio-accent, #4A7C59)' : '#999'}
              stroke="#fff"
              strokeWidth="1"
              className="map-marker"
              style={{ transition: 'all 0.3s ease' }}
            />
            {/* Label - positioned contextually to avoid overlaps */}
            {selectedLocationId === location.id && (
              <text
                x={location.country === 'Japan' ? location.mapX - 8 : location.title === 'Hong Kong' ? location.mapX + 8 : location.mapX}
                y={location.country === 'Japan' ? location.mapY + 1 : location.title === 'Hong Kong' ? location.mapY + 1 : location.mapY - 5}
                textAnchor={location.country === 'Japan' ? 'end' : location.title === 'Hong Kong' ? 'start' : 'middle'}
                fill="var(--portfolio-accent, #4A7C59)"
                fontSize="4"
                fontWeight="600"
                fontFamily="system-ui, sans-serif"
              >
                {location.title}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

// America map component for gao life videos
const AmericaMap = ({ locations, onSelectLocation, selectedLocationId }) => {
  const reducedMotion = useReducedMotion();

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '800px', margin: '0 auto', background: '#fff', borderRadius: '14px', padding: '8px' }}>
      <WobblyFrameBorder radius={12} />
      <svg viewBox="120 370 150 100" style={{ width: '100%', height: 'auto', background: '#e8f4f8', borderRadius: '10px', display: 'block' }} onClick={(event) => selectNearestMapLocation(event, locations, onSelectLocation)}>
        {/* Continental US - from simple-world-map, rotated to correct orientation */}
        <g transform="rotate(-12, 195, 420)" filter="url(#wobble-calm)">
          <path
            d="M143.589,375.989l-0.865,3.475l-3.017-1.954h-1.504l-0.865,3.691l-10.554,23.65l2.801,20.606l3.449,1.737l0.648,5.645h7.105l6.889,5.204l13.562,1.305l1.504,6.941l2.152,1.521l3.017-3.033l2.369,1.08l2.152,9.976l3.656,2.386l3.017-5.645l9.258-6.726l6.025,2.817l5.169,0.433l0.216-3.25l10.762,0.217l2.152,2.386l0.432,5.42l-1.288,3.034l1.504,5.203h3.233l3.232-4.987l-1.288-2.386l-1.288-5.204l1.936-5.86l8.826-7.59l6.673-1.953l-0.864-6.293l9.258-9.983l9.258-1.521l-1.504-5.193l9.042-5.205v-6.94l-0.865-0.433l-3.233,1.082l-0.432,4.252l-10.745,0.129l-8.419,5.594l-13.217,4.322l-2.109-2.586l5.999-9.076l-2.965-2.826l-2.014-3.838l-4.175-3.354l-4.538-0.38l-8.575-5.852L143.589,375.989L143.589,375.989z"
            fill="#e8e4df"
            stroke="#c5c0b8"
            strokeWidth="0.5"
          />
        </g>

        {/* Location markers */}
        {locations.map((location) => (
          <g key={location.id} className="map-pin" tabIndex={0} role="button" aria-label={`${location.title}, ${location.videos.length} ${location.videos.length === 1 ? 'video' : 'videos'}`} aria-pressed={selectedLocationId === location.id} style={{ cursor: 'pointer' }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectLocation(location.id); } }}>
            <circle cx={location.mapX} cy={location.mapY} r="11" fill="transparent" />
            <circle
              cx={location.mapX}
              cy={location.mapY}
              r={selectedLocationId === location.id ? 4 : 3}
              fill="none"
              stroke={selectedLocationId === location.id ? 'var(--portfolio-accent, #4A7C59)' : '#999'}
              strokeWidth="0.8"
              opacity={0.3}
            >
              {!reducedMotion && <animate attributeName="r" from="3" to="6" dur={selectedLocationId === location.id ? '1.5s' : '2.5s'} repeatCount="indefinite" />}
              {!reducedMotion && <animate attributeName="opacity" from="0.4" to="0" dur={selectedLocationId === location.id ? '1.5s' : '2.5s'} repeatCount="indefinite" />}
            </circle>
            <circle
              cx={location.mapX}
              cy={location.mapY}
              r={selectedLocationId === location.id ? 3 : 2}
              fill={selectedLocationId === location.id ? 'var(--portfolio-accent, #4A7C59)' : '#999'}
              stroke="#fff"
              strokeWidth="1"
              style={{ transition: 'all 0.3s ease' }}
            />
            {selectedLocationId === location.id && (
              <text
                x={location.mapX}
                y={location.mapY - 5}
                textAnchor="middle"
                fill="var(--portfolio-accent, #4A7C59)"
                fontSize="4"
                fontWeight="600"
                fontFamily="system-ui, sans-serif"
              >
                {location.title}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

const skills = {
  languages: { title: 'Languages', items: ['Python', 'JavaScript', 'TypeScript', 'SQL', 'HTML/CSS', 'LaTeX'] },
  frameworks: { title: 'Frameworks & Libraries', items: ['React', 'SwiftUI', 'Discord.py', 'Pandas', 'NumPy', 'PyTorch'] },
  tools: { title: 'Tools', items: ['Claude Code', 'OpenAI Codex', 'Gemini & OpenAI APIs', 'Git/GitHub', 'Notion', 'Jira', 'CapCut'] },
  certs: { title: 'Certifications', items: ['Claude Certified Architect - Foundations (CCA-F)', 'Salesforce Platform Administrator'] }
};

const CYBER_WALLETS = [
  {
    address: '0x7a2...f4e9',
    score: 70,
    activity: [40, 60, 45, 80, 55],
    signals: [
      { label: 'Transactions', value: '42/50', width: 84 },
      { label: 'ETH held', value: '18/40', width: 45 },
      { label: 'Followers', value: '10/10', width: 100 },
    ],
  },
  {
    address: '0x91c...a802',
    score: 32,
    activity: [18, 29, 12, 34, 21],
    signals: [
      { label: 'Transactions', value: '20/50', width: 40 },
      { label: 'ETH held', value: '12/40', width: 30 },
      { label: 'Followers', value: '0/10', width: 0 },
    ],
  },
  {
    address: '0x4bd...19c6',
    score: 85,
    activity: [52, 84, 70, 92, 73],
    signals: [
      { label: 'Transactions', value: '48/50', width: 96 },
      { label: 'ETH held', value: '27/40', width: 68 },
      { label: 'Followers', value: '10/10', width: 100 },
    ],
  },
];

// Interactive mockup for CyberCredit - animated dashboard
const CyberCreditMockup = () => {
  const [walletIndex, setWalletIndex] = useState(0);
  const [score, setScore] = useState(CYBER_WALLETS[0].score);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [barHeights, setBarHeights] = useState(CYBER_WALLETS[0].activity);
  const scoreAnimationRef = useRef(null);
  const analysisDelayRef = useRef(null);
  const wallet = CYBER_WALLETS[walletIndex];

  const analyzeWallet = () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    const nextWalletIndex = (walletIndex + 1) % CYBER_WALLETS.length;
    const nextWallet = CYBER_WALLETS[nextWalletIndex];
    const startingScore = score;
    analysisDelayRef.current = window.setTimeout(() => {
      setWalletIndex(nextWalletIndex);
      setBarHeights(nextWallet.activity);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setScore(nextWallet.score);
        setIsAnalyzing(false);
        return;
      }

      const startTime = window.performance.now();
      const animateScore = (time) => {
        const progress = Math.min((time - startTime) / 1350, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        setScore(Math.round(startingScore + (nextWallet.score - startingScore) * easedProgress));

        if (progress < 1) {
          scoreAnimationRef.current = window.requestAnimationFrame(animateScore);
        } else {
          setIsAnalyzing(false);
        }
      };

      scoreAnimationRef.current = window.requestAnimationFrame(animateScore);
    }, 320);
  };

  useEffect(() => () => {
    window.clearTimeout(analysisDelayRef.current);
    window.cancelAnimationFrame(scoreAnimationRef.current);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexShrink: 0 }}>
        <div style={{ flex: 1, background: 'var(--project-demo-surface, #f1f3f1)', borderRadius: '8px', padding: '10px' }}>
          <div style={{ fontSize: '8px', color: '#666d69', marginBottom: '4px' }}>Credit Score</div>
          <div aria-live="polite" aria-atomic="true" style={{
            fontSize: '22px',
            fontWeight: '600',
            color: 'var(--project-demo-accent, #4A7C59)',
          }}>
            {score}
          </div>
        </div>
        <div style={{ flex: 1, background: 'var(--project-demo-surface, #f1f3f1)', borderRadius: '8px', padding: '10px' }}>
          <div style={{ fontSize: '8px', color: '#666d69', marginBottom: '4px' }}>Activity</div>
          <div style={{ display: 'flex', gap: '2px', alignItems: 'flex-end', height: '28px' }}>
            {barHeights.map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  background: 'var(--project-demo-accent, #4A7C59)',
                  borderRadius: '2px 2px 0 0',
                  opacity: 0.4 + i * 0.12,
                  transition: `height 1.05s cubic-bezier(0.22, 1, 0.36, 1) ${80 + i * 45}ms`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true" style={{ background: 'var(--project-demo-surface, #f1f3f1)', borderRadius: '6px', padding: '8px 10px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <DitherAvatar name={wallet.address} hue={210} size={18} />
        <span style={{ fontSize: '9px', color: '#666d69', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>{wallet.address}</span>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '9px', padding: '4px 4px 12px' }}>
        {wallet.signals.map((signal, index) => (
          <div key={signal.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '3px', fontSize: '8px', color: '#666d69' }}>
              <span>{signal.label}</span>
              <strong style={{ color: '#444946', fontWeight: '600' }}>{signal.value}</strong>
            </div>
            <div style={{ height: '4px', background: 'var(--project-demo-accent-soft, #dce7df)', overflow: 'hidden' }}>
              <span style={{ display: 'block', width: `${signal.width}%`, height: '100%', background: 'var(--project-demo-accent, #4A7C59)', opacity: 0.5 + index * 0.14, transition: `width 1.05s cubic-bezier(0.22, 1, 0.36, 1) ${160 + index * 60}ms` }} />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={analyzeWallet}
        disabled={isAnalyzing}
        style={{
          width: '100%',
          background: isAnalyzing ? '#ccc' : 'var(--project-demo-control, #3479b7)',
          border: 'none',
          borderRadius: '10px',
          padding: '14px 10px',
          color: isAnalyzing ? '#555' : 'var(--project-demo-control-text, #f7fbff)',
          fontSize: '12px',
          fontWeight: '600',
          cursor: isAnalyzing ? 'default' : 'pointer',
          marginTop: 'auto',
          minHeight: '44px',
          flexShrink: 0,
        }}
      >
        {isAnalyzing ? 'Analyzing...' : 'Analyze New Wallet'}
      </button>
    </div>
  );
};

// Stylized mockup illustrations for each project
// Erewhon: pick an ingredient to see how many smoothies use it.
const EwFruit = ({ svg, size }) => (
  <svg viewBox="0 0 64 64" style={{ width: size, height: size, display: 'block', filter: 'url(#wobble-erewhon)', overflow: 'visible' }} dangerouslySetInnerHTML={{ __html: svg }} aria-hidden="true" />
);
const ErewhonMockup = () => {
  const [sel, setSel] = useState(0);
  const ingredient = erewhonIngredients[sel];

  return (
    <div className="ew-ingredient-demo">
      <div className="ew-ingredient-stage" aria-live="polite">
        <div className="ew-ingredient-stage-art" style={{ background: `color-mix(in srgb, ${ingredient.color} 10%, white)` }}>
          <EwFruit svg={ingredient.svg} size={82} />
        </div>
        <div className="ew-ingredient-stage-copy">
          <strong style={{ color: ingredient.color }}>{ingredient.name}</strong>
          <span>in {ingredient.count} smoothies</span>
        </div>
      </div>
      <div className="ew-ingredient-picks" aria-label="Choose an ingredient">
        {erewhonIngredients.map((item, index) => (
          <button
            type="button"
            key={item.name}
            className={index === sel ? 'is-active' : ''}
            onClick={() => setSel(index)}
            aria-label={`Show ${item.name}, used in ${item.count} smoothies`}
            aria-pressed={index === sel}
            style={{ '--ingredient-color': item.color }}
          >
            <EwFruit svg={item.svg} size={34} />
          </button>
        ))}
      </div>
    </div>
  );
};

// Precinct: the project idea reduced to a map and tappable precinct shapes.
const precinctColor = (dem) => {
  const share = Math.max(0, Math.min(1, dem / 100));
  const red = [217, 41, 41];
  const purple = [140, 64, 179];
  const blue = [33, 102, 230];
  const [from, to, amount] = share >= 0.5
    ? [purple, blue, (share - 0.5) * 2]
    : [red, purple, share * 2];
  const channel = (index) => Math.round(from[index] + (to[index] - from[index]) * amount);
  return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
};
// Mirrors Brand.leanColor in the app: Democratic blue through purple to Republican red.
const appLeanColor = (share) => {
  const t = Math.max(0, Math.min(1, share));
  const dem = [0.16, 0.36, 0.67];
  const even = [0.47, 0.27, 0.58];
  const rep = [0.78, 0.06, 0.18];
  const [from, to, amount] = t >= 0.5 ? [even, dem, (t - 0.5) * 2] : [rep, even, t * 2];
  const channel = (index) => Math.round((from[index] + (to[index] - from[index]) * amount) * 255);
  return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
};
const APP_DEM = appLeanColor(0.9);
const APP_REP = appLeanColor(0.1);
const appLeanLabel = (share) => {
  if (share >= 0.65) return 'Solid Dem';
  if (share >= 0.55) return 'Lean Dem';
  if (share >= 0.45) return 'Even';
  if (share >= 0.35) return 'Lean Rep';
  return 'Solid Rep';
};
const LAB_PRECINCTS = labPrecinctShapes.map((precinct) => ({
  ...precinct,
  name: `Precinct ${precinct.id}`,
  loc: 'San Francisco, CA',
  lean: precinct.id === '7516' ? 'D+87' : `D+${Math.round((precinct.dem - 50) * 2)}`,
}));
const PrecinctMockup = () => {
  const [sel, setSel] = useState(0);
  const p = LAB_PRECINCTS[sel];

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, borderRadius: 14, overflow: 'hidden', background: '#edf0ea' }}>
      <div className="precinct-lab-map">
        <img src="/projects/precinctly/map.webp" loading="lazy" alt="Street map of Hayes Valley and the San Francisco Civic Center" />
        <svg className="precinct-lab-boundaries" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-label="San Francisco precinct boundaries">
          {LAB_PRECINCTS.map((precinct, index) => {
            const active = index === sel;
            return (
              <g
                key={precinct.id}
                className={active ? 'is-active' : ''}
                style={{ '--precinct-color': precinctColor(precinct.dem) }}
                role="button"
                tabIndex={0}
                aria-label={`Open San Francisco precinct ${precinct.id}, ${precinct.lean}`}
                aria-pressed={active}
                onClick={() => setSel(index)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSel(index);
                  }
                }}
              >
                {precinct.shapes.map((shape, shapeIndex) => (
                  <polygon key={`${precinct.id}-${shapeIndex}`} points={shape.map((point) => point.join(',')).join(' ')} />
                ))}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="precinct-lab-card">
        <div className="precinct-lab-card-handle" />
        <div className="precinct-lab-card-place">{p.loc} ({p.id})</div>
        <div className="precinct-lab-card-lean" style={{ color: appLeanColor(p.dem / 100) }}>{p.lean}</div>
        <div className="precinct-lab-card-label" style={{ color: appLeanColor(p.dem / 100) }}>{appLeanLabel(p.dem / 100)} in 2024</div>
        <div className="precinct-lab-card-bar">
          <div style={{ width: `${p.dem}%`, background: APP_DEM }} />
          <div style={{ flex: 1, background: APP_REP }} />
        </div>
        <div className="precinct-lab-card-shares">
          <span style={{ color: APP_DEM }}>{Math.round(p.dem)}% Dem</span>
          <span style={{ color: APP_REP }}>{Math.round(100 - p.dem)}% Rep</span>
        </div>
      </div>
    </div>
  );
};

const MOCKUPS = {
  precinct: PrecinctMockup,
  erewhon: ErewhonMockup,
  cybercredit: CyberCreditMockup,
};

const ProjectMockup = ({ projectId }) => {
  const Demo = projectDemos[projectId];
  if (Demo) return <Demo />;
  const Mockup = MOCKUPS[projectId];
  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '4/3', overflow: 'hidden' }}>
      <div style={{ position: 'relative', zIndex: 1, padding: projectId === 'precinct' ? 0 : 'clamp(12px, 3%, 18px)', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Mockup />
      </div>
    </div>
  );
};

const HikingTrail = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [resumeView, setResumeView] = useState('trail');

  const stops = [
    {
      id: 'wellesley', year: 'Childhood', title: 'Wellesley, MA', modalContent: { title: 'Wellesley, MA', bullets: ['My hometown.'] }, milestones: [
        { label: "Truly's", desc: '2018 - 2021', icon: IconIceCream, modalContent: { title: "Truly's Ice Cream", role: 'Team Member', date: '2018 - 2021', location: 'Wellesley, MA', bullets: [] } },
        { label: 'Code Ninjas', desc: '2020 - 2021', icon: IconCodeBrackets, modalContent: { title: 'Code Ninjas', role: 'Instructor', date: 'August 2020 - June 2021', location: 'Wellesley, MA', bullets: ['Taught coding in Scratch and JavaScript to groups of up to 10 students per session', 'Created and taught custom curricula for weekly summer coding camps', 'Facilitated mock hackathons for students, guiding them through the creation of their own games'] } },
      ]
    },
    {
      id: 'uci', year: '2021 - 2025', title: 'UC Irvine', desc: 'B.A. Business Admin & B.S. Computer Science', modalContent: { title: 'University of California, Irvine', subtitle: 'B.A. in Business Administration and B.S. in Computer Science', date: 'September 2021 - March 2025', location: 'Irvine, CA', bullets: ['Concentration in Finance for Business Administration', 'Concentration in Systems & Software for Computer Science'] }, milestones: [
        { label: 'Blockchain @ UCI', desc: 'President', icon: IconCyberCredit, modalContent: { title: 'Blockchain @ UCI Club', role: 'President', date: 'December 2021 - March 2025', location: 'Irvine, CA', bullets: ['Managed club event logistics, including booking rooms and flights, ordering supplies, and leading discussions', 'Integrated automated emailing software to distribute announcements and track metrics', 'Led communications for multiple partnerships, securing over $40,000 in club funding'] } },
        { label: 'Deloitte Consulting Intern', desc: 'Summer 2024', icon: IconBriefcase, modalContent: { title: 'Deloitte Consulting', role: 'Summer Scholar', date: 'June 2024 - August 2024', location: 'Costa Mesa, CA', bullets: [] } },
      ]
    },
    { id: 'alpher', year: '2023 - 2024', title: 'Alpher LLC', desc: 'Founder', modalContent: { title: 'Alpher LLC', subtitle: 'Founder', date: 'February 2023 - 2024', location: 'Remote', bullets: ['Founded a ticket brokering venture delivering high-demand event tickets to 400+ international customers', 'Generated 7 figures in revenue during year one', 'Recruited and mentored a team of 7', 'Used sales data to improve pricing and event selection'] }, milestones: [] },
    { id: 'deloitte', year: 'Since 2025', title: 'Deloitte Consulting', desc: 'Analyst', modalContent: { title: 'Deloitte Consulting', subtitle: 'Analyst', date: 'October 2025 - Present', location: 'Costa Mesa, CA', bullets: [] }, milestones: [] },
  ];

  const trees = [
    { x: 320, y: 45, s: 0.95 }, { x: 400, y: 25, s: 1.0 }, { x: 480, y: 40, s: 1.15 },
    { x: 280, y: 75, s: 1.0 }, { x: 360, y: 60, s: 0.85 }, { x: 440, y: 80, s: 1.1 }, { x: 520, y: 65, s: 1.0 },
    { x: 260, y: 120, s: 0.9 }, { x: 330, y: 110, s: 1.15 }, { x: 410, y: 125, s: 0.95 }, { x: 490, y: 115, s: 1.0 }, { x: 560, y: 130, s: 1.1 },
    { x: 290, y: 165, s: 1.05 }, { x: 370, y: 155, s: 0.9 }, { x: 445, y: 170, s: 1.0 }, { x: 520, y: 160, s: 0.85 },
    { x: 275, y: 210, s: 0.95 }, { x: 350, y: 200, s: 1.1 }, { x: 430, y: 220, s: 0.9 }, { x: 505, y: 205, s: 1.05 }, { x: 570, y: 215, s: 0.95 },
    { x: 310, y: 255, s: 1.0 }, { x: 390, y: 245, s: 0.85 }, { x: 465, y: 260, s: 1.1 }, { x: 540, y: 250, s: 0.9 },
    { x: 340, y: 295, s: 0.95 }, { x: 420, y: 305, s: 1.0 }, { x: 495, y: 295, s: 1.15 },
  ];

  const WobbleFilter = ({ id, seedOffset = 0, speed = 'alive' }) => (
    <filter id={id} x="-45%" y="-45%" width="190%" height="190%">
      <feTurbulence
        data-wobble={speed}
        data-seeds={`${13 + seedOffset},${113 + seedOffset},${213 + seedOffset}`}
        type="turbulence"
        baseFrequency="0.012 0.009"
        numOctaves="2"
        seed={13 + seedOffset}
        result="warp"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="warp"
        scale="6.5"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  );

  const ResumeModal = ({ item, onClose, returnFocus }) => {
    return (
      <OverlayDialog
        id="resume-dialog"
        className="resume-dialog"
        labelledBy="resume-modal-title"
        closeLabel="Close resume details"
        onClose={onClose}
        returnFocus={returnFocus}
      >
        <header className="resume-dialog-header">
          {(item.role || item.subtitle) && (
            <p className="resume-dialog-kicker">{item.role || item.subtitle}</p>
          )}
          <h3 id="resume-modal-title">{item.title}</h3>
          {(item.date || item.location) && (
            <div className="resume-dialog-meta">
              {item.date && <span>{item.date}</span>}
              {item.location && <span>{item.location}</span>}
            </div>
          )}
        </header>
        {item.bullets?.length > 0 && (
          <div className="resume-dialog-body">
            <ul>
              {item.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        )}
      </OverlayDialog>
    );
  };

  const renderResumeStopButton = ({ stop, className = '' }) => (
    <button
      type="button"
      className={`resume-stop-card ${className}`}
      aria-haspopup="dialog"
      aria-controls="resume-dialog"
      onClick={(event) => {
        event.currentTarget.focus();
        setSelectedItem({ content: stop.modalContent, returnFocus: event.currentTarget });
      }}
    >
      <span className="resume-stop-year">{stop.year}</span>
      <strong>{stop.title}</strong>
      {stop.desc && <span className="resume-stop-description">{stop.desc}</span>}
      <span className="resume-stop-action">View details <ChevronRight size={13} /></span>
    </button>
  );

  const renderResumeMilestoneButton = ({ milestone, className = '', reactKey }) => {
    const MilestoneIcon = milestone.icon;

    return (
      <button
        key={reactKey}
        type="button"
        className={`resume-milestone-card ${className}`}
        aria-haspopup="dialog"
        aria-controls="resume-dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          setSelectedItem({
            content: { ...milestone.modalContent, icon: milestone.icon },
            returnFocus: event.currentTarget,
          });
        }}
      >
        <span className="resume-milestone-icon"><MilestoneIcon size={17} /></span>
        <span>
          <strong>{milestone.label}</strong>
          <small>{milestone.desc}</small>
        </span>
      </button>
    );
  };

  const renderStopCard = ({ stop, side }) => (
    <div className={`resume-stop-group is-${side}`}>
      {renderResumeStopButton({ stop, className: 'is-trail' })}
      {stop.milestones.length > 0 && (
        <div className="resume-milestone-list is-trail">
          {stop.milestones.map((milestone) => renderResumeMilestoneButton({
            milestone,
            className: 'is-trail',
            reactKey: milestone.label,
          }))}
        </div>
      )}
    </div>
  );

  const renderCompactTimeline = ({ className = '' }) => (
    <div className={`resume-compact-layout ${className}`}>
      <div className="flex">
        <div className="flex flex-col items-center mr-4">
          <div className="resume-timeline-rail" aria-hidden="true">
            <div className="resume-timeline-rail-line" />
          </div>
        </div>
        <div className="flex flex-col gap-5 flex-1 pb-4">
          {stops.map((stop) => (
            <div key={stop.id} className="relative">
              <div className="absolute top-5 w-4 h-4 rounded-full" style={{ left: '-31px', backgroundColor: '#fff', border: '2px solid var(--portfolio-accent, #4A7C59)', boxShadow: '0 0 0 3px color-mix(in srgb, var(--portfolio-accent, #4A7C59) 15%, transparent)' }} />
              {renderResumeStopButton({ stop, className: 'is-compact' })}
              {stop.milestones.length > 0 && (
                <div className="resume-milestone-list is-compact">
                  {stop.milestones.map((milestone) => renderResumeMilestoneButton({
                    milestone,
                    className: 'is-compact',
                    reactKey: milestone.label,
                  }))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="resume-visual relative overflow-hidden">
      {/* MOBILE LAYOUT */}
      {renderCompactTimeline({ className: 'md:hidden px-4' })}

      {/* DESKTOP LAYOUT */}
      <div className="resume-desktop-layout hidden md:block">
        <div className="resume-view-switch" role="group" aria-label="Resume view">
          {['simple', 'trail'].map((view) => (
            <button
              key={view}
              type="button"
              className={resumeView === view ? 'is-active' : ''}
              aria-pressed={resumeView === view}
              onClick={() => setResumeView(view)}
            >
              {view === 'simple' ? 'Simple' : 'Trail'}
            </button>
          ))}
        </div>

        {resumeView === 'simple' ? (
          renderCompactTimeline({ className: 'resume-simple-view px-4' })
        ) : (
          <div className="resume-trail-layout">
        <div className="relative" style={{ minHeight: '920px' }}>
            <svg className="absolute top-0 right-0" width="620" height="350" viewBox="0 0 620 350" fill="none" style={{ pointerEvents: 'none' }}>
              <defs>
                <WobbleFilter id="resume-tree-wobble" />
              </defs>
              {trees.map((t, i) => (<g key={i} filter="url(#resume-tree-wobble)"><polygon points={`${t.x},${t.y - 20 * t.s} ${t.x - 12 * t.s},${t.y + 10 * t.s} ${t.x + 12 * t.s},${t.y + 10 * t.s}`} fill="#4A7C59" opacity={0.1 + (i % 5) * 0.03} /><polygon points={`${t.x},${t.y - 10 * t.s} ${t.x - 8 * t.s},${t.y + 6 * t.s} ${t.x + 8 * t.s},${t.y + 6 * t.s}`} fill="#3d6b4a" opacity={0.15 + (i % 4) * 0.04} /><rect x={t.x - 2} y={t.y + 8 * t.s} width="4" height={6 * t.s} fill="#8b7355" opacity="0.2" /></g>))}
            </svg>
            <svg className="absolute" style={{ top: '540px', right: 0, width: 'min(38vw, 420px)', height: 'auto', pointerEvents: 'none' }} viewBox="0 0 420 240" fill="none">
              <defs>
                <WobbleFilter id="resume-lake-wobble" seedOffset={31} speed="calm" />
              </defs>
              <g filter="url(#resume-lake-wobble)">
                <path d="M45 90 Q90 37 195 52 Q315 67 367 120 Q397 172 300 202 Q180 232 75 187 Q22 157 45 90" fill="#a8d4e6" opacity="0.4" />
                <path d="M75 97 Q120 60 202 72 Q292 87 330 132 Q352 172 270 195 Q165 217 90 172 Q52 147 75 97" fill="#c5e4f0" opacity="0.3" />
              </g>
            </svg>
            <svg className="absolute left-0 bottom-0" width="200" height="200" viewBox="0 0 200 200" fill="none" style={{ pointerEvents: 'none' }}>
              <defs>
                <WobbleFilter id="resume-foreground-tree-wobble" seedOffset={59} />
              </defs>
              <g filter="url(#resume-foreground-tree-wobble)"><polygon points="40,60 28,90 52,90" fill="#4A7C59" opacity="0.12" /><polygon points="40,72 32,88 48,88" fill="#3d6b4a" opacity="0.16" /><rect x="38" y="88" width="4" height="8" fill="#8b7355" opacity="0.2" /></g>
              <g filter="url(#resume-foreground-tree-wobble)"><polygon points="80,45 68,75 92,75" fill="#4A7C59" opacity="0.14" /><polygon points="80,57 72,73 88,73" fill="#3d6b4a" opacity="0.18" /><rect x="78" y="73" width="4" height="8" fill="#8b7355" opacity="0.2" /></g>
              <g filter="url(#resume-foreground-tree-wobble)"><polygon points="55,95 43,125 67,125" fill="#4A7C59" opacity="0.13" /><polygon points="55,107 47,123 63,123" fill="#3d6b4a" opacity="0.17" /><rect x="53" y="123" width="4" height="8" fill="#8b7355" opacity="0.2" /></g>
              <g filter="url(#resume-foreground-tree-wobble)"><polygon points="25,130 13,160 37,160" fill="#4A7C59" opacity="0.12" /><polygon points="25,142 17,158 33,158" fill="#3d6b4a" opacity="0.16" /><rect x="23" y="158" width="4" height="8" fill="#8b7355" opacity="0.2" /></g>
            </svg>
            <div className="absolute left-1/2 transform -translate-x-1/2" style={{ width: '200px' }}>
              <svg width="200" height="920" viewBox="0 0 200 920" fill="none">
                <defs>
                  <WobbleFilter id="resume-path-wobble" seedOffset={83} speed="slow" />
                </defs>
                <g filter="url(#resume-path-wobble)">
                  <path d="M100 60 C100 100 130 130 130 180 C130 250 155 290 125 360 C85 450 55 480 55 540 C55 600 50 650 80 720 C110 790 105 830 100 870" stroke="#c9b896" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.5" />
                  <path d="M100 60 C100 100 130 130 130 180 C130 250 155 290 125 360 C85 450 55 480 55 540 C55 600 50 650 80 720 C110 790 105 830 100 870" stroke="#ddd0b8" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.35" />
                </g>
                <line x1="129" y1="160" x2="0" y2="160" stroke="rgba(255,255,255,0.9)" strokeWidth="4" strokeLinecap="round" />
                <line x1="137" y1="320" x2="200" y2="320" stroke="rgba(255,255,255,0.9)" strokeWidth="4" strokeLinecap="round" />
                <line x1="55" y1="560" x2="0" y2="560" stroke="rgba(255,255,255,0.9)" strokeWidth="4" strokeLinecap="round" />
                <line x1="104" y1="820" x2="200" y2="820" stroke="rgba(255,255,255,0.9)" strokeWidth="4" strokeLinecap="round" />
                <circle cx="129" cy="160" r="14" fill="#fff" stroke="var(--portfolio-accent, #4A7C59)" strokeWidth="4" />
                <circle cx="137" cy="320" r="14" fill="#fff" stroke="var(--portfolio-accent, #4A7C59)" strokeWidth="4" />
                <circle cx="55" cy="560" r="14" fill="#fff" stroke="var(--portfolio-accent, #4A7C59)" strokeWidth="4" />
                <circle cx="104" cy="820" r="14" fill="#fff" stroke="var(--portfolio-accent, #4A7C59)" strokeWidth="4" />
              </svg>
            </div>
            <div className="absolute right-1/2 pr-20 lg:pr-28" style={{ top: '100px' }}>{renderStopCard({ stop: stops[0], side: 'left' })}</div>
            <div className="absolute right-1/2 pr-20 lg:pr-28" style={{ top: '500px' }}>{renderStopCard({ stop: stops[2], side: 'left' })}</div>
            <div className="absolute left-1/2 pl-20 lg:pl-28" style={{ top: '260px' }}>{renderStopCard({ stop: stops[1], side: 'right' })}</div>
            <div className="absolute left-1/2 pl-20 lg:pl-28" style={{ top: '760px' }}>{renderStopCard({ stop: stops[3], side: 'right' })}</div>
        </div>
          </div>
        )}
      </div>


      {selectedItem && (
        <ResumeModal
          item={selectedItem.content}
          returnFocus={selectedItem.returnFocus}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
};

export { WobbleDefs, ProjectMockup, HikingTrail, TravelMap, AmericaMap, projects, skills, travelLocations };
