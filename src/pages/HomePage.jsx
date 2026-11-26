import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Globe2, Github, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import styles from './Home.module.css'

// ── Animated counter hook ─────────────────────────────────────────────────
function useCounter(target, duration = 2000, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime = null
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [start, target, duration])
  return count
}

// ── Intersection observer hook ─────────────────────────────────────────────
function useInView(threshold = 0.2) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); obs.disconnect() }
    }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView]
}

// ── Stat card with animated counter ───────────────────────────────────────
function StatItem({ value, suffix, label, start }) {
  const count = useCounter(value, 1800, start)
  return (
    <div className={styles.statItem}>
      <div className={styles.statNumber}>
        {count.toLocaleString('en-IN')}{suffix}
      </div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  )
}

// ── Feature card ───────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, delay }) {
  const [ref, inView] = useInView()
  return (
    <div ref={ref} className={`${styles.featureCard} ${inView ? styles.featureVisible : ''}`}
      style={{ transitionDelay: delay }}>
      <div className={styles.featureIcon}>{icon}</div>
      <h3 className={styles.featureTitle}>{title}</h3>
      <p className={styles.featureDesc}>{desc}</p>
    </div>
  )
}

// ── Step card ──────────────────────────────────────────────────────────────
function StepCard({ num, title, desc, delay }) {
  const [ref, inView] = useInView()
  return (
    <div ref={ref} className={`${styles.stepCard} ${inView ? styles.stepVisible : ''}`}
      style={{ transitionDelay: delay }}>
      <div className={styles.stepNum}>{num}</div>
      <h3 className={styles.stepTitle}>{title}</h3>
      <p className={styles.stepDesc}>{desc}</p>
    </div>
  )
}

