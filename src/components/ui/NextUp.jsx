import { Link } from 'react-router-dom';
import Reveal from './Reveal';
import { Arrow } from './Icons';

/**
 * One way on, at the foot of a page that otherwise stops.
 *
 * Team ended on a grid of photographs, News on the open-day pictures,
 * Follow on three hashtags. In each case the only thing left to do was
 * scroll into the footer or press Back, which is a page telling a reader
 * who has just finished it that it has nothing more for them.
 *
 * One door, not five. That is the rule the homepage already works to —
 * offering a fork at the bottom of a page where nearly everyone wants the
 * same thing slows them down rather than helping — and the chain these
 * three make is deliberate: the people lead to the story they built, the
 * news leads to where it carries on, and the feed leads to the person who
 * answers the phone.
 *
 * It is content, not a tip: no dismiss, nothing remembered. A reader who
 * comes back still wants to know where to go next.
 */
const NextUp = ({ to, label, line, accent = 'var(--c-green-lt)' }) => (
  <Reveal>
    <div className="nextup" style={{ '--nextup-accent': accent }}>
      <p className="nextup__eyebrow">
        <span className="nextup__dot" aria-hidden="true" />
        Next
      </p>
      <p className="nextup__line">{line}</p>
      <Link to={to} className="nextup__link">
        {label}
        <Arrow size={15} />
      </Link>
    </div>
  </Reveal>
);

export default NextUp;
