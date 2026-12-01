export default function AddedBy({ creator }) {
  const name = creator?.fullName
    || [creator?.firstName, creator?.lastName].filter(Boolean).join(' ')
    || 'Unknown';

  return (
    <p className="entity-attribution">
      <strong>Added by:</strong> {name}
    </p>
  );
}
