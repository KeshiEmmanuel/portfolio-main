import { useRef } from "react";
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
    <div className="automate-freight-page__stage">
      <div className="automate-freight-page__column">
        <header className="automate-freight-page__hero">
          <h1>Erase the manual work in your freight team using me</h1>
          <p className="automate-freight-page__lede">
            I’m a fractional AI engineer for freight forwarders and customs
            brokers. I come into your company, find the jobs your team still
            does by hand, and automate them with AI, checked by your people.
          </p>
          <a
            className="automate-freight-page__cta"
            href="mailto:keshichukwuebuka@gmail.com?subject=Lets%20work%20together"
          >
            <span className="automate-freight-page__cta-label">Lets talk</span>
          </a>
        </header>

        <section
          className="automate-freight-page__process"
          aria-labelledby="automate-freight-process-title"
        >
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
        </section>
      </div>
    </div>
    </main>
  );
};

export default AutomateFreightTeamPage;
