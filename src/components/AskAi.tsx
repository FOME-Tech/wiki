import { useDoc } from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useEffect, useRef, useState } from 'react';
import styles from './AskAi.module.css';

const buildPrompt = (siteUrl: string, markdownUrl: string) => `\
I have a question about FOME, an open source engine ECU. Read this FOME wiki page first: ${markdownUrl}
If the answer isn't there, find the right page in the index: ${siteUrl}/llms.txt

Rules:
- Answer only from the FOME wiki, and link the pages you used.
- If the wiki doesn't cover it, or you can't open a page, say so. Don't guess.
- Never make up settings or tuning values. Repeat any warnings about engine or hardware damage.
- If there is no question below, ask me what I want to know.

My question: `;

type CopyItem = 'prompt' | 'page';

/** Menu that opens the current page in the reader's own AI assistant. */
export default function AskAi() {
  const { siteConfig } = useDocusaurusContext();
  const { permalink } = useDoc().metadata;
  const container = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [copyResult, setCopyResult] = useState<{ item: CopyItem; ok: boolean } | null>(null);

  // Written by docusaurus-plugin-llms, so these files only exist in a production build.
  // It names the home page after the docs folder.
  const markdownPath = permalink === '/' ? '/docs.md' : `${permalink.replace(/\/$/, '')}.md`;
  const prompt = buildPrompt(siteConfig.url, `${siteConfig.url}${markdownPath}`);
  const encodedPrompt = encodeURIComponent(prompt);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setCopyResult(null);

    const onPointerDown = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        container.current?.querySelector('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const getPage = async () => {
    const response = await fetch(markdownPath);
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error(`No Markdown file at ${markdownPath}`);
    }
    return `Source: ${siteConfig.url}${permalink}\n\n${await response.text()}`;
  };

  const copy = async (item: CopyItem) => {
    try {
      await navigator.clipboard.writeText(item === 'prompt' ? prompt : await getPage());
      setCopyResult({ item, ok: true });
    } catch {
      setCopyResult({ item, ok: false });
    }
  };

  const renderCopyButton = (item: CopyItem, label: string) => (
    <button type="button" className={styles.item} onClick={() => copy(item)} aria-live="polite">
      {copyResult?.item === item ? (copyResult.ok ? 'Copied' : "Couldn't copy") : label}
    </button>
  );

  return (
    <div ref={container} className={styles.container}>
      <button
        type="button"
        className="button button--secondary button--sm"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M10 3l2.2 6.8L19 12l-6.8 2.2L10 21l-2.2-6.8L1 12l6.8-2.2z" />
          <path d="M19 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
        </svg>
        Ask AI <span aria-hidden="true">▾</span>
      </button>
      {isOpen && (
        <div className={styles.menu}>
          {renderCopyButton('prompt', 'Copy prompt')}
          <a
            className={styles.item}
            href={`https://chatgpt.com/?q=${encodedPrompt}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in ChatGPT
          </a>
          <a
            className={styles.item}
            href={`https://claude.ai/new?q=${encodedPrompt}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in Claude
          </a>
          {renderCopyButton('page', 'Copy page as Markdown')}
          <p className={styles.note}>
            Uses your own AI account. AI can be wrong, so check its answers against the wiki.
          </p>
        </div>
      )}
    </div>
  );
}
