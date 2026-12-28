'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { BASE_PATH } from '@/config/site.config';
import { searchItems, type SearchItem } from '@/lib/search';

const optionId = (index: number) => `search-option-${index}`;

export function SearchDialog() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const results = searchItems(items ?? [], query);

  const open = useCallback(() => {
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    setFailed(false);
    fetch(`${BASE_PATH}/search-index.json`)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then(setItems)
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const choose = (item: SearchItem) => {
    dialog.current?.close();
    router.push(item.href);
  };

  const onInputKeyDown = (event: KeyboardEvent) => {
    if (results.length === 0) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = (selected + step + results.length) % results.length;
      setSelected(next);
      document.getElementById(optionId(next))?.scrollIntoView?.({ block: 'nearest' });
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      choose(results[selected]);
    }
  };

  return (
    <>
      <button type="button" onClick={open} className="pill my-2 shrink-0">
        Search <kbd className="ml-1 hidden text-xs text-gray-400 sm:inline">⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search the site"
        className="search-dialog"
        onClose={() => {
          setQuery('');
          setSelected(0);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="p-4">
          <input
            type="search"
            autoFocus
            role="combobox"
            aria-label="Search"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results.length > 0 ? optionId(selected) : undefined}
            placeholder="Driver, team, circuit, race or year"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={onInputKeyDown}
            className="w-full rounded-lg border border-white/20 bg-black p-3 text-lg text-white placeholder:text-gray-400 focus:border-accent focus:outline-none"
          />
          <ul id="search-results" role="listbox" aria-label="Results" className="search-results">
            {results.map((item, index) => (
              <li
                key={`${item.kind}-${item.title}`}
                id={optionId(index)}
                role="option"
                aria-selected={index === selected}
                className="search-option"
                onMouseMove={() => setSelected(index)}
                onClick={() => choose(item)}
              >
                <span>
                  <span className="block font-bold">{item.title}</span>
                  <span className="block text-sm text-gray-400">{item.detail}</span>
                </span>
                <span className="text-sm text-gray-400">{item.kind}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-gray-400" role="status">
            {failed && 'Search could not load. Check your connection and open it again.'}
            {!failed &&
              query.trim() &&
              items &&
              results.length === 0 &&
              `Nothing matches “${query.trim()}”. Try a surname, a country or a year.`}
            {!failed && !query.trim() && 'Try “Senna”, “Silverstone” or “1994”.'}
          </p>
        </div>
      </dialog>
    </>
  );
}
