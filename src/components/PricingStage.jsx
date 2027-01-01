import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE, titleReveal } from '../lib.js';
import AntiMetalButton from './ui/AntiMetalButton.jsx';
import { BUNDLE, COPY, GROUPS, bundleParts, money, planHref } from '../pricing.js';
import { paintGlass, wordGradient } from './glass-lens.js';

// The packages, as the home page and /pricing both show them: three glass cards standing in
// front of one giant word, with a switch between the two services, and the website and SEO
// together below. The glass is painted by glass-lens.js; styles live in src/pages/pricing.css,
// copy and prices in src/pricing.js.

const reveal = {
  hidden: { opacity: 0, transform: 'translateY(20px)' },
  show: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.9, ease: EASE } },
};
// The cards slide up in front of the word, one after another.
const rise = {
  hidden: { opacity: 0, transform: 'translateY(90px)' },
  show: (i = 0) => ({ opacity: 1, transform: 'translateY(0px)', transition: { duration: 1.1, delay: 0.2 + i * 0.1, ease: EASE } }),
};
const fadeIn = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.8, ease: EASE },
};

// Light follows the pointer along a card's edge, as on the home page cards.
function track(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

// Paints the glass once the stage is a screen away or nearer, and again whenever the layout
// under it changes: a resize, or switching to a service whose cards are a different height.
// Runs before the browser paints, so a switch never shows a frame of the wrong picture.
const useBeforePaint = import.meta.env.SSR ? useEffect : useLayoutEffect;
function useGlass(active) {
  const stage = useRef(null);
  const word = useRef(null);
  const streaks = useRef(null);
  const paint = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let last = '';
    let live = true;
    paint.current = () => {
      const cards = [...stage.current.querySelectorAll('.pr-card')].filter((c) => c.offsetWidth);
      const key = [stage.current.offsetWidth, word.current.offsetWidth, ...cards.flatMap((c) => [c.id, c.offsetTop, c.offsetHeight])].join();
      if (key === last) return;
      last = key;
      paintGlass({ stage: stage.current, word: word.current, streaks: streaks.current, cards });
    };
    const resized = new ResizeObserver(() => paint.current());
    const start = () => {
      if (!live) return;
      resized.observe(stage.current);
      setReady(true);
    };
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      // The glass copies the word's letters, so it waits for the site's typeface
      document.fonts.load('700 100px Archivo').then(start, start);
    }, { rootMargin: '100% 0px' });
    near.observe(stage.current);
    return () => {
      live = false;
      paint.current = null;
      near.disconnect();
      resized.disconnect();
    };
  }, []);

  useBeforePaint(() => {
    if (ready) paint.current?.();
  }, [active, ready]);

  return { stage, word, streaks, ready };
}

function Check() {
  return <svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13.5" /><path d="m9.5 14.4 3 3 6-6.4" /></svg>;
}

function Info() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.25" /><path d="M8 7.4v3.7M8 4.9v.1" /></svg>;
}

// What it is and how it is billed on one line, then the price with its currency at full size.
function PriceHead({ name, aside, amount, from, children }) {
  return (
    <div className="pr-head">
      <div className="pr-title">{name}<span>{aside}</span></div>
      <p className="pr-price">{from && <small>from </small>}{money(amount)}</p>
      {children}
    </div>
  );
}

function Plan({ group, plan, i, Name }) {
  const key = plan.recommended ? { className: 'pr-key' } : { className: 'pr-key pr-key-dark', accentFrom: '#ffffff', accentTo: '#ededed', dotColor: '#0a0a0a' };
  return (
    <motion.li id={plan.id} className="pr-card" variants={rise} custom={i} onMouseMove={track}>
      <canvas className="pr-lens" aria-hidden="true" />
      <div className="pr-plan">
        <PriceHead name={<Name>{plan.name}</Name>} aside={group.unit} amount={plan.price} from={plan.from}>
          <p className="pr-for">{plan.for}</p>
        </PriceHead>
        <ul>
          {plan.features.map((f) => <li key={f}><Check />{f}</li>)}
        </ul>
      </div>
      <AntiMetalButton as="a" href={planHref(plan)} {...key}>Choose {plan.name}</AntiMetalButton>
    </motion.li>
  );
}

// `level` is the heading level of the giant word: 1 on its own page, 2 as a home page section.
// `back` is an optional control beside the switch, `note` what follows each service's intro, and
// `motionProps` say when the entrance plays.
export function PricingStage({ id, active, onPick, level = 2, back, note, motionProps }) {
  const { stage, word, streaks, ready } = useGlass(active);
  const Word = level === 1 ? motion.h1 : motion.h2;
  const Group = `h${level + 1}`;

  return (
    <motion.div id={id} className={`pr-stage ${ready ? 'is-ready' : ''}`} ref={stage} initial="hidden" {...motionProps}>
      <canvas className="pr-streaks" ref={streaks} aria-hidden="true" />

      <motion.div className="pr-bar" variants={reveal}>
        {back}
        <div className="pr-switch" role="group" aria-label="Choose a service" data-on={GROUPS.findIndex((g) => g.id === active)}>
          {GROUPS.map((g) => (
            <button key={g.id} type="button" aria-pressed={g.id === active} onClick={() => onPick(g.id)}>{g.short}</button>
          ))}
        </div>
      </motion.div>

      <Word className="pr-word" ref={word} style={{ backgroundImage: wordGradient }} variants={titleReveal}>{COPY.title}</Word>

      <div className="pr-sets">
        {GROUPS.map((g) => (
          <section key={g.id} className={`pr-set ${g.id === active ? 'is-on' : ''}`} aria-labelledby={`pr-${g.id}`}>
            <Group id={`pr-${g.id}`} className="sr-only">{g.heading}</Group>
            <ul className="pr-cards">
              {g.plans.map((p, i) => <Plan key={p.id} group={g} plan={p} i={i} Name={`h${level + 2}`} />)}
            </ul>
            <div className="pr-note">
              {g.vary && <p className="pr-vary"><Info />{g.vary}</p>}
              <p>{g.intro} {note}</p>
            </div>
          </section>
        ))}
      </div>
    </motion.div>
  );
}

// Website and SEO bought together.
export function PricingBundle({ level = 3 }) {
  const { parts, separate, saving } = bundleParts();
  const Title = `h${level}`;
  return (
    <motion.section id="both" className="pr-both" aria-labelledby="pr-both" {...fadeIn} onMouseMove={track}>
      <div className="pr-both-copy">
        <Title id="pr-both">{BUNDLE.heading}</Title>
        <p>{BUNDLE.copy}</p>
      </div>
      <div className="pr-both-sum">
        <PriceHead name={<p>{BUNDLE.name}</p>} aside={`save ${money(saving)}`} amount={BUNDLE.price} />
        <dl>
          {parts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <div><dt>Bought separately</dt><dd><s>{money(separate)}</s></dd></div>
        </dl>
        <AntiMetalButton as="a" className="pr-key" href={planHref(BUNDLE)}>Choose {BUNDLE.name}</AntiMetalButton>
      </div>
    </motion.section>
  );
}
