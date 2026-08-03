import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { Instagram, Linkedin } from 'lucide-react';

const quickLinks = [
  { label: 'About', href: '#about' },
  { label: 'Education', href: '#education' },
  { label: 'Skills', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certificates', href: '#certifications' },
  { label: 'Contact', href: '#contact' },
];

const socialLinks = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/akshay-thakur-948385324?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    icon: Linkedin,
    color: 'hover:text-[#0A66C2] hover:border-[#0A66C2]/40 hover:bg-[#0A66C2]/10',
    glow: 'hover:shadow-[0_0_15px_rgba(10,102,194,0.35)]',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/akshay_thakur_17_/',
    icon: Instagram,
    color: 'hover:text-[#E4405F] hover:border-[#E4405F]/40 hover:bg-[#E4405F]/10',
    glow: 'hover:shadow-[0_0_15px_rgba(228,64,95,0.35)]',
  },
];

// Animation variants for navigation links
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] },
  },
};

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleScrollClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === '#contact') {
      scrollToTop();
      return;
    }
    const targetElement = document.querySelector(href);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.footer
      id="contact"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative w-full bg-[#020305] text-[#D7E2EA] overflow-hidden"
    >
      {/* ─── Top Horizontal Divider (Transparent → White/Silver → Transparent) ─── */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[160px] h-[30px] rounded-full bg-white/[0.02] blur-[15px] pointer-events-none" aria-hidden="true" />

      <div className="max-w-6xl mx-auto px-6 sm:px-10 py-16 sm:py-20 md:py-24">
        {/* Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-12 md:gap-16">
          
          {/* ─── Left Column (Brand info & Socials) ─── */}
          <div className="sm:col-span-2 md:col-span-5 flex flex-col items-center sm:items-start text-center sm:text-left gap-4">
            <h2 className="font-kanit font-black tracking-tight text-3xl sm:text-4xl bg-gradient-to-r from-white to-[#BBCCD7] bg-clip-text text-transparent">
              Akshay Thakur
            </h2>
            <span className="font-mono text-xs uppercase tracking-widest text-[#D7E2EA]/50 font-semibold">
              AI / ML Engineer
            </span>
            <p className="font-kanit font-light text-sm text-[#D7E2EA]/60 leading-relaxed max-w-sm">
              Building intelligent AI-powered solutions through Machine Learning, Deep Learning, and Generative AI.
            </p>

            {/* Social Logos */}
            <div className="flex items-center gap-3.5 mt-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    whileHover={{ scale: 1.06, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    className={`group flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-[#D7E2EA]/80 transition-all duration-300 ${social.color} ${social.glow}`}
                  >
                    <Icon className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                    <span className="font-kanit font-medium text-xs tracking-wider">{social.name}</span>
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* ─── Middle Column (Navigation) ─── */}
          <div className="sm:col-span-1 md:col-span-3 flex flex-col items-center sm:items-start text-center sm:text-left">
            <h3 className="font-kanit font-semibold text-xs uppercase tracking-widest text-[#D7E2EA]/40 mb-6">
              NAVIGATION
            </h3>
            
            <motion.ul
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="flex flex-col gap-3.5"
            >
              {quickLinks.map((link) => (
                <motion.li key={link.label} variants={itemVariants}>
                  <motion.a
                    href={link.href}
                    onClick={(e) => handleScrollClick(e, link.href)}
                    whileHover={{ x: 6 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="font-kanit font-light text-sm text-[#D7E2EA]/50 hover:text-white transition-colors duration-300 flex items-center cursor-pointer justify-center sm:justify-start"
                  >
                    {link.label}
                  </motion.a>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* ─── Right Column (Contact & Badge) ─── */}
          <div className="sm:col-span-1 md:col-span-4 flex flex-col items-center sm:items-start text-center sm:text-left gap-6">
            <h3 className="font-kanit font-semibold text-xs uppercase tracking-widest text-[#D7E2EA]/40">
              CONTACT
            </h3>

            {/* List with thin border separators */}
            <div className="w-full flex flex-col gap-3 font-kanit font-light text-sm text-[#D7E2EA]/60 max-w-[280px] sm:max-w-full">
              <div className="w-full pb-2 border-b border-white/[0.04] flex justify-center sm:justify-start">
                <a
                  href="mailto:akshayrishu58553@gmail.com"
                  className="hover:text-white transition-colors duration-300"
                >
                  ✉ &nbsp;akshayrishu58553@gmail.com
                </a>
              </div>
              <div className="w-full pb-2 border-b border-white/[0.04] flex justify-center sm:justify-start">
                <a
                  href="tel:+917807963228"
                  className="hover:text-white transition-colors duration-300"
                >
                  ☎ &nbsp;+91 7807963228
                </a>
              </div>
              <div className="w-full pb-1 flex justify-center sm:justify-start">
                <span>📍 &nbsp;Himachal Pradesh, India</span>
              </div>
            </div>

            {/* Pulsing Status Badge */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.02] text-[11px] font-mono tracking-wide text-[#D7E2EA]/60 select-none">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Available for AI/ML Opportunities
            </div>
          </div>

        </div>

        {/* Divider above bottom bar */}
        <div className="h-[1px] w-full bg-white/[0.05] mt-16 mb-8" />

        {/* ─── Bottom Bar ─── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-[#D7E2EA]/30 font-kanit font-light text-xs tracking-wide">
          <div className="flex flex-col sm:items-start gap-1">
            <span className="uppercase tracking-wider font-medium text-[#D7E2EA]/40">© {currentYear} Akshay Thakur</span>
            <span className="italic text-[11px] text-[#D7E2EA]/20 normal-case">Turning Ideas into Intelligent Solutions.</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="uppercase tracking-wider">
              Created by <span className="text-[#D7E2EA] font-semibold">Akshay Thakur</span>
            </span>
            <div className="flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="p-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.08] text-[#D7E2EA]/60 hover:text-white transition-all duration-300"
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            onClick={scrollToTop}
            className="fixed bottom-7 right-6 w-11 h-11 rounded-full bg-gradient-to-r from-[#7B2FBE] to-[#0078D4] text-white flex items-center justify-center z-[9999] shadow-lg shadow-[#7B2FBE]/20 hover:scale-110 active:scale-95 transition-all duration-300"
            aria-label="Back to top"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>
    </motion.footer>
  );
};

export default Footer;
