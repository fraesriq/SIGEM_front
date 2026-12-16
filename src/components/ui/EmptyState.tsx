interface Props { title: string; description?: string; icon?: string }

export default function EmptyState({ title, description, icon = 'bi-inbox' }: Props) {
  return <div className="empty-state">
    <span className="empty-icon" aria-hidden="true"><i className={`bi ${icon}`} /></span>
    <strong>{title}</strong>{description && <small>{description}</small>}
  </div>;
}
