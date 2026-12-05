export interface NavItem {
  label: string;
  href: string;
}

export interface ActionLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteBrand {
  name: string;
  subtitle?: string;
  logoSrc: string;
  inkLogoSrc: string;
  logoAlt: string;
}

export interface SiteConfig {
  url: string;
  brand: SiteBrand;
  title: string;
  description: string;
  navigation: readonly NavItem[];
  resumeAction: ActionLink;
}
