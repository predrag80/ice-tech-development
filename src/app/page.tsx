import type { CSSProperties } from "react";
import BrandLogo from "./BrandLogo";
import SiteHeader from "./SiteHeader";
import Link from "./StaticLink";
import ProductHero from "./ProductHero";
import SoftwareContact from "./SoftwareContact";
import styles from "./product-led.module.css";
import ScrollToTop from "./ScrollToTop";
import ScrollMotion from "./ScrollMotion";
import ProjectCover from "./projects/ProjectCover";
import { projects } from "./projects/projectSummaries";
import { processSteps } from "./processSteps";
import { services, type ServiceIconKind } from "./serviceOfferings";
import { StudioIntro, ProjectFaq } from "./TrustContent";

const featuredProjects = projects.filter((project) => project.featured);
const technologies = ["React", "Next.js", "TypeScript", "PHP", "Laravel", "Node.js", "PostgreSQL", "MySQL", "Docker", "AWS", "Vercel"];
// The second row runs in reverse order; it repeats the first for sighted visitors only.
const techRows = [technologies, [...technologies].reverse()];

function ServiceIcon({ kind }: { kind: ServiceIconKind }) {
  if (kind === "ai") {
    return (
      <svg className="service-icon" viewBox="0 0 160 96" aria-hidden="true">
        <rect className="service-icon-frame" x="5" y="9" width="76" height="56" rx="6" />
        <path pathLength={1} className="service-icon-soft" d="M17 24h38M17 35h50M17 46h26M20 65v15l15-15" />
        <path pathLength={1} d="M81 37h18" />
        <circle className="service-icon-frame" cx="126" cy="37" r="26" />
        <path pathLength={1} d="M126 20c2 11 6 15 17 17-11 2-15 6-17 17-2-11-6-15-17-17 11-2 15-6 17-17Z" />
        <path pathLength={1} className="service-icon-soft" d="M150 72c1 4 2 6 6 7-4 1-5 3-6 7-1-4-2-6-6-7 4-1 5-3 6-7Z" />
      </svg>
    );
  }

  if (kind === "apps") {
    return (
      <svg className="service-icon" viewBox="0 0 160 96" aria-hidden="true">
        <rect className="service-icon-frame" x="5" y="6" width="46" height="84" rx="7" />
        <path pathLength={1} className="service-icon-soft" d="M20 13h16m-10 69h5M51 48h19" />
        <circle cx="28" cy="77" r="3" />
        <rect className="service-icon-frame" x="70" y="6" width="85" height="84" rx="4" />
        <path pathLength={1} className="service-icon-soft" d="M80 78h65M80 69h65" />
        <path pathLength={1} d="m82 61 17-17 13 10 27-31m0 0v15m0-15h-15" />
      </svg>
    );
  }

  return (
    <svg className="service-icon" viewBox="0 0 160 96" aria-hidden="true">
      <rect className="service-icon-frame" x="5" y="9" width="72" height="18" rx="4" />
      <rect className="service-icon-frame" x="5" y="36" width="72" height="18" rx="4" />
      <rect className="service-icon-frame" x="5" y="63" width="72" height="18" rx="4" />
      <path pathLength={1} className="service-icon-soft" d="M15 18h35m17 0h2M15 45h35m17 0h2M15 72h35m17 0h2M41 81v9m-15 0h30" />
      <path pathLength={1} d="M77 18h17v54H77m17-27h16" />
      <rect className="service-icon-frame" x="110" y="25" width="45" height="19" rx="3" />
      <rect className="service-icon-frame" x="110" y="56" width="45" height="19" rx="3" />
    </svg>
  );
}

