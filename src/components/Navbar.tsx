import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getContent } from '../data/content';

export const Navbar: React.FC = () => {
  const { lang, setLang, toggleLang } = useLanguage();
  const content = getContent(lang).nav;

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => setMobileOpen(false);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#FAF9FC]/94 backdrop-blur-md border-b hairline'
          : 'bg-[#FAF9FC]/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8 h-18 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-[21px] leading-none tracking-[0.06em] text-[#1D162B] whitespace-nowrap shrink-0 hover:text-[#5B21B6] transition-colors"
        >
          FairyRule
        </a>

        <nav className="hidden md:flex items-center gap-8" aria-label="Navigation">
          {content.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#584F68] hover:text-[#1D162B] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-px after:bg-[#5B21B6] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={toggleLang}
            aria-label={content.switchAria}
            className="text-xs font-mono font-medium tracking-[0.06em] text-[#5B21B6] hover:text-[#1D162B] pl-5 border-l hairline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {content.switchLabel}
          </button>
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <a
            href="#kontakt"
            className="px-5 py-2.5 text-xs font-medium tracking-[0.02em] bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors whitespace-nowrap shrink-0"
          >
            {content.cta}
          </a>
        </div>

        <div className="md:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={content.switchAria}
            className="inline-flex items-center justify-center min-w-11 h-11 text-xs font-mono font-medium text-[#5B21B6] hover:text-[#1D162B] transition-colors"
          >
            {content.switchLabel}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-11 h-11 text-[#1D162B] hover:text-[#5B21B6] transition-colors shrink-0"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? content.closeMenu : content.openMenu}
          >
            {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="md:hidden border-t hairline bg-[#FAF9FC] px-6 py-6 flex flex-col gap-1"
          aria-label="Mobile Navigation"
        >
          {content.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleLinkClick}
              className="py-3 text-base text-[#1D162B] hover:text-[#5B21B6] border-b hairline transition-colors"
            >
              {link.label}
            </a>
          ))}

          <div className="py-3.5 border-b hairline flex items-center gap-4 text-sm">
            <button
              type="button"
              onClick={() => {
                setLang('de');
                setMobileOpen(false);
              }}
              className={lang === 'de' ? 'font-medium text-[#5B21B6]' : 'text-[#584F68]'}
            >
              Deutsch
            </button>
            <span className="text-[#B9AECB]" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => {
                setLang('en');
                setMobileOpen(false);
              }}
              className={lang === 'en' ? 'font-medium text-[#5B21B6]' : 'text-[#584F68]'}
            >
              English
            </button>
          </div>

          <a
            href="#kontakt"
            onClick={handleLinkClick}
            className="mt-4 py-3 text-center text-sm font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors"
          >
            {content.ctaMobile}
          </a>
        </nav>
      )}
    </header>
  );
};
