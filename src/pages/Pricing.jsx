import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../lib.js';
import Closing from '../components/Closing.jsx';
import { PricingBundle, PricingStage } from '../components/PricingStage.jsx';
import { useIntroDone } from '../intro.js';
import { whatsappHref } from '../site.jsx';
import { goBack } from '../router.jsx';
import { COPY, FAQ, GROUPS, groupById } from '../pricing.js';

// Website and SEO packages: the stage of glass cards shared with the home page, both services
// together, then common questions in the service pages' style (services.css). Copy and prices
// live in src/pricing.js.

const fadeIn = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.8, ease: EASE },
};

const WHATSAPP = 'Hi ACME TECH, I have a question about your packages.';

// /pricing#seo opens on the SEO packages.
const fromHash = () => (import.meta.env.SSR ? null : groupById(window.location.hash.slice(1))?.id);

export default function Pricing() {
  const go = useIntroDone();
  const [active, setActive] = useState(() => fromHash() || GROUPS[0].id);

  // The address keeps the choice, so a shared link or coming back from the form lands on it.
  useEffect(() => {
    const sync = () => setActive((now) => fromHash() || now);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const pick = (id) => {
    setActive(id);
    window.history.replaceState(window.history.state, '', `#${id}`);
  };

  return (
    <>
      <section className="sv pr">
        <PricingStage
          id={active}
          active={active}
          onPick={pick}
          level={1}
          note={COPY.promise}
          motionProps={{ animate: go ? 'show' : undefined }}
          back={(
            <a href="/" className="sv-back" onClick={goBack} aria-label="Back">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" /></svg>
            </a>
          )}
        />
        <PricingBundle level={2} />

        <motion.section className="sv-section sv-faq" aria-labelledby="pr-faq" {...fadeIn}>
          <div className="sv-faq-side">
            <h2 id="pr-faq">Before you choose.</h2>
            <p>Not sure which one fits? <a href={whatsappHref(WHATSAPP)} target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a> and a real person replies the same working day.</p>
          </div>
          <div className="sv-faq-list">
            {FAQ.map(([q, a]) => (
              <article key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </article>
            ))}
          </div>
        </motion.section>
      </section>
      <Closing />
    </>
  );
}
