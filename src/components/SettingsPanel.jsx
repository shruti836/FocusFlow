import { BEAT_MODES } from "../utils/sound";

export default function SettingsPanel({
  focusMinutes,
  breakMinutes,
  soundEnabled,
  beatMode,
  beatVolume,
  onChangeFocus,
  onChangeBreak,
  onToggleSound,
  onApplyPreset,
  onChangeBeatMode,
  onChangeBeatVolume,
}) {
  const clampNumber = (val, min, max) => Math.max(min, Math.min(max, Number(val) || min));

  return (
    <section className="panel-card">
      <div className="panel-header">
        <h2>Session Lengths</h2>
        <button
          type="button"
          className={`sound-toggle ${soundEnabled ? "on" : ""}`}
          onClick={onToggleSound}
        >
          {soundEnabled ? "🔔 Chime On" : "🔕 Muted"}
        </button>
      </div>

      <div className="preset-row">
        <button type="button" className="preset-chip" onClick={() => onApplyPreset(25, 5)}>
          Classic 25 / 5
        </button>
        <button type="button" className="preset-chip" onClick={() => onApplyPreset(50, 10)}>
          Deep 50 / 10
        </button>
        <button type="button" className="preset-chip" onClick={() => onApplyPreset(15, 3)}>
          Sprint 15 / 3
        </button>
      </div>

      <div className="inputs-grid">
        <label className="field-box">
          <span>Focus (mins)</span>
          <input
            type="number"
            min="1"
            max="120"
            value={focusMinutes}
            onChange={(e) => onChangeFocus(clampNumber(e.target.value, 1, 120))}
          />
        </label>

        <label className="field-box">
          <span>Break (mins)</span>
          <input
            type="number"
            min="1"
            max="60"
            value={breakMinutes}
            onChange={(e) => onChangeBreak(clampNumber(e.target.value, 1, 60))}
          />
        </label>
      </div>

      <div className="binaural-section">
        <div className="binaural-header">
          <h3>🎧 Binaural Beats</h3>
          <span className="binaural-hint">{BEAT_MODES[beatMode]?.note}</span>
        </div>

        <div className="preset-row">
          {Object.entries(BEAT_MODES).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={`preset-chip ${beatMode === key ? "active-beat" : ""}`}
              onClick={() => onChangeBeatMode(key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {beatMode !== "off" && (
          <label className="volume-row">
            <span>Volume</span>
            <input
              type="range"
              min="0.01"
              max="0.2"
              step="0.01"
              value={beatVolume}
              onChange={(e) => onChangeBeatVolume(Number(e.target.value))}
            />
          </label>
        )}
      </div>
    </section>
  );
}