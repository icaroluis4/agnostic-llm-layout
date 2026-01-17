import type { BrandingSettings } from '../settings/types';
import './Header.css';

interface HeaderProps {
  branding: BrandingSettings;
}

export function Header({ branding }: HeaderProps) {
  // Usa logoData (base64) se existir, senão usa logoUrl
  const logoSrc = branding.logoData || branding.logoUrl;
  
  // Classes para alinhamento
  const alignClass = `header header--align-${branding.headerAlign || 'left'}`;

  return (
    <header className={alignClass}>
      {logoSrc && (
        <img 
          src={logoSrc} 
          alt="Logo" 
          className="header-logo"
          style={{ transform: `scale(${branding.logoScale || 1})` }}
        />
      )}
      <h1 className="header-title">{branding.title}</h1>
    </header>
  );
}
