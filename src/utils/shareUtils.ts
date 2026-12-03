export type ShareOutcome = 'shared' | 'copied' | 'cancelled';

export function buildRootShareUrl(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

export function buildProjectShareUrl(projectId: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('app', projectId);
  return url.toString();
}

export async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

/**
 * Mobile-first share helper: uses OS native Web Share Sheet when available
 * and falls back cleanly to clipboard copy on desktop / unsupported browsers.
 */
export async function shareLinkWithFallback(params: {
  title: string;
  text: string;
  url: string;
}): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
        url: params.url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall back to clipboard if navigator.share rejects (e.g. iframe / desktop restriction)
    }
  }

  await copyToClipboard(params.url);
  return 'copied';
}
