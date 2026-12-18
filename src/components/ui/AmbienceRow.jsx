import { SpeakerOn, SpeakerOff } from './Icons';
import { useAmbience } from './ambienceContext';

/**
 * The sound control as it appears on a phone: a row in the More sheet,
 * the same height and rhythm as the destinations above it, reading like
 * a setting in a settings list — because that is what it is.
 *
 * It says "On" or "Off" in words rather than relying on the speaker glyph
 * and a lit background. The corner pill could get away with that because
 * pressing it produced sound immediately; here the sheet may be covering
 * the thing you are listening to, so the state has to be legible on its
 * own. aria-pressed carries the same fact to a screen reader, and the
 * visible word is inside the button, so the accessible name and the
 * visible label agree (2.5.3).
 */
const AmbienceRow = () => {
  const amb = useAmbience();
  if (!amb?.available) return null;
  const { on, toggle, volume, setVolumePct, label } = amb;

  return (
    <div className="ambrow">
      <button type="button" className="ambrow__btn" onClick={toggle} aria-pressed={on}>
        <span className="ambrow__ico">{on ? <SpeakerOn size={17} /> : <SpeakerOff size={17} />}</span>
        <span className="ambrow__name">{label}</span>
        <span className={`ambrow__state${on ? ' is-on' : ''}`}>{on ? 'On' : 'Off'}</span>
      </button>

      {/* Only once something is playing. A volume control over silence is a
          control that does nothing. */}
      {on && (
        <label className="ambrow__vol">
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

export default AmbienceRow;