function TechIcon({ name }: { name: string }) {
  const common = { className: "tech-icon", viewBox: "0 0 48 48", "aria-hidden": true } as const;
  if (name === "React") return <svg {...common}><circle cx="24" cy="24" r="3" fill="currentColor"/><ellipse cx="24" cy="24" rx="20" ry="8"/><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(120 24 24)"/></svg>;
  if (name === "Next.js") return <svg {...common}><circle cx="24" cy="24" r="19"/><path d="M16 32V16l17 20M31 16v13"/></svg>;
  if (name === "TypeScript") return <svg {...common}><rect x="6" y="6" width="36" height="36" rx="2" fill="currentColor" stroke="none"/><path d="M13 18h17m-8.5 0v18m11.5-13c-5-3-8 0-6 3 2 2 8 1 8 6 0 4-6 6-10 2" stroke="white"/></svg>;
  if (name === "PHP") return <svg {...common}><ellipse cx="24" cy="24" rx="21" ry="13"/><text x="24" y="28" textAnchor="middle">php</text></svg>;
  if (name === "Laravel") return <svg {...common}><path d="M7 9l13 5v16L7 25V9Zm13 5 12-5 9 5-12 5-9-5Zm0 16 9 5V19m0 16 12-6V14M7 25l13-6"/></svg>;
  if (name === "Node.js") return <svg {...common}><path d="m24 3 18 10v22L24 45 6 35V13L24 3Z"/><text x="24" y="29" textAnchor="middle">JS</text></svg>;
  if (name === "PostgreSQL") return <svg {...common}><path d="M14 37c-4-9-5-22 1-28 6-5 19-2 20 7 1 8-3 15-8 17-2 1-5-1-4-4 2-5 9-6 13-3M20 12c1 9 2 18 8 25 2 2 4 1 4-2"/></svg>;
  if (name === "MySQL") return <svg {...common}><path d="M5 31c8-1 17-3 24-9 4-3 7-2 14 1-5 0-8 2-11 6M10 18c7 1 14 5 21 15"/><text x="24" y="44" textAnchor="middle">MySQL</text></svg>;
  if (name === "Docker") return <svg {...common}><path d="M5 27h37c-2 10-10 15-21 15S7 35 5 27Zm3-8h7v7H8zm8 0h7v7h-7zm8 0h7v7h-7zm-8-8h7v7h-7zm8 0h7v7h-7zm8 8h7v7h-7M38 22c3-5 6-4 8-3"/></svg>;
  if (name === "AWS") return <svg {...common}><text x="24" y="25" textAnchor="middle">aws</text><path d="M8 31c10 6 21 7 32 0m-4 0 4 0-2 4"/></svg>;
  return <svg {...common}><path d="M24 6 43 39H5L24 6Z" fill="currentColor" stroke="none"/></svg>;
}

function SocialIcon({ name }: { name: "linkedin" | "github" | "mail" }) {
  if (name === "linkedin") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 8.4H2V22h3.2V8.4ZM3.6 2A1.9 1.9 0 1 0 3.6 5.8 1.9 1.9 0 0 0 3.6 2ZM12 8.4H8.8V22H12v-7.1c0-1.9.4-3.7 2.7-3.7 2.3 0 2.3 2.1 2.3 3.8v7h3.2v-7.9c0-3.9-.8-6.8-5.3-6.8-2.1 0-3.5 1.2-4.1 2.3h-.1V8.4H12Z" /></svg>;
  }

  if (name === "github") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 0 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.7-1.3-2.3-.3-4.7-1.1-4.7-5A3.9 3.9 0 0 1 6.8 8.7c-.1-.3-.5-1.3.1-2.7 0 0 .8-.3 2.8 1.1A9.4 9.4 0 0 1 12 6.8a9.4 9.4 0 0 1 2.5.3c1.9-1.4 2.8-1.1 2.8-1.1.5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.7 5 .4.3.7 1 .7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" /></svg>;
  }

  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5h18v13H3v-13Zm1.6 1.4 7.4 5.7 7.4-5.7H4.6Zm14.8 10.2V9l-7.4 5.6L4.6 9v8.1h14.8Z" /></svg>;
}

