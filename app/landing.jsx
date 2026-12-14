'use client';

import { useEffect, useRef } from 'react';

export default function Landing({ initialMarkup }) {
  const root = useRef(null);

  useEffect(() => {
    let pending = false;
    let mounted = false;
    let dispose = () => {};

    async function handleClick(event) {
      const trigger = event.target.closest?.('[data-action]');
      if (!trigger || !root.current?.contains(trigger)) return;

      event.preventDefault();
      if (pending || mounted) return;

      pending = true;
      const action = trigger.dataset.action;
      const originalLabel = trigger.innerHTML;
      trigger.disabled = true;
      trigger.setAttribute('aria-busy', 'true');
      trigger.textContent = document.documentElement.lang === 'en' ? 'Loading…' : 'Nag-load…';

      try {
        const { mount: mountApp } = await import('../lib/demo.mjs');
        if (!root.current) return;

        dispose = mountApp(root.current);
        mounted = true;
        const appTrigger = [...root.current.querySelectorAll('button[data-action]')]
          .find((button) => button.dataset.action === action);
        if (!appTrigger) throw new Error(`The app did not render the "${action}" action.`);
        appTrigger.click();
      } catch (error) {
        console.error('Unable to load the registration app.', error);
        const currentTrigger = [...(root.current?.querySelectorAll('button[data-action]') || [])]
          .find((button) => button.dataset.action === action);
        if (currentTrigger) {
          currentTrigger.disabled = false;
          currentTrigger.removeAttribute('aria-busy');
          currentTrigger.innerHTML = originalLabel;
        }
        const toast = root.current?.querySelector('#toast');
        const message = toast?.querySelector('.toast-message');
        if (toast && message) {
          toast.setAttribute('role', 'alert');
          message.textContent =
            document.documentElement.lang === 'en'
              ? 'The registration app could not load. Please try again.'
              : 'Wala na-load ang registration. Palihog sulayi pag-usab.';
          toast.classList.add('show');
        }
      } finally {
        pending = false;
      }
    }

    const node = root.current;
    node.addEventListener('click', handleClick);
    return () => {
      node.removeEventListener('click', handleClick);
      dispose();
    };
  }, []);

  return (
    <div
      ref={root}
      className="site"
      dangerouslySetInnerHTML={{ __html: initialMarkup }}
    />
  );
}
