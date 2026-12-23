// The project demos that fill the whole card. ProjectMockup in portfolioVisuals.jsx renders them, and Lab.jsx puts two of them in the project notes.
import { useEffect, useRef, useState } from 'react';
import './projectDemos.css';

// Pocket Room: one clip fills the card, as the camera recorded it on the left and graded on the right. Drag across to compare.
// Both halves are real frames: the camera's flat picture, and the same frame through the app's first look.
const CLIPS = [
  { id: 'canal', name: 'A canal between old houses' },
  { id: 'garden', name: 'Red maples by a garden gate' },
  { id: 'coast', name: 'A beach and a city past autumn trees' },
  { id: 'church', name: 'The aisle of a church' },
];
// The small copy fills the strip, and stands under a full picture while that one loads.
const frame = (clip, when) => `/projects/pocket-room/${clip.id}-${when}.jpg`;

const PocketRoomDemo = () => {
  const [clip, setClip] = useState(CLIPS[0]);
  const [split, setSplit] = useState(50);

  return (
    <div className="pk">
      <div key={clip.id} className="pk-view" style={{ '--split': `${split}%`, backgroundImage: `url(${frame(clip, 'small')})` }}>
        <img src={frame(clip, 'after')} alt={clip.name} loading="lazy" />
        <img className="pk-before" src={frame(clip, 'before')} alt="" loading="lazy" />
        <span className="pk-line" aria-hidden="true"><i /></span>
        <strong className={split < 24 ? 'is-out' : undefined}>Before</strong>
        <strong className={split > 78 ? 'is-out' : undefined}>After</strong>
        <input type="range" min="0" max="100" value={split} onChange={(event) => setSplit(Number(event.target.value))} aria-label="Compare before and after" />
      </div>
      <div className="pk-strip" role="group" aria-label="Clips">
        {CLIPS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item === clip}
            aria-label={item.name}
            onPointerEnter={() => ['after', 'before'].forEach((when) => { new Image().src = frame(item, when); })}
            onClick={() => { setClip(item); setSplit(50); }}
          >
            <img src={frame(item, 'small')} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
};

// Image Tagger: pick a tag and every picture that has it fills the card. Open a picture and the row marks all the tags it has.
// `at` is the part of the picture a narrow crop keeps.
const PICTURES = [
  { id: 'gold-roof', name: 'Gold and red roofs at night', tags: ['red', 'roofs', 'night'], at: '40% 50%' },
  { id: 'koi', name: 'Red koi from above', tags: ['red', 'water'], at: '72% 45%' },
  { id: 'ribbon-tree', name: 'Red ribbons on a tree in the snow', tags: ['red'], at: '55% 40%' },
  { id: 'red-roofs', name: 'Rows of houses with red roofs', tags: ['red', 'roofs'], at: '40% 50%' },
  { id: 'cakes', name: 'Small cakes in a glass case', tags: ['food'], at: '62% 80%' },
  { id: 'butter-toast', name: 'Golden toast with a square of butter', tags: ['food'], at: '50% 50%' },
  { id: 'dumplings', name: 'Shrimp dumplings in a steamer', tags: ['food'], at: '50% 55%' },
  { id: 'fruit-plate', name: 'Cut fruit on a black plate', tags: ['food'], at: '55% 70%' },
  { id: 'garden-pond', name: 'A pond in a garden', tags: ['water', 'roofs'], at: '70% 50%' },
  { id: 'skyline', name: 'Lit towers across the water', tags: ['water', 'night'], at: '40% 50%' },
  { id: 'green-tree', name: 'A bright green tree in a glasshouse', tags: ['green'], at: '58% 40%' },
  { id: 'tank-moss', name: 'A planted tank', tags: ['green', 'water'], at: '50% 50%' },
  { id: 'street-trees', name: 'A street under trees', tags: ['green'], at: '55% 30%' },
  { id: 'blue-roofs', name: 'Temple roofs above a valley', tags: ['roofs'], at: '45% 80%' },
];
// Each tag has the color of what it finds, and the picture that shows it best comes first.
const TAGS = {
  red: { color: '#c81e2b', lead: 'ribbon-tree' },
  food: { color: '#b56a0c', lead: 'cakes' },
  water: { color: '#2478ab', lead: 'koi' },
  green: { color: '#2c8038', lead: 'green-tree' },
  roofs: { color: '#56657c', lead: 'blue-roofs' },
  night: { color: '#4b3fa0', lead: 'skyline' },
};
const withTag = (tag) => PICTURES.filter((picture) => picture.tags.includes(tag)).sort((a, b) => (b.id === TAGS[tag].lead) - (a.id === TAGS[tag].lead));

const ImageTaggerDemo = () => {
  const [tag, setTag] = useState('red');
  const [open, setOpen] = useState(null);
  const shown = open ? [open] : withTag(tag);
  const marked = open ? open.tags : [tag];

  return (
    <div className="tg">
      <div key={open?.id || tag} className={`tg-pictures is-${shown.length}`}>
        {shown.map((picture) => (
          <button key={picture.id} type="button" onClick={() => setOpen(open ? null : picture)} aria-label={open ? `Back to ${tag}` : `Open ${picture.name}`}>
            <img src={`/projects/image-tagger/${picture.id}.jpg`} alt="" loading="lazy" style={{ objectPosition: picture.at }} />
          </button>
        ))}
      </div>
      <div className="tg-sheet">
        <strong aria-live="polite">{marked.map((item, i) => <span key={item} style={{ color: TAGS[item].color }}>{item}{i < marked.length - 1 && ', '}</span>)}</strong>
        <div role="group" aria-label={open ? `Tags on ${open.name}` : 'Tags'}>
          {Object.keys(TAGS).map((item) => (
            <button key={item} type="button" aria-pressed={marked.includes(item)} style={{ '--tag': TAGS[item].color }} onClick={() => { setTag(item); setOpen(null); }}>{item}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

// The clip search in the Image Tagger notes: four saved searches and the six travel clips each one found, in ranked order.
const SEARCHES = [
  {
    id: 'boat',
    words: 'a boat on the water',
    clips: [
      'The green nose of a paddle board on a lake below a forest',
      'A lake with a small paddler far out and clouds over the trees',
      'The nose of a paddle board pointing across a lake',
      'A man standing on a wooden boat, scooping leaves out of the water',
      'A small wooden boat tied up under a willow',
      'A yellow and red tour boat on a canal',
    ],
  },
  {
    id: 'cat',
    words: 'a cat in the grass',
    clips: [
      'An orange cat sitting in the grass between bushes',
      'The back of a spotted cat lying on dry grass',
      'A gray cat walking away over fallen leaves',
      'An orange cat stepping behind a rock',
      'A lawn with a tree and bamboo, no cat',
      'A fish tank with a clay pot, no cat',
    ],
  },
  {
    id: 'waterfall',
    words: 'a waterfall',
    clips: [
      'Water spraying down onto rocks, seen from above',
      'A thin waterfall inside a glass greenhouse',
      'Water running off a stacked stone fountain',
      'Mist over a pond with plants around it',
      'A dark pool between mossy rocks',
      'A tank with rocks and plants, half above the water',
    ],
  },
  {
    id: 'ginkgo',
    words: 'yellow ginkgo leaves',
    clips: [
      'Tall ginkgo trees turning yellow',
      'Yellow ginkgo leaves in front of a temple',
      'One yellow ginkgo among green trees',
      'Orange and green trees next to an apartment building',
      'Brown and green leaves seen from below',
      'Ginkgo trees along an old stone wall',
    ],
  },
];
const ClipSearchDemo = () => {
  const [search, setSearch] = useState(SEARCHES[3]);
  const [index, setIndex] = useState(0);
  // Lazy, because small screens hide this demo and should not download its pictures.
  const picture = (at) => <img src={`/projects/image-tagger/clips/${search.id}-${at + 1}.jpg`} alt="" loading="lazy" />;

  return (
    <div className="tg">
      <div className="tg-pictures is-6">
        <button type="button" onClick={() => setIndex(0)} aria-label={search.clips[index]}>{picture(index)}</button>
        {search.clips.map((name, at) => at !== index && (
          <button key={name} type="button" onClick={() => setIndex(at)} aria-label={`Show ${name}`}>{picture(at)}</button>
        ))}
      </div>
      <div className="tg-sheet">
        <strong className="is-long" aria-live="polite">{search.words}</strong>
        <div role="group" aria-label="Searches">
          {SEARCHES.map((item) => (
            <button key={item.id} type="button" aria-pressed={item === search} onClick={() => { setSearch(item); setIndex(0); }}>{item.words}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

// TweetFetch, March 2025. Discord after its 2025 redesign, and the bot's slideshow: an embed with the picture, the name in
// its footer, and the buttons from bot.py. The pictures are plain color blocks, because the real likes stay private.
const PIECES = [
  { text: 'finally finished this piece after 3 weeks', color: '#e8b4b8' },
  { text: 'day 247 of daily sketches', color: '#a8d8ea' },
  { text: 'commission for a friend', color: '#aa96da' },
];
const TweetFetchDemo = () => {
  const [page, setPage] = useState(0);
  const last = PIECES.length - 1;
  const piece = PIECES[page];
  return (
    <div className="tf25">
      <p className="tf25-asked"><img src="/favicon.png" alt="" /><b>Ethan</b> used <span>.compile favartist</span></p>
      <div className="tf25-message">
        <i aria-hidden="true">TF</i>
        <div>
          <p className="tf25-name">TweetFetch <small>APP</small></p>
          <div className="tf25-embed">
            <p aria-live="polite">{piece.text}</p>
            <div className="tf25-piece" style={{ background: piece.color }} aria-hidden="true" />
            <p className="tf25-foot">favartist ({page + 1}/{PIECES.length})</p>
          </div>
          <div className="tf25-buttons">
            <button type="button" aria-label="First" onClick={() => setPage(0)}>&lt;&lt;</button>
            <button type="button" className="is-blue" aria-label="Back" onClick={() => setPage(Math.max(0, page - 1))}>&lt;</button>
            <button type="button" className="is-blue" aria-label="Next" onClick={() => setPage(Math.min(last, page + 1))}>&gt;</button>
            <button type="button" aria-label="Last" onClick={() => setPage(last)}>&gt;&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Synth, December 2022. The older gray Discord, with the answer in a code block, the way synth.py sends it.
const COMPLETIONS = [
  'The best time to visit a ski resort is in the summer. A lot of high end resorts drop their rates drastically because the snow is gone. The mountains look completely different when they are green, and it is a lot quieter than the winter season. You get to relax in peace and soak in the mountains by yourself.',
  "The best cat of all time is Ace. Follow him on instagram at @gaoacey to see what he's up to.",
  'The best food combo I enjoy is chicken and rice. There are so many different combinations and it always hits. I think I could eat Hainan chicken with rice every day for the rest of my life.',
  'The best travel advice for exploring small cities is to grab the free tourist pamphlets at the train station or look at the bulletin boards inside local cafes. I used to ignore them but they really do have some good stuff on there.',
  'The best way to manage a stream of thoughts is to just record yourself rambling and dump the transcript into an AI to organize it later. Writing makes me hesitate and constantly reread what I type, while talking out loud keeps everything raw and unfiltered.',
  'The best burger always includes tomatoes to keep it juicy and tasting fresh. Heavy sauces can easily drown a burger, but tomatoes add the right amount of moisture naturally.',
  "The best time to go hiking is on an overcast day. The gray sky creates a nice contrast that makes the green grass and trees look much deeper and more lush than usual. Plus, you don't have to worry about sunscreen! It just might rain or get a bit chilly.",
];
const SynthDemo = () => {
  const [index, setIndex] = useState(0);
  const words = COMPLETIONS[index].slice('The best '.length).split(' ');
  const [count, setCount] = useState(words.length);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const send = (event) => {
    event.preventDefault();
    window.clearTimeout(timer.current);
    const next = (index + 1) % COMPLETIONS.length;
    const total = COMPLETIONS[next].split(' ').length - 2;
    setIndex(next);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCount(total); return; }
    const chunks = [3, 5, 4, 6, 3, 7];
    let shown = 0;
    let turn = 0;
    const step = () => {
      shown = Math.min(total, shown + chunks[turn % chunks.length]);
      turn += 1;
      setCount(shown);
      if (shown < total) timer.current = window.setTimeout(step, 120);
    };
    step();
  };
  return (
    <div className="sy22">
      <div className="sy22-message">
        <img src="/favicon.png" alt="" />
        <p><b>Ethan</b> <time>Today at 3:17 PM</time><br />gen The best</p>
      </div>
      <div className="sy22-message is-bot">
        <i aria-hidden="true">S</i>
        <div>
          <p><b>Synth</b> <small>BOT</small> <time>Today at 3:18 PM</time></p>
          <pre aria-live="polite">{words.slice(0, count).join(' ')}</pre>
        </div>
      </div>
      <form className="sy22-box" onSubmit={send}><span>gen The best</span><button type="submit">Regenerate</button></form>
    </div>
  );
};

// StockX Guess, 2022, in the game's own font (Quicksand) and green. Three rounds, and within $20 counts.
const SNEAKERS = [
  { name: 'Jordan 1 Retro', price: 180, tile: '#ffe5e5', shoe: '#e8b4b8' },
  { name: 'Yeezy 350 V2', price: 230, tile: '#e5f0ff', shoe: '#a8d8ea' },
  { name: 'Nike Dunk Low', price: 110, tile: '#f0e5ff', shoe: '#aa96da' },
];
const StockXGuessDemo = () => {
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState('');
  const [close, setClose] = useState(null);
  const [score, setScore] = useState(0);
  const over = round === SNEAKERS.length;
  const { name, price, tile, shoe } = SNEAKERS[Math.min(round, SNEAKERS.length - 1)];
  const press = (event) => {
    event.preventDefault();
    if (over) { setRound(0); setScore(0); return; }
    if (close !== null) { setRound(round + 1); setGuess(''); setClose(null); return; }
    const value = Number.parseInt(guess, 10);
    if (Number.isNaN(value)) return;
    const hit = Math.abs(price - value) <= 20;
    setClose(hit);
    if (hit) setScore(score + 1);
  };
  let label = 'Guess';
  if (close !== null) label = 'Next';
  if (over) label = 'Play Again';
  return (
    <form className="sx22" onSubmit={press}>
      <p className="sx22-ask">{over ? 'Your final score' : 'Guess the market price! (\u00b1$20)'}</p>
      <div className="sx22-mid">
        {over && <p className="sx22-end">{score}/{SNEAKERS.length}</p>}
        {!over && <div className="sx22-tile" style={{ background: tile }}><i style={{ background: shoe }} /><p>{name}</p></div>}
      </div>
      <div className={over ? 'sx22-row is-over' : 'sx22-row'}>
        {!over && close === null && (
          <label><b>$</b><input type="number" min="0" max="10000" inputMode="numeric" placeholder="???" value={guess} onChange={(event) => setGuess(event.target.value)} aria-label={`Your price for the ${name}`} /></label>
        )}
        {!over && close !== null && <span role="status">{close ? 'Nice!' : 'Not quite!'} Actual: ${price}</span>}
        <button type="submit" disabled={!over && close === null && !guess}>{label}</button>
      </div>
      <p className="sx22-score" aria-live="polite">{over ? '\u00a0' : `Score: ${score}/${SNEAKERS.length}`}</p>
    </form>
  );
};

export const projectDemos = {
  'pocket-room': PocketRoomDemo,
  'image-tagger': ImageTaggerDemo,
  tweetfetch: TweetFetchDemo,
  synth: SynthDemo,
  'stockx-guess': StockXGuessDemo,
};

// The demo at the top of a project's notes.
export const noteDemos = {
  'pocket-room': PocketRoomDemo,
  'image-tagger': ClipSearchDemo,
};