export default function HomePage() {
  const [statsRef, statsInView] = useInView(0.3)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <div className={styles.page}>

      {/* ── Navbar ─────────────────────────────────────────────────────── */}
      <nav className={`${styles.nav} ${scrolled ? styles.navScrolled : ''}`}>
        <div className={styles.navInner}>
          <div className={styles.navBrand}>
            <div className={styles.navLogo}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                <polyline points="16 7 22 7 22 13"/>
              </svg>
            </div>
            Money Bank
          </div>

          <div className={`${styles.navLinks} ${menuOpen ? styles.navLinksOpen : ''}`}>
            {['features','how-it-works','stats','about'].map(id => (
              <button key={id} className={styles.navLink} onClick={() => scrollTo(id)}>
                {id.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}
              </button>
            ))}
          </div>

          <div className={styles.navCta}>
            <Link to="/login"    className={styles.ctaGhost}>Sign In</Link>
            <Link to="/register" className={styles.ctaPrimary}>Create Account</Link>
          </div>

          <button className={styles.burger} onClick={() => setMenuOpen(v => !v)}>
            <span className={menuOpen ? styles.burgerOpen : ''} />
          </button>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        {/* Background effects */}
        <div className={styles.heroBg}>
          <div className={styles.heroOrb1} />
          <div className={styles.heroOrb2} />
          <div className={styles.heroOrb3} />
          <div className={styles.heroGrid} />
          <div className={styles.heroNoise} />
        </div>

        {/* Floating cards decoration */}
        <div className={styles.heroCard1}>
          <div className={styles.floatCardTop}>
            <span className={styles.floatCardDot} />
            <span>Transaction</span>
          </div>
          <div className={styles.floatCardAmt}>+₹24,500</div>
          <div className={styles.floatCardSub}>Salary credited</div>
        </div>

        <div className={styles.heroCard2}>
          <div style={{ fontSize: 22 }}>🔒</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#00e5a0', marginTop: 6 }}>
            Secured
          </div>
          <div style={{ fontSize: 11, color: '#4a5568' }}>256-bit encryption</div>
        </div>

        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            Reimagining Banking for Modern India
          </div>

          <h1 className={styles.heroTitle}>
            Your money,<br/>
            <span className={styles.heroGradText}>smarter &amp; safer</span><br/>
            than ever before
          </h1>

          <p className={styles.heroSubtitle}>
            Money Bank gives you instant transfers, real-time balance tracking,
            and zero-fee accounts — all wrapped in bank-grade security.
          </p>

          <div className={styles.heroCtas}>
            <Link to="/register" className={styles.heroCtaPrimary}>
              Open Free Account
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
            <button className={styles.heroCtaGhost} onClick={() => scrollTo('how-it-works')}>
              See how it works
            </button>
          </div>

          {/*<div className={styles.heroTrust}>*/}
          {/*  <div className={styles.heroAvatars}>*/}
          {/*    {['SK', 'AR', 'PM', 'RV'].map((i, idx) => (*/}
          {/*      <div key={i} className={styles.heroAvatar}*/}
          {/*        style={{ marginLeft: idx > 0 ? -10 : 0,*/}
          {/*          background: `hsl(${idx * 50 + 180}, 80%, 45%)` }}>{i}</div>*/}
          {/*    ))}*/}
          {/*  </div>*/}
          {/*  <span>Trusted by <strong>10,000+</strong> customers</span>*/}
          {/*</div>*/}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────────── */}
      <section id="features" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div className={styles.sectionBadge}>Services</div>
            <h2 className={styles.sectionTitle}>Everything your money needs</h2>
            <p className={styles.sectionSub}>
              Engineered with secure and scalable technology to make every rupee work smarter
            </p>
          </div>

          <div className={styles.featuresGrid}>
            <FeatureCard delay="0s"
                         icon="⚡"
                         title="Real-Time Transfers"
                         desc="Transfer funds instantly with real-time processing and immediate confirmation, available 24/7."
            />
            <FeatureCard delay="0.08s"
                         icon="🏦"
                         title="Multi-Account Support"
                         desc="Create and manage Savings, Current, or Checking accounts digitally with a seamless onboarding experience."
            />
            <FeatureCard delay="0.16s"
                         icon="🔐"
                         title="Enterprise-Grade Security"
                         desc="JWT-based authentication, BCrypt password hashing, and AES-256 encryption ensure complete data protection."
            />
            <FeatureCard delay="0.24s"
                         icon="📊"
                         title="Intelligent Dashboard"
                         desc="Track balances, monitor transactions, and analyze spending patterns with real-time insights."
            />
            <FeatureCard delay="0.32s"
                         icon="📱"
                         title="Responsive Design"
                         desc="Optimized for mobile, tablet, and desktop to deliver a consistent and seamless banking experience."
            />
            <FeatureCard delay="0.40s"
                         icon="🕐"
                         title="Always Available"
                         desc="Access your accounts anytime with uninterrupted 24/7 banking services."
            />
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────────── */}
      <section id="how-it-works" className={`${styles.section} ${styles.sectionAlt}`}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div className={styles.sectionBadge}>How It Works</div>
            <h2 className={styles.sectionTitle}>Up and running in 3 steps</h2>
            <p className={styles.sectionSub}>No branch visits. No paperwork. Just sign up and go.</p>
          </div>

          <div className={styles.stepsGrid}>
            <StepCard delay="0.2s"    num="01" title="Create Your Account"
              desc="Fill in your name, email and phone. Your account is ready in under 60 seconds — no KYC delays." />
            <StepCard delay="0.3s"  num="02" title="Open a Bank Account"
              desc="Choose Savings, Checking, or Current. Your unique FT account number is generated instantly." />
            <StepCard delay="0.4s"  num="03" title="Deposit &amp; Transact"
              desc="Add funds, send money to anyone, withdraw anytime. Every transaction is logged and secured." />
          </div>

          <div className={styles.stepsCta}>
            <Link to="/register" className={styles.heroCtaPrimary}>
              Start Now — It's Free
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────────── */}
      <section id="stats" className={styles.statsSection}>
        <div className={styles.statsBg} />
        <div className={styles.container}>
          <div className={styles.sectionHead} style={{ marginBottom: 48 }}>
            <div className={styles.sectionBadge} style={{ borderColor: 'rgba(0,212,255,0.3)', color: '#00d4ff' }}>
              By the Numbers
            </div>
            <h2 className={styles.sectionTitle}>Growing every day</h2>
          </div>

          <div ref={statsRef} className={styles.statsGrid}>
            <StatItem value={3} suffix=""  label="Account Types" start={statsInView} />
            <StatItem value={4} suffix=""  label="Money Actions" start={statsInView} />
            <StatItem value={3} suffix=""  label="Ways to Pay" start={statsInView} />
            <StatItem value={0} suffix="₹"  label="Transfer Fees" start={statsInView} />
          </div>
        </div>
      </section>

      {/* ── About / Developer ──────────────────────────────────────────── */}
      <section id="about" className={`${styles.section}`}>
        <div className={styles.container}>
          <div className={styles.aboutGrid}>
            {/* Left — info */}
            <div className={styles.aboutLeft}>
              <div className={styles.sectionBadge}>About the Developer</div>
              <h2 className={styles.sectionTitle} style={{ marginTop: 14 }}>
                Meet the maker<br/>behind Money Bank
              </h2>
              <p className={styles.aboutDesc}>
                Money Bank brings everyday banking tools together in a clear,
                approachable experience. This project was created by Manoj G K.
              </p>
              <p className={styles.aboutDesc}>
                Connect with Manoj or explore more of his work through the links below.
              </p>

              <div className={styles.techStack}>
                {[
                  { label: 'Spring Boot', color: '#137a56' },
                  { label: 'React 18',    color: '#286b87' },
                  { label: 'MySQL 8',     color: '#92742b' },
                  { label: 'JWT Security', color: '#596b8b' },
                  { label: 'Java 17',    color: '#a34e48' },
                ].map(t => (
                  <span key={t.label} className={styles.techChip}
                    style={{ borderColor: t.color + '40', color: t.color, background: t.color + '10' }}>
                    {t.label}
                  </span>
                ))}
              </div>

              <div className={styles.socialLinks}>
                <a href="https://github.com/manojgk0210-hue" target="_blank" rel="noreferrer" className={styles.socialBtn}>
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                  GitHub
                </a>
                <a href="https://www.linkedin.com/in/manoj-gk-3a4878264/" target="_blank" rel="noopener noreferrer" className={styles.socialBtn}>
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  LinkedIn
                </a>
                <a href="https://portfolio.manojgk.in/" target="_blank" rel="noreferrer" className={styles.socialBtn}>
                  <Globe2 size={17}/> Portfolio
                </a>
                <a href="mailto:manojgk0210@gmail.com" className={styles.socialBtn}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" width="18" height="18">
                    <rect x="2" y="4" width="20" height="16" rx="3"/>
                    <polyline points="2,4 12,13 22,4"/>
                  </svg>
                  Email
                </a>
                <a href="tel:8618682628" className={styles.socialBtn}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth="2" width="18" height="18">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2
      19.79 19.79 0 0 1-8.63-3.07
      19.5 19.5 0 0 1-6-6
      19.79 19.79 0 0 1-3.07-8.67
      A2 2 0 0 1 4.11 2h3
      a2 2 0 0 1 2 1.72
      12.84 12.84 0 0 0 .7 2.81
      2 2 0 0 1-.45 2.11L8.09 9.91
      a16 16 0 0 0 6 6l1.27-1.27
      a2 2 0 0 1 2.11-.45
      12.84 12.84 0 0 0 2.81.7
      A2 2 0 0 1 22 16.92z" />
                  </svg>
                  Call
                </a>
              </div>
            </div>

            {/* Right — profile card */}
            <div className={styles.aboutRight}>
              <div className={styles.profileCard}>
                <div className={styles.profileCardBg} />
                <div className={styles.profileAvatar}>
                  <span>MG</span>
                </div>
                <div className={styles.profileName}>Manoj G K</div>
                <div className={styles.profileRole}>Money Bank · Project creator</div>
                <div className={styles.profileContact}>
                  <a href="mailto:manojgk0210@gmail.com"><Mail size={15}/> manojgk0210@gmail.com</a>
                  <a href="tel:8618682628"><Phone size={15}/> 8618682628</a>
                  <span><MapPin size={15}/> Bengaluru</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────────── */}
      <section className={styles.ctaBanner}>
        <div className={styles.ctaBannerBg}/>
        <div className={styles.container}>
          <div className={styles.ctaBannerContent}>
            <h2 className={styles.ctaBannerTitle}>
              Ready to bank smarter?
            </h2>
            <p className={styles.ctaBannerSub}>
              Join thousands already using Money Bank. Free to open, instant to use.
            </p>
            <div className={styles.ctaBannerBtns}>
              <Link to="/register" className={styles.heroCtaPrimary}>
                Create Free Account
              </Link>
              <Link to="/login" className={styles.heroCtaGhost}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <div className={styles.navLogo}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                  <polyline points="16 7 22 7 22 13"/>
                </svg>
              </div>
              Money Bank
              <p className={styles.footerTagline}>
                Modern banking for modern India
              </p>
            </div>
            <div className={styles.footerLinks}>
              <div className={styles.footerCol}>
                <div className={styles.footerColTitle}>Product</div>
                <button onClick={() => scrollTo('features')}>Features</button>
                <button onClick={() => scrollTo('how-it-works')}>How it works</button>
                <button onClick={() => scrollTo('stats')}>Statistics</button>
              </div>
              <div className={styles.footerCol}>
                <div className={styles.footerColTitle}>Account</div>
                <Link to="/register">Register</Link>
                <Link to="/login">Login</Link>
                <Link to="/admin/register">Admin Portal</Link>
              </div>
              <div className={styles.footerCol}>
                <div className={styles.footerColTitle}>Tech Stack</div>
                <span>Spring Boot 3.2</span>
                <span>React 18 + Vite</span>
                <span>MySQL 8.0</span>
              </div>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <span>© {new Date().getFullYear()} Money Bank. All rights reserved.</span>
            <span>Built by Manoj G K · Spring Boot · React · MySQL · JWT</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
