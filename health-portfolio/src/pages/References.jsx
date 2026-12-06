import AddedBy from '../components/AddedBy';
import usePublicCollection from '../hooks/usePublicCollection';

export default function References() {
  const { data: references, loading, error, retry } = usePublicCollection('references');

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <h1>References</h1>
          <p className="lead">Academic and professional endorsements available upon request.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading ? (
            <p className="public-list-status" role="status">Loading references...</p>
          ) : error ? (
            <div className="public-list-error" role="alert">
              <p>{error}</p>
              <button type="button" className="btn btn-outline" onClick={retry}>Try again</button>
            </div>
          ) : references.length === 0 ? (
            <p className="public-list-status">No references are available yet.</p>
          ) : (
            <div className="grid grid-2">
              {references.map((reference) => (
                <article className="card reference-card" key={reference.id || reference._id || reference.name}>
                  <h2>{reference.name || 'Reference'}</h2>
                  {(reference.position || reference.company) && (
                    <p className="reference-role">
                      {[reference.position, reference.company].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {reference.testimonial && <p>{reference.testimonial}</p>}
                  <AddedBy creator={reference.createdBy} />
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}