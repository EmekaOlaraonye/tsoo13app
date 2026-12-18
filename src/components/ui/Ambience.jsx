import { SpeakerOn, SpeakerOff } from './Icons';
import { useAmbience } from './ambienceContext';

/**
 * The corner pill. A view on AmbienceProvider's state, not an owner of it.
 *
 * Wide screens only. On a phone it was measured covering body text at
 * eight of the eleven scroll positions on the Team page — a fixed control
 * in the bottom-left corner is harmless beside a narrow column of text and
 * sits right on top of one that runs the full width of the screen.
 * Dismissing its label did not help: the 50px circle landed in the same
 * eight places and simply covered less of each. Below 920px the control
 * moves into the More sheet, where the theme control already lives, and
 * this renders nothing at all. See .amb in the stylesheet.
 *
 * It names itself once. The button carries a proper label for a screen
 * reader, but on screen it was a speaker glyph in a corner and nothing
 * else — so the one group it was failing was the people who could see it.
 * On a first visit the pill opens far enough to say what it is, and it
 * closes for good the moment that is either understood or acted on: the
 * dismiss, or pressing the control itself. Naming a thing is not the same
 * as pushing it, and this never starts the sound.
 */
const Ambience = () => {
  const amb = useAmbience();
  if (!amb?.available) return null;
  const { on, toggle, volume, setVolumePct, named, remember, label } = amb;

  return (
    <div className={`amb${on ? ' is-on' : ''}${named ? '' : ' is-named'}`}>
      <button
        type="button"
        className="amb__btn"
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? `Turn ${label.toLowerCase()} off` : `Turn ${label.toLowerCase()} on`}
      >
        {on ? <SpeakerOn size={16} /> : <SpeakerOff size={16} />}
      </button>

      {/* aria-hidden: the button's own label already says what this is and
          what pressing it will do, so a screen reader reading the pill
          would hear the same thing twice. This is for the eyes only. */}
      {!named && (
        <span className="amb__name" aria-hidden="true">
          {label}
          <button type="button" className="amb__x" onClick={remember} tabIndex={-1}>
            <svg width="10" height="10" viewBox="0 0 14 14" focusable="false">
              <path
                d="M1.5 1.5l11 11M12.5 1.5l-11 11"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </button>
        </span>
      )}

      {/* The slider only appears once something is playing. A volume control
          over silence is a control that does nothing. */}
      {on && (
        <label className="amb__vol">
          <span className="sr-only">{label} volume</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(volume * 100)}
            onChange={(e) => setVolumePct(Number(e.target.value))}
          />
        </label>
      )}
    </div>
  );
};

export default Ambience;
