import { TEAM } from '../data/content';
import './Katanites.css';

/** Scene 09: the people. Hover or focus locks the tracker on a name. */
export default function Katanites() {
  return (
    <section id="katanites" className="scene team" aria-labelledby="team-title">
      <div className="wrap">
        <div className="team-head">
          <h2 id="team-title" className="h2" data-desqueeze="112">
            The Katanites
          </h2>
          <p className="body">
            Illustrators, designers, filmmakers and engineers. We go by Katanites, and you can follow each of us on Instagram.
          </p>
        </div>
        <ul className="team-list">
          {TEAM.map((t) => (
            <li key={t.handle}>
              <a className="team-row" href={t.href} target="_blank" rel="noreferrer">
                <span className="team-handle">
                  <span className="team-lock" aria-hidden="true" />
                  {t.handle}
                </span>
                <span className="team-craft">{t.craft}</span>
                <span className="team-go">Instagram</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
