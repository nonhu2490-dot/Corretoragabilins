export function updatePageSeo(options: {
  title: string;
  description: string;
  imageUrl?: string;
  structuredData?: Record<string, unknown>;
}): void {
  document.title = options.title;

  const setMeta = (selector: string, attr: string, value: string) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      if (selector.includes('property=')) {
        const prop = selector.match(/property="([^"]+)"/)?.[1];
        if (prop) el.setAttribute('property', prop);
      } else {
        const name = selector.match(/name="([^"]+)"/)?.[1];
        if (name) el.setAttribute('name', name);
      }
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', 'content', options.description);
  setMeta('meta[property="og:title"]', 'content', options.title);
  setMeta('meta[property="og:description"]', 'content', options.description);
  setMeta('meta[name="twitter:title"]', 'content', options.title);
  setMeta('meta[name="twitter:description"]', 'content', options.description);
  if (options.imageUrl) {
    setMeta('meta[property="og:image"]', 'content', options.imageUrl);
  }

  if (options.structuredData) {
    let script = document.getElementById('dynamic-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'dynamic-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(options.structuredData);
  }
}
