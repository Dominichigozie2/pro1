import { ExplodedView } from "./ExplodedView";
import { CustomRequestForm } from "./CustomRequestForm";

export function CustomDevSection() {
  return (
    <section id="custom-development" className="section sand-canvas">
      <div className="container">
        <div className="sand-split">
          <div className="sand-left" data-reveal="">
            <span className="label sand-eyebrow">Custom Website Development</span>
            <h2 className="display-l sand-heading">
              Can&apos;t Find What You&apos;re Looking For?
            </h2>
            <p className="lede sand-lede">
              Your idea shouldn&apos;t be limited by a template. Tell us what you envision, and let&apos;s build a
              website designed specifically for your business.
            </p>

            <ExplodedView />
          </div>

          <div className="sand-right" data-reveal="" data-delay="0.08">
            <CustomRequestForm idPrefix="home-custom" tone="sand" />
          </div>
        </div>
      </div>
    </section>
  );
}
