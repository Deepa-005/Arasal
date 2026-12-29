export const TYPE_LABEL = {
  waste_overflow: 'Waste overflow',
  bin_not_maintained: 'Bin not maintained',
  drain_blocked: 'Drain / canal blocked',
};

export const LEVEL_COLOR = {
  critical: '#b91c1c',
  high: '#ea580c',
  medium: '#ca8a04',
  low: '#16a34a',
};

export default function ComplaintCard({ c, children }) {
  return (
    <div className="card complaint">
      {c.photo && <img src={c.photo} alt="complaint" className="thumb" />}
      <div className="complaint-body">
        <div className="row">
          <strong>{TYPE_LABEL[c.type]}</strong>
          {c.level && (
            <span className="badge" style={{ background: LEVEL_COLOR[c.level] }}>
              {c.level.toUpperCase()} ({c.score})
            </span>
          )}
          <span className="status">{c.status.replace('_', ' ')}</span>
        </div>
        {c.zone?.name && <div className="muted">Zone: {c.zone.name} (flood risk {c.zone.floodRisk ?? '-'}/5)</div>}
        {c.address && <div>{c.address}</div>}
        {c.description && <div>{c.description}</div>}
        {c.factors && (
          <div className="muted">
            Nearby: {c.factors.schools} school(s), {c.factors.hospitals} hospital(s) · Population: {c.factors.population}
          </div>
        )}
        {c.assignedTo?.name && <div className="muted">Cleaner: {c.assignedTo.name}</div>}
        {c.afterPhoto && (
          <div>
            <div className="muted">Proof after cleaning:</div>
            <img src={c.afterPhoto} alt="after cleaning" className="thumb" />
          </div>
        )}
        {c.cleanerNote && <div className="muted">Cleaner note: {c.cleanerNote}</div>}
        {c.officerNote && <div className="error">Officer note: {c.officerNote}</div>}
        {children}
      </div>
    </div>
  );
}