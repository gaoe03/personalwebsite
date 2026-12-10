import { useEffect } from 'react';

const SITE_URL = 'https://gaoethan.com';

const setMeta = (attribute, key, content) => {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const removeMeta = (attribute, key) => {
  document.head.querySelector(`meta[${attribute}="${key}"]`)?.remove();
};

export default function usePageTitle(title, {
  description,
  path = '/',
  robots = 'index, follow',
  type = 'website',
} = {}) {
  useEffect(() => {
    document.title = title;

    const canonicalUrl = new URL(path, SITE_URL).href;
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const descriptionTags = [['name', 'description'], ['property', 'og:description'], ['name', 'twitter:description']];
    descriptionTags.forEach(([attribute, key]) => (
      description ? setMeta(attribute, key, description) : removeMeta(attribute, key)
    ));
    setMeta('name', 'robots', robots);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
  }, [description, path, robots, title, type]);
}
