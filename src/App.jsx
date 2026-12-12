import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Clock3,
  Heart,
  Menu,
  ShieldCheck,
  Sparkles,
  Smile,
  Stethoscope,
  X,
} from "lucide-react";
import ToothScene from "./components/ToothScene.jsx";

const services = [
  {
    n: "01",
    icon: Smile,
    title: "Cosmetic dentistry",
    desc: "Thoughtful smile enhancements designed to look beautifully natural.",
    tags: "Smile design · Veneers · Whitening",
  },
  {
    n: "02",
    icon: Stethoscope,
    title: "Orthodontics",
    desc: "A healthier, more balanced smile with a plan made around you.",
    tags: "Braces · Aligners · Bite correction",
  },
  {
    n: "03",
    icon: Sparkles,
    title: "Restorative care",
    desc: "Restore comfort, function and confidence with precision-led care.",
    tags: "Crowns · Bridges · Implants",
  },
];

function App() {
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const update = () => {
      const section = document.getElementById("scan-experience");
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const travel = section.offsetHeight - window.innerHeight;
      setProgress(Math.min(1, Math.max(0, -rect.top / Math.max(1, travel))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <section className="hero-shell" id="scan-experience">
        <div className="hero-sticky">
          <div className="ambient ambient-one" />
          <div className="ambient ambient-two" />
          <header className="site-header wrap">
            <a className="brand" href="#home" onClick={closeMenu}>
              <span className="brand-mark">
                <Smile size={23} />
              </span>
              <span>
                faces <b>&</b> smiles<small>DENTAL & ORTHODONTIC CLINIC</small>
              </span>
            </a>
            <nav className={menuOpen ? "nav-links open" : "nav-links"}>
              <a href="#home" onClick={closeMenu}>
                Home
              </a>
              <a href="#about" onClick={closeMenu}>
                About us
              </a>
              <a href="#services" onClick={closeMenu}>
                Services
              </a>
              <a href="#approach" onClick={closeMenu}>
                Our approach
              </a>
              <a href="#contact" onClick={closeMenu}>
                Contact
              </a>
            </nav>
            <a className="header-cta" href="#contact">
              Book an appointment <ArrowRight size={15} />
            </a>
            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </header>
          <div className="hero-copy" id="home">
            <div className="eyebrow">
              <span /> PRECISION DENTISTRY · PERSONALIZED CARE
            </div>
            <h1>
              Advanced care.
              <br />
              <em>A naturally confident smile.</em>
            </h1>
            <p>
              Modern dental and orthodontic care designed around precision,
              <br className="desktop-only" /> comfort, and results that feel
              completely natural.
            </p>
          </div>
          <div className="scene-wrap">
            <ToothScene progress={progress} />
          </div>
          <div className="scan-caption left">
            <span className="check-icon">
              <Check size={15} />
            </span>
            <span>
              <b>Precision</b>
              <small>Digital smile planning</small>
            </span>
          </div>
          <div className="scan-caption right">
            <span className="check-icon pale">
              <Check size={15} />
            </span>
            <span>
              <b>Comfort</b>
              <small>Gentle, patient-first care</small>
            </span>
          </div>
          <div className="hero-bottom wrap">
            <div className="proof">
              <strong>
                1,500<span>+</span>
              </strong>
              <small>
                reasons to smile
                <br />
                with confidence
              </small>
            </div>
            <a className="primary-cta" href="#contact">
              Book a consultation <ArrowRight size={16} />
            </a>
            <div className="scroll-hint">
              <span>SCROLL TO EXPLORE</span>
              <i>
                <ArrowDown size={17} />
              </i>
            </div>
          </div>
          <div className="scan-progress">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      </section>

      <section className="intro-section section-pad" id="about">
        <div className="wrap intro-grid">
          <div>
            <div className="eyebrow dark">
              <span /> A BETTER KIND OF DENTAL CARE
            </div>
            <h2>
              Care that sees
              <br />
              <em>the whole you.</em>
            </h2>
          </div>
          <div className="intro-text">
            <p className="lead">
              A confident smile starts with feeling comfortable, understood, and
              cared for.
            </p>
            <p>
              At Faces & Smiles, we bring modern dentistry and a personal touch
              together. From your first consultation to your final result, every
              detail is considered — because great care should feel as good as
              it looks.
            </p>
            <a className="text-link" href="#approach">
              Get to know our approach <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <section className="services-section section-pad" id="services">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <div className="eyebrow dark">
                <span /> WHAT WE CAN DO FOR YOU
              </div>
              <h2>
                Your smile,
                <br />
                <em>our expertise.</em>
              </h2>
            </div>
            <p>
              Personalized treatment options for healthier smiles and renewed
              confidence at every age.
            </p>
          </div>
          <div className="service-grid">
            {services.map(({ n, icon: Icon, title, desc, tags }) => (
              <article className="service-card" key={n}>
                <div className="service-top">
                  <span>{n} / 03</span>
                  <Icon size={25} strokeWidth={1.5} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <div className="service-tags">{tags}</div>
                <a href="#contact" aria-label={`Enquire about ${title}`}>
                  <ArrowRight size={18} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="approach-section section-pad" id="approach">
        <div className="wrap approach-panel">
          <div className="approach-orb">
            <div className="orb-ring ring-a" />
            <div className="orb-ring ring-b" />
            <div className="orb-center">
              <Heart size={34} />
            </div>
          </div>
          <div className="approach-copy">
            <div className="eyebrow">
              <span /> THE FACES & SMILES DIFFERENCE
            </div>
            <h2>
              Modern dentistry.
              <br />
              <em>A gentler experience.</em>
            </h2>
            <p>
              Clear guidance, careful planning and a team that listens. We take
              time to understand what matters to you, explain your options and
              help you feel at ease at every step.
            </p>
            <div className="values">
              <span>
                <ShieldCheck size={17} /> Thoughtful treatment plans
              </span>
              <span>
                <Heart size={17} /> Patient-first comfort
              </span>
              <span>
                <Sparkles size={17} /> Natural-looking results
              </span>
            </div>
            <a className="light-cta" href="#contact">
              Let's talk about your smile <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <section className="contact-section section-pad" id="contact">
        <div className="wrap contact-grid">
          <div>
            <div className="eyebrow dark">
              <span /> YOUR NEXT CHAPTER STARTS HERE
            </div>
            <h2>
              Ready for a smile
              <br />
              <em>that feels like you?</em>
            </h2>
            <p>
              Take the first step with a friendly conversation. We would love to
              hear what you have in mind.
            </p>
          </div>
          <div className="contact-card">
            <div className="contact-card-icon">
              <Smile size={25} />
            </div>
            <h3>Let's make you smile.</h3>
            <p>Reach out to book a consultation or ask us a question.</p>
            <a className="primary-cta" href="mailto:hello@facesandsmiles.com">
              Enquire about an appointment <ArrowRight size={16} />
            </a>
            <div className="contact-note">
              <Clock3 size={15} /> Add clinic phone number and opening hours
              here
            </div>
          </div>
        </div>
      </section>
      <footer>
        <div className="wrap footer-inner">
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark">
              <Smile size={21} />
            </span>
            <span>
              faces <b>&</b> smiles<small>DENTAL & ORTHODONTIC CLINIC</small>
            </span>
          </a>
          <span>Thoughtful care. Confident smiles.</span>
          <span>© {new Date().getFullYear()} Faces & Smiles</span>
        </div>
      </footer>
    </main>
  );
}
export default App;
