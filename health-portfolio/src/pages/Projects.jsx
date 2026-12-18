import { useEffect, useState } from 'react';
import AddedBy from '../components/AddedBy';
import usePublicCollection from '../hooks/usePublicCollection';
import resolveImageUrl from '../utils/imageUrl';

export default function Projects() {
  const [selectedImage, setSelectedImage] = useState(null);
  const { data: projects, loading, error, retry } = usePublicCollection('projects');

  useEffect(() => {
    if (!selectedImage) {
      return undefined;
    }

    const closeOnEscape = (event) => { // used to close the lightbox when the Escape key is pressed
      if (event.key === 'Escape') {
        setSelectedImage(null);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [selectedImage]);

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <h1>Projects</h1>
          <p className="lead">Selected academic and applied health informatics research.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="project-list">
            {loading ? (
              <p className="public-list-status" role="status">Loading projects...</p>
            ) : error ? (
              <div className="public-list-error" role="alert">
                <p>{error}</p>
                <button type="button" className="btn btn-outline" onClick={retry}>Try again</button>
              </div>
            ) : projects.length === 0 ? (
              <p className="public-list-status">No projects are available yet.</p>
            ) : projects.map((project) => {
              const title = project.title || 'Untitled project';
              const image = project.image ? { src: resolveImageUrl(project.image), alt: title } : null;

              return (
                <article className="project-item" key={project.id || project._id || title}>
                  {image ? (
                    <button
                      type="button"
                      className="project-media"
                      onClick={() => setSelectedImage(image)}
                      aria-label={`View image for ${title}`}
                    >
                      <img src={image.src} alt={image.alt} />
                      <span className="project-zoom-hint">View full image</span>
                    </button>
                  ) : (
                    <div className="project-placeholder" aria-hidden="true">Project</div>
                  )}
                  <div className="project-content">
                    <span className="card-tag">Project</span>
                    <h2>{title}</h2>
                    {project.completion && (
                      <p className="project-objective">
                        <strong>Completion date:</strong> {new Date(project.completion).toLocaleDateString()}
                      </p>
                    )}
                    {project.description && <p>{project.description}</p>}
                    <AddedBy creator={project.createdBy} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {selectedImage && (
        <div className="project-lightbox" role="dialog" aria-modal="true" aria-label="Full project image" onClick={() => setSelectedImage(null)}>
          <button type="button" className="lightbox-close" onClick={() => setSelectedImage(null)} aria-label="Close full project image">
            &times;
          </button>
          <img src={selectedImage.src} alt={selectedImage.alt} onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </main>
  );
}