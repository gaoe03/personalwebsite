import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ProjectMockup, WobbleDefs, projects, useWobbleLoop } from '../portfolioVisuals.jsx';
import usePageTitle from '../usePageTitle.js';
import { MapCredit, ProjectLinks } from './Lab.jsx';
import { useLabAccent } from './accentTheme.js';
import PrecinctLookup from './PrecinctLookup.jsx';
import { projectDetails } from './projectDetails.js';
import { CustomCursor, SiteNav } from './SiteChrome.jsx';
import './lab.css';

const figures = { 'precinct-lookup': PrecinctLookup };

const sectionId = (heading) => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// The story section being read: the last one whose top has passed the upper third of the window.
const useCurrentSection = (ids) => {
  const [current, setCurrent] = useState(null);
  const key = ids.join(' ');
  useEffect(() => {
    const update = () => setCurrent(key.split(' ').filter((id) => (
      document.getElementById(id)?.getBoundingClientRect().top < window.innerHeight / 3
    )).pop() ?? null);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [key]);
  return current;
};

const detailNav = [
  { label: 'Overview', href: '#project-overview' },
  { label: 'Demo', href: '#project-demo' },
  { label: 'Story', href: '#project-details' },
];

export default function LabProjectPage() {
  const { projectId } = useParams();
  const project = projects.find((item) => item.id === projectId);
  const detail = projectDetails[projectId];
  const rootRef = useRef(null);
  const currentSection = useCurrentSection((detail?.sections || []).map(({ heading }) => sectionId(heading)));
  useLabAccent();
  useWobbleLoop(rootRef);
  usePageTitle(project && detail?.hasPage ? `${project.title}, Ethan Gao` : 'Project not found', {
    description: project && detail?.hasPage ? project.desc : 'The requested project could not be found.',
    path: `/projects/${projectId}`,
    robots: project && detail?.hasPage ? 'index, follow' : 'noindex, follow',
    type: 'article',
  });

  if (!project || !detail?.hasPage) {
    return (
      <div className="lab-page">
        <CustomCursor />
        <SiteNav />
        <main className="lab-project-missing">
          <div>
            <h1>Project not found</h1>
            <Link to="/#projects">Back to projects</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`lab-page lab-project-page lab-project-page-${project.id}`}>
      <WobbleDefs />
      <CustomCursor />
      <SiteNav
        links={detailNav}
        trailingLink={{ label: 'All projects', href: '/#projects' }}
      />

      <main>
        <header id="project-overview" className="lab-project-detail-hero">
          <Link to="/#projects" className="lab-project-back">← Back to projects</Link>
          <div className="lab-project-detail-title">
            <div>
              <p>{project.category}, {project.type}</p>
              <h1>{project.title}</h1>
            </div>
            <p>{project.desc}</p>
          </div>
          <ProjectLinks project={project} />
        </header>

        <section className="lab-project-facts" aria-label="Project facts">
          {detail.meta.map(([label, value]) => {
            return (
              <div key={label}>
                <span>{label}</span>
                <p>{value}</p>
              </div>
            );
          })}
        </section>

        <section id="project-demo" className="lab-project-detail-demo">
          <div className="lab-project-detail-demo-label"><span>Interactive sketch</span></div>
          <div className="lab-project-detail-stage"><ProjectMockup projectId={project.id} /></div>
          {project.id === 'precinct' && <MapCredit />}
        </section>

        <section id="project-details" className="lab-project-notes">
          <aside>
            <nav aria-label="Story sections">
              {detail.sections.map(({ heading }) => (
                <a key={heading} href={`#${sectionId(heading)}`} aria-current={currentSection === sectionId(heading) ? 'true' : undefined}>{heading}</a>
              ))}
            </nav>
            <span>Built with</span>
            <p>{project.tech.join(', ')}</p>
          </aside>
          <div className="lab-project-note-copy">
            {detail.sections.map((section) => (
              <article key={section.heading} id={sectionId(section.heading)}>
                <h2>{section.heading}</h2>
                {(() => {
                  const Figure = figures[section.figure?.id];
                  const paragraphs = Array.isArray(section.body) ? section.body : [section.body];
                  const figureIndex = section.image ? (section.image.afterParagraph ?? paragraphs.length - 1) : -1;
                  return paragraphs.map((paragraph, index) => (
                    <Fragment key={paragraph}>
                      <p>{paragraph}</p>
                      {Figure && index === section.figure.afterParagraph && <Figure />}
                      {index === figureIndex && (
                        <figure className={`lab-project-note-figure${section.image.board ? ' is-board' : ''}`}>
                          <img src={section.image.src} alt={section.image.alt} width={section.image.size[0]} height={section.image.size[1]} loading="lazy" />
                          {section.image.caption && <figcaption>{section.image.caption}</figcaption>}
                        </figure>
                      )}
                    </Fragment>
                  ));
                })()}
              </article>
            ))}
          </div>
        </section>

        <footer className="lab-project-next">
          <span>Next project</span>
          {(() => {
            const pageProjects = projects.filter((item) => projectDetails[item.id]?.hasPage);
            const nextProject = pageProjects[(pageProjects.indexOf(project) + 1) % pageProjects.length];
            return <Link to={`/projects/${nextProject.id}`}>{nextProject.title} →</Link>;
          })()}
        </footer>
      </main>
    </div>
  );
}
