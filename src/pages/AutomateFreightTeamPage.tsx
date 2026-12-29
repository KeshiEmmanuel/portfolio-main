import { useRef } from "react";
import { HeroAnimation } from "./hero/HeroAnimation";
import { WatchingStep } from "./stick-man/WatchingStep";
import { RankingStep } from "./stick-man/RankingStep";
import { BuildingStep } from "./stick-man/BuildingStep";
import { ResultsStep } from "./stick-man/ResultsStep";
import { StickManPlaybackProvider } from "./stick-man/StickManPlaybackProvider";
import "./automate-freight-team-page.css";

const AutomateFreightTeamPage = () => {
  const processLabelRef = useRef<HTMLParagraphElement>(null);

  return (
    <main className="automate-freight-page">
      <section className="automate-freight-page__hero-layout">
        <div className="automate-freight-page__hero-wrapper">
          <header className="automate-freight-page__hero">
            <h1>Erase the manual work in your marketing team</h1>
            <p className="automate-freight-page__lede">
              I’m a fractional AI engineer for law marketing firms. I come into
              your firm, find the jobs your team still does by hand, and
              automate them with AI, checked by your people.
            </p>
            <a
              className="automate-freight-page__cta"
              href="mailto:keshichukwuebuka@gmail.com?subject=Lets%20work%20together"
            >
              <span
                className="automate-freight-page__cta-sheen"
                aria-hidden="true"
              />
              <span
                className="automate-freight-page__cta-depth"
                aria-hidden="true"
              />
              <span className="automate-freight-page__cta-label">
                Lets talk
              </span>
            </a>
          </header>

          <div className="automate-freight-page__hero-animation">
            <HeroAnimation />
          </div>
        </div>
      </section>

      <section
        className="automate-freight-page__process-layout"
        aria-labelledby="automate-freight-process-title"
      >
        <div className="automate-freight-page__process">
          <div className="automate-freight-page__process-head">
            <p ref={processLabelRef} className="automate-freight-page__eyebrow">
              How I work
            </p>
            <h2 id="automate-freight-process-title">
              I start by watching the work
            </h2>
          </div>
          <div className="automate-freight-page__steps">
            <StickManPlaybackProvider>
              <WatchingStep triggerRef={processLabelRef} />
              <RankingStep />
              <BuildingStep />
              <ResultsStep />
            </StickManPlaybackProvider>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AutomateFreightTeamPage;
