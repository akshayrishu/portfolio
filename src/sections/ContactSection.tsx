import React from 'react';
import { FileText, Phone } from 'lucide-react';
import { InteractiveOvalMarquee } from '../components/InteractiveOvalMarquee';

/* ── Verified Contact Links ─────────────────────────────────── */
const CONTACT_EMAIL = 'akshayrishu58553@gmail.com';
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`;
const CONTACT_PHONE_DISPLAY = '+91 7807963228';
const CONTACT_PHONE_TEL = '+917807963228';
const INSTAGRAM_URL = 'https://www.instagram.com/akshay_thakur_17_/';
const LINKEDIN_URL =
  'https://www.linkedin.com/in/akshay-thakur-948385324?utm_source=share_via&utm_content=profile&utm_medium=member_android';
const GITHUB_URL = 'https://github.com/akshayrishu';
const RESUME_PDF_URL = '/resume.pdf';

/* ── Authentic Brand SVG Icons ──────────────────────────────── */
const GmailIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="contact-oval-svg" fill="currentColor" aria-hidden="true">
    <path d="M20 4H4C2.9 4 2 4.9 2 6v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4.24-8 5-8-5V6l8 5 8-5v2.24Z" />
  </svg>
);

const InstagramIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="contact-oval-svg" fill="none" aria-hidden="true">
    <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
    <circle cx="17.35" cy="6.65" r="1.25" fill="currentColor" />
  </svg>
);

const LinkedInIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="contact-oval-svg" fill="currentColor" aria-hidden="true">
    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.04H5.91V17.34H8.34ZM7.12 9.04C7.97 9.04 8.49 8.48 8.49 7.77C8.48 7.05 7.97 6.5 7.14 6.5C6.31 6.5 5.77 7.05 5.77 7.77C5.77 8.48 6.29 9.04 7.11 9.04H7.12ZM18.09 17.34V13.15C18.09 10.9 16.89 9.86 15.29 9.86C14 9.86 13.42 10.57 13.1 11.07V10.04H10.67C10.7 10.73 10.67 17.34 10.67 17.34H13.1V13.26C13.1 13.04 13.12 12.82 13.18 12.66C13.36 12.22 13.76 11.77 14.44 11.77C15.32 11.77 15.67 12.44 15.67 13.42V17.34H18.09Z" />
  </svg>
);

const GitHubIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="contact-oval-svg" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
    />
  </svg>
);

interface OvalContactCard {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  external?: boolean;
  iconBg: string;
  iconColor: string;
  hoverBorder: string;
  icon: React.ReactNode;
}

const CONTACT_CARDS: OvalContactCard[] = [
  {
    id: 'gmail',
    title: 'Gmail',
    subtitle: 'Send an email',
    href: GMAIL_COMPOSE_URL,
    external: true,
    iconBg: 'rgba(234, 67, 53, 0.16)',
    iconColor: '#EA4335',
    hoverBorder: 'rgba(234, 67, 53, 0.55)',
    icon: <GmailIcon />,
  },
  {
    id: 'phone',
    title: 'Phone',
    subtitle: CONTACT_PHONE_DISPLAY,
    href: `tel:${CONTACT_PHONE_TEL}`,
    iconBg: 'rgba(233, 149, 67, 0.18)',
    iconColor: '#E99543',
    hoverBorder: 'rgba(233, 149, 67, 0.65)',
    icon: <Phone className="contact-oval-svg" strokeWidth={2} aria-hidden="true" />,
  },
  {
    id: 'instagram',
    title: 'Instagram',
    subtitle: '@akshay_thakur_17_',
    href: INSTAGRAM_URL,
    external: true,
    iconBg: 'rgba(228, 64, 95, 0.16)',
    iconColor: '#E4405F',
    hoverBorder: 'rgba(228, 64, 95, 0.55)',
    icon: <InstagramIcon />,
  },
  {
    id: 'linkedin',
    title: 'LinkedIn',
    subtitle: 'Akshay Thakur',
    href: LINKEDIN_URL,
    external: true,
    iconBg: 'rgba(10, 102, 194, 0.18)',
    iconColor: '#3B9EFF',
    hoverBorder: 'rgba(59, 158, 255, 0.6)',
    icon: <LinkedInIcon />,
  },
  {
    id: 'github',
    title: 'GitHub',
    subtitle: '@akshayrishu',
    href: GITHUB_URL,
    external: true,
    iconBg: 'rgba(255, 255, 255, 0.12)',
    iconColor: '#FFFFFF',
    hoverBorder: 'rgba(255, 255, 255, 0.45)',
    icon: <GitHubIcon />,
  },
  {
    id: 'resume',
    title: 'Resume',
    subtitle: 'View PDF',
    href: RESUME_PDF_URL,
    external: true,
    iconBg: 'rgba(233, 149, 67, 0.18)',
    iconColor: '#E99543',
    hoverBorder: 'rgba(233, 149, 67, 0.65)',
    icon: <FileText className="contact-oval-svg" strokeWidth={2} aria-hidden="true" />,
  },
];

export const ContactSection: React.FC = () => {
  return (
    <section
      id="contact"
      aria-label="Contact"
      className="contact-oval-section"
    >
      <style>{`
        .contact-oval-section {
          position: relative;
          width: 100%;
          height: 100dvh;
          min-height: 460px;
          margin: 0;
          padding: 0;
          border: 0;
          border-radius: 0;
          background: #000000;
          overflow: hidden;
          z-index: 40;
        }

        .contact-oval-center {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          max-width: min(460px, 78vw);
          padding: 0 16px;
          pointer-events: none;
          user-select: none;
        }

        .contact-oval-eyebrow {
          font-family: 'Kanit', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #E99543;
          margin-bottom: 12px;
        }

        .contact-oval-heading {
          font-family: 'Kanit', sans-serif;
          font-size: clamp(36px, 6vw, 74px);
          font-weight: 800;
          line-height: 0.96;
          letter-spacing: -0.04em;
          color: #FFFFFF;
          margin: 0 0 14px;
          text-transform: uppercase;
        }

        .contact-oval-desc {
          font-family: 'Kanit', sans-serif;
          font-size: clamp(13px, 1.4vw, 15px);
          font-weight: 300;
          line-height: 1.5;
          color: rgba(215, 226, 234, 0.68);
          max-width: 340px;
          margin: 0;
        }

        .contact-oval-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: space-between;
          width: 168px;
          height: 116px;
          min-width: 0 !important;
          min-height: 0 !important;
          padding: 14px 15px;
          border-radius: 22px;
          background: rgba(14, 14, 16, 0.78);
          border: 1px solid rgba(255, 255, 255, 0.13);
          box-shadow:
            0 16px 38px rgba(0, 0, 0, 0.68),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          text-decoration: none;
          color: #FFFFFF;
          transition: border-color 220ms ease, transform 220ms ease, background-color 220ms ease;
          -webkit-user-drag: none;
        }

        .contact-oval-card:hover {
          border-color: var(--hover-border, rgba(233, 149, 67, 0.55));
          background: rgba(22, 22, 26, 0.90);
          transform: translateY(-2px);
        }

        .contact-oval-card:focus-visible {
          outline: 2px solid rgba(233, 149, 67, 0.75);
          outline-offset: 2px;
        }

        .contact-oval-icon-box {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: var(--icon-bg, rgba(233, 149, 67, 0.16));
          color: var(--icon-color, #E99543);
          flex-shrink: 0;
        }

        .contact-oval-svg {
          width: 18px;
          height: 18px;
        }

        .contact-oval-meta {
          display: flex;
          flex-direction: column;
          min-width: 0;
          width: 100%;
          text-align: left;
        }

        .contact-oval-title {
          font-family: 'Kanit', sans-serif;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.15;
          color: #FFFFFF;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .contact-oval-sub {
          font-family: 'Kanit', sans-serif;
          font-size: 11px;
          font-weight: 300;
          line-height: 1.25;
          color: rgba(215, 226, 234, 0.62);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 2px;
        }

        @media (max-width: 639px) {
          .contact-oval-card {
            width: 132px;
            height: 96px;
            padding: 11px 12px;
            border-radius: 18px;
          }

          .contact-oval-icon-box {
            width: 28px;
            height: 28px;
            border-radius: 8px;
          }

          .contact-oval-svg {
            width: 15px;
            height: 15px;
          }

          .contact-oval-title {
            font-size: 12.5px;
          }

          .contact-oval-sub {
            font-size: 10px;
          }

          .contact-oval-center {
            max-width: 68vw;
            padding: 0 10px;
          }

          .contact-oval-heading {
            font-size: clamp(28px, 8.5vw, 44px);
          }

          .contact-oval-desc {
            font-size: 12px;
            max-width: 240px;
          }
        }

        @media (max-width: 420px) {
          .contact-oval-card {
            width: 112px;
            height: 82px;
            padding: 9px 10px;
            border-radius: 16px;
          }

          .contact-oval-icon-box {
            width: 24px;
            height: 24px;
            border-radius: 7px;
          }

          .contact-oval-svg {
            width: 13px;
            height: 13px;
          }

          .contact-oval-title {
            font-size: 11.5px;
          }

          .contact-oval-sub {
            font-size: 9.5px;
          }
        }
      `}</style>

      <InteractiveOvalMarquee
        repeat={1}
        speed={1.1}
        hoverSlowdown={0.14}
        enableScrollVelocity
        showPath={false}
        ariaLabel="Interactive contact channels marquee"
        centerContent={
          <div className="contact-oval-center">
            <span className="contact-oval-eyebrow">Contact</span>
            <h2 className="contact-oval-heading">Let&apos;s Talk.</h2>
           
          </div>
        }
      >
        {CONTACT_CARDS.map((card) => (
          <a
            key={card.id}
            href={card.href}
            target={card.external ? '_blank' : undefined}
            rel={card.external ? 'noopener noreferrer' : undefined}
            draggable={false}
            aria-label={`${card.title}: ${card.subtitle}`}
            title={
              card.id === 'gmail'
                ? `Compose email to ${CONTACT_EMAIL} in Gmail`
                : `${card.title} — ${card.subtitle}`
            }
            className="contact-oval-card"
            style={
              {
                '--icon-bg': card.iconBg,
                '--icon-color': card.iconColor,
                '--hover-border': card.hoverBorder,
              } as React.CSSProperties
            }
          >
            <span className="contact-oval-icon-box">{card.icon}</span>
            <span className="contact-oval-meta">
              <span className="contact-oval-title">{card.title}</span>
              <span className="contact-oval-sub">{card.subtitle}</span>
            </span>
          </a>
        ))}
      </InteractiveOvalMarquee>
    </section>
  );
};

export default ContactSection;
