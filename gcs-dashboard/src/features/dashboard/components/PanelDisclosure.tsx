interface PanelDisclosureProps {
  expanded: boolean;
  controls: string;
  label: string;
  onToggle: () => void;
}

export function PanelDisclosure({ expanded, controls, label, onToggle }: PanelDisclosureProps) {
  const action = `${label} ${expanded ? "접기" : "펼치기"}`;
  return <button type="button" className="panel-disclosure" aria-controls={controls}
    aria-expanded={expanded} aria-label={action} title={action} onClick={onToggle}>
    <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>
  </button>;
}
