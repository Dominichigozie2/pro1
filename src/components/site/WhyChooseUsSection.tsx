const PILLARS = [
  {
    num: "01",
    title: "Professionally designed websites",
    desc: "Every layout is art-directed from first principles — deliberate typographic rhythm, grid discipline and visual distinction with zero generic template fatigue.",
  },
  {
    num: "02",
    title: "Modern and responsive interfaces",
    desc: "Fluid across desktops, laptops, tablets and phones. Touch-optimized gestures, crisp performance budgets and reduced-motion accessibility built in.",
  },
  {
    num: "03",
    title: "Carefully structured user experiences",
    desc: "Conversion clarity without sacrificing creative craft. Every scroll beat, hierarchy level and call to action guides visitors naturally.",
  },
  {
    num: "04",
    title: "Flexible website packages",
    desc: "Buy just the source license if you have engineers, choose our Launch Package for full setup, or upgrade to Studio Package for tailored revisions.",
  },
  {
    num: "05",
    title: "Custom development solutions",
    desc: "Need bespoke WebGL, complex e-commerce logic, or a new product platform? Our designers and engineers take custom builds from concept to launch.",
  },
  {
    num: "06",
    title: "Dedicated support",
    desc: "Direct access to the people who designed and wrote the code — clean handoffs, clear onboarding and attentive care after launch.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="section manifesto-sec">
      <div className="container manifesto-grid">
        <div className="manifesto-sticky" data-reveal="">
          <h2 className="display-l">
            More Than
            <br />
            Just a Website<span className="blue">.</span>
          </h2>
          <p className="lede" style={{ marginTop: 28 }}>
            The craft of an independent digital studio paired with the immediacy of a curated marketplace.
          </p>
        </div>

        <ol className="manifesto-list">
          {PILLARS.map((item, idx) => (
            <li key={item.num} className="manifesto-row" data-reveal="" data-delay={idx * 0.04}>
              <span className="manifesto-num">{item.num}</span>
              <div className="manifesto-body">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
              <span className="manifesto-dot" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
