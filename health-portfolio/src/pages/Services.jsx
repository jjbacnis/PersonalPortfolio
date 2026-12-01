import AddedBy from '../components/AddedBy';
import usePublicCollection from '../hooks/usePublicCollection';

export default function Services() {
  const { data: services, loading, error, retry } = usePublicCollection('services');

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <h1>Services & Expertise</h1>
          <p className="lead">How I contribute to digital health initiatives and healthcare teams.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {loading ? (
              <p className="public-list-status" role="status">Loading services...</p>
            ) : error ? (
              <div className="public-list-error" role="alert">
                <p>{error}</p>
                <button type="button" className="btn btn-outline" onClick={retry}>Try again</button>
              </div>
            ) : services.length === 0 ? (
              <p className="public-list-status">No services are available yet.</p>
            ) : services.map((service) => (
              <article className="card" key={service.id || service._id || service.title}>
                <h3>{service.title || 'Untitled service'}</h3>
                {service.description && <p>{service.description}</p>}
                <AddedBy creator={service.createdBy} />
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}