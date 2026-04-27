"""
Fetches a URL, strips scripts/ads, inlines images as base64, and saves a
fully self-contained HTML file suitable for offline reading.
"""
import base64
import mimetypes
from pathlib import Path
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

# Tags to remove entirely (content + tag)
_REMOVE_TAGS = {
    "script", "noscript", "iframe", "svg",
    "nav", "footer", "header", "aside",
    "form", "button", "input", "select", "textarea",
}

# Skip stylesheets larger than this to avoid enormous files (e.g. unminified frameworks)
_MAX_CSS_BYTES = 300_000

# Candidate selectors for the main article body, tried in order
_ARTICLE_SELECTORS = [
    "article",
    "[role='main']",
    "main",
    ".article-body",
    ".post-content",
    ".entry-content",
    "#content",
    ".content",
]

_HTML_TEMPLATE = """\
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <style>
    /* Zenith base — zero specificity so original site styles always win */
    :where(body) {{ max-width: 900px; margin: 0 auto; padding: 1rem 1.25rem 4rem; }}
    :where(img) {{ max-width: 100%; height: auto; }}
    .zenith-meta {{
      font-family: system-ui, sans-serif;
      font-size: 0.8rem;
      color: #888;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e0e0e0;
    }}
    .zenith-meta a {{ color: #888; }}
  </style>
  {styles}
</head>
<body>
  <p class="zenith-meta">Saved from <a href="{url}" target="_blank">{domain}</a></p>
  {body}
</body>
</html>
"""


def fetch_and_save(url: str, dest: Path) -> str:
    """Fetch *url*, save a cleaned article HTML to *dest*, return the page title."""
    session = requests.Session()
    session.headers.update(HEADERS)

    resp = session.get(url, timeout=20, allow_redirects=True)
    resp.raise_for_status()

    soup = BeautifulSoup(resp.text, "html.parser")

    # --- Title ---
    title = ""
    if soup.title and soup.title.string:
        title = soup.title.string.strip()
    if not title:
        h1 = soup.find("h1")
        title = h1.get_text(strip=True) if h1 else urlparse(url).netloc

    # --- Collect CSS before stripping (style tags are in _REMOVE_TAGS no more) ---
    styles = _collect_styles(soup, url, session)

    # --- Remove noise ---
    for tag in soup.find_all(_REMOVE_TAGS):
        tag.decompose()

    # --- Find main content ---
    body_el = None
    for selector in _ARTICLE_SELECTORS:
        body_el = soup.select_one(selector)
        if body_el:
            break
    if body_el is None:
        body_el = soup.body or soup

    # --- Inline images as base64 so the file works offline ---
    _inline_images(body_el, url, session)

    body_html = str(body_el)
    domain = urlparse(url).netloc

    html = _HTML_TEMPLATE.format(
        title=_esc(title),
        url=url,
        domain=_esc(domain),
        styles=styles,
        body=body_html,
    )
    dest.write_text(html, encoding="utf-8")
    return title


def _collect_styles(soup, base_url: str, session: requests.Session) -> str:
    """Return a single <style> block containing all CSS from the page."""
    parts = []

    # Inline <style> tags
    for tag in soup.find_all("style"):
        css = tag.get_text()
        if css.strip():
            parts.append(css)

    # External <link rel="stylesheet"> files
    for link in soup.find_all("link", rel=lambda r: r and "stylesheet" in r):
        href = (link.get("href") or "").strip()
        if not href:
            continue
        abs_href = urljoin(base_url, href)
        try:
            r = session.get(abs_href, timeout=10)
            r.raise_for_status()
            if len(r.content) > _MAX_CSS_BYTES:
                continue  # skip enormous framework bundles
            parts.append(r.text)
        except Exception:
            pass

    if not parts:
        return ""
    combined = "\n".join(parts)
    return f"<style>{combined}</style>"


# data-* attributes that popular lazy-loaders (WordPress, Ghost, Medium, etc.)
# use to store the real image URL before JavaScript swaps it into src.
_LAZY_ATTRS = [
    "data-src", "data-lazy-src", "data-lazy", "data-original",
    "data-url", "data-full-url", "data-hi-res-src", "data-image",
]


def _best_src(img) -> str:
    """Return the most likely real image URL for an <img> tag."""
    for attr in _LAZY_ATTRS:
        val = (img.get(attr) or "").strip()
        if val and not val.startswith("data:"):
            return val
    return (img.get("src") or "").strip()


def _inline_images(soup_el, base_url: str, session: requests.Session) -> None:
    """Replace every <img> with a base64 data URI for offline viewing.
    Checks common lazy-load data attributes before falling back to src."""
    for img in soup_el.find_all("img"):
        src = _best_src(img)
        if not src or src.startswith("data:"):
            continue
        abs_src = urljoin(base_url, src)
        try:
            r = session.get(abs_src, timeout=10, stream=True)
            r.raise_for_status()
            content_type = r.headers.get("Content-Type", "").split(";")[0].strip()
            if not content_type.startswith("image/"):
                guessed, _ = mimetypes.guess_type(abs_src)
                content_type = guessed or "image/jpeg"
            data = base64.b64encode(r.content).decode("ascii")
            img["src"] = f"data:{content_type};base64,{data}"
        except Exception:
            img["src"] = ""
        # Remove srcset — those URLs would still be external
        if img.get("srcset"):
            del img["srcset"]


def _esc(text: str) -> str:
    return (
        text.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
    )
