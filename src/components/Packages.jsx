import { useState } from 'react';
import { PricingBundle, PricingStage } from './PricingStage.jsx';
import { GROUPS } from '../pricing.js';

// Home page pricing: the same stage as /pricing, which adds the common questions.
const entrance = { whileInView: 'show', viewport: { once: true, amount: 0.15 } };

export default function Packages() {
  const [active, setActive] = useState(GROUPS[0].id);

  return (
    <section className="pk pr" id="pricing" aria-label="Packages and pricing">
      <PricingStage active={active} onPick={setActive} motionProps={entrance} note={<a href="/pricing">Questions about pricing</a>} />
      <PricingBundle />
    </section>
  );
}