export default function Home() {
  return (
    <main id="top" className={styles.home}>
      <SiteHeader home />

      <ProductHero />

      <section className="section page-shell" id="services">
        <div className="section-intro services-intro" data-reveal>
          <div><p className="kicker">/ Services</p><h2>What we do</h2></div>
          <p>Web applications, AI features and platform integrations, each one backed by work we have delivered.</p>
          <Link className="line-link" href="/services">All services →</Link>
        </div>
        <div className="services-grid">
          {services.map((service) => <article key={service.number} data-reveal><div className="service-top"><span>{service.number}</span><span className="service-arrow" aria-hidden="true" /></div><div className="service-diagram"><ServiceIcon kind={service.icon} /><i /><i /><i /></div><h3>{service.title}</h3><p>{service.summary}</p><ul className="service-tags" aria-label={`${service.title} capabilities`}>{service.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></article>)}
        </div>
      </section>

      <section className="section projects-section" id="work">
        <div className="page-shell">
          <div className="section-intro projects-intro" data-reveal><div><p className="kicker">/ Featured work</p><h2>Selected projects</h2></div><p className="projects-proof">Different challenges.<br />Thoughtful engineering.</p><Link className="line-link" href="/projects">View all projects →</Link></div>
          <ol className={styles.workList} aria-label="Selected projects" data-reveal="fade" data-scroll-stack>
            {featuredProjects.map((project, index) => (
              <li className={styles.workItem} key={project.slug} data-tone={project.visual} style={{ "--i": index } as CSSProperties}>
                <article className={styles.workCard}>
                  <Link className={styles.workVisual} href={`/projects/${project.slug}`} aria-label={`View the ${project.name} project case study`} tabIndex={-1} data-tilt>
                    <ProjectCover type={project.visual} className={styles.workCover} showcase />
                    <span className={styles.workPill} aria-hidden="true">View case study <b>↗</b></span>
                  </Link>
                  <div className={styles.workCopy}>
                    <p className={styles.workMeta}><span>{project.number} / {String(featuredProjects.length).padStart(2, "0")}</span>{project.category}</p>
                    <h3><Link href={`/projects/${project.slug}`}>{project.name}</Link></h3>
                    <p>{project.description}</p>
                    <ul className={styles.workTech} aria-label={`${project.name} technology`}>{project.stack.split(" / ").map((tech) => <li key={tech}>{tech}</li>)}</ul>
                    <div className={styles.workFoot}><span className={styles.workCta} aria-hidden="true">View case study <b>↗</b></span><span className={styles.workNumber} aria-hidden="true">{project.number}</span></div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <StudioIntro />

      <section className="section approach-section" id="approach">
        <div className="page-shell approach">
          <div className="approach-copy" data-reveal><p className="kicker">/ Our approach</p><h2>From idea<br />to impact.</h2><p>We work as a true partner — combining technical expertise with a deep understanding of business goals.</p><div className="approach-tags" aria-label="Our disciplines"><span>Strategy</span><span>Design</span><span>Engineering</span></div><Link className="outline-button" href="/process">Learn more about our process</Link></div>
          <ol className={styles.process} aria-label="Our five-phase process" data-scroll-steps>{processSteps.map(({ number, title, summary }) => <li key={number} data-reveal="soft"><span>{number}</span><div><strong>{title}</strong><p>{summary}</p></div></li>)}</ol>
        </div>
      </section>

      <section className="technology page-shell">
        <div className="technology-heading" data-reveal><div><p className="kicker">/ Technology</p><h2>Built with<br />modern technology</h2></div><p>We choose the right tools for the problem, not because they&apos;re fashionable. The right technology helps us build better, faster and more reliable solutions.</p></div>
        <div className="tech-rows" data-reveal="fade" data-scroll-rows>
          {techRows.map((row, rowIndex) => (
            <ul className="tech-row" key={rowIndex} aria-label={rowIndex === 0 ? "Technologies we use" : undefined} aria-hidden={rowIndex > 0 || undefined}>
              {[...row, ...row].map((name, index) => <li key={`${name}-${index}`} aria-hidden={(rowIndex === 0 && index >= row.length) || undefined}><b><TechIcon name={name} /></b>{name}</li>)}
            </ul>
          ))}
        </div>
      </section>

      <SoftwareContact />
      <ScrollMotion />

      <ProjectFaq />

      <footer className="site-footer page-shell">
        <div><a href="#top"><BrandLogo /></a><small>© 2026 ICE TECH DEVELOPMENT. All rights reserved.</small></div>
        <nav><a href="#services">Services</a><a href="#work">Work</a><a href="#about">About</a><Link href="/process">Process</Link><a href="#contact">Contact</a></nav>
        <div className="footer-contact"><p>Belgrade / Serbia<br/>Working worldwide<a className="footer-email" href="mailto:info@icetechdevelopment.com">info@icetechdevelopment.com</a></p><div><a href="mailto:info@icetechdevelopment.com" aria-label="Email"><SocialIcon name="mail" /></a></div><small>Ideas / Engineering / Impact</small></div>
      </footer>
      <ScrollToTop />
    </main>
  );
}
