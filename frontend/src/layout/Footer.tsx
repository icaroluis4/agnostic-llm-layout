import type { FooterSettings } from '../settings/types';
import './Footer.css';

interface FooterProps {
  footer: FooterSettings;
}

export function Footer({ footer }: FooterProps) {
  if (!footer.enabled) {
    return null;
  }

  return (
    <footer className="footer" style={{ textAlign: footer.textAlign }}>
      <span className="footer-text">{footer.text}</span>
    </footer>
  );
}
