import { useEffect } from 'react';

/** Sets the browser tab title for a page and restores the default on unmount. */
export default function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} - STUDYNOVA` : 'STUDYNOVA - Your Personal Intelligent Learning Universe';
    return () => {
      document.title = previous;
    };
  }, [title]);
}
