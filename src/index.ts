import type { StarlightPlugin } from '@astrojs/starlight/types';

export interface CopyInlineCodeConfig {
  /**
   * Show copy button on hover only
   * @default true
   */
  showOnHover?: boolean;
  /**
   * Tooltip text when hovering the copy button
   * @default 'Copy'
   */
  copyLabel?: string;
  /**
   * Tooltip text after successful copy
   * @default 'Copied!'
   */
  copiedLabel?: string;
  /**
   * CSS selector for inline code elements to target
   * @default ':not(pre) > code'
   */
  selector?: string;
}

const defaultConfig: Required<CopyInlineCodeConfig> = {
  showOnHover: true,
  copyLabel: 'Copy',
  copiedLabel: 'Copied!',
  selector: ':not(pre) > code',
};

export default function starlightCopyInlineCode(
  userConfig: CopyInlineCodeConfig = {}
): StarlightPlugin {
  const config: Required<CopyInlineCodeConfig> = {
    ...defaultConfig,
    ...userConfig,
  };

  return {
    name: 'starlight-copy-inline-code',
    hooks: {
      setup({ addIntegration, config: starlightConfig, logger }) {
        logger.info('Setting up starlight-copy-inline-code plugin');

        addIntegration({
          name: 'starlight-copy-inline-code-integration',
          hooks: {
            'astro:config:setup': ({ injectScript }) => {
              // Inject the copy functionality script
              injectScript(
                'page',
                `
                (function() {
                  const config = ${JSON.stringify(config)};

                  function initCopyButtons() {
                    const codeElements = document.querySelectorAll(config.selector);

                    codeElements.forEach((code) => {
                      if (code.parentElement?.classList.contains('copy-inline-wrapper')) return;

                      const wrapper = document.createElement('span');
                      wrapper.className = 'copy-inline-wrapper';

                      const button = document.createElement('button');
                      button.className = 'copy-inline-btn';
                      button.setAttribute('aria-label', config.copyLabel);
                      button.setAttribute('title', config.copyLabel);
                      const copyIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
                      const checkIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

                      button.innerHTML = copyIcon;

                      button.addEventListener('click', async (e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        const text = code.textContent || '';

                        try {
                          await navigator.clipboard.writeText(text);
                          button.classList.add('copied');
                          button.innerHTML = checkIcon;
                          button.setAttribute('title', config.copiedLabel);

                          setTimeout(() => {
                            button.classList.remove('copied');
                            button.innerHTML = copyIcon;
                            button.setAttribute('title', config.copyLabel);
                          }, 2000);
                        } catch (err) {
                          console.error('Failed to copy:', err);
                        }
                      });

                      code.parentNode?.insertBefore(wrapper, code);
                      wrapper.appendChild(code);
                      wrapper.appendChild(button);
                    });
                  }

                  // Run on initial load
                  if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', initCopyButtons);
                  } else {
                    initCopyButtons();
                  }

                  // Re-run on Astro page transitions
                  document.addEventListener('astro:page-load', initCopyButtons);
                })();
                `
              );

              // Inject styles
              injectScript(
                'page',
                `
                (function() {
                  const style = document.createElement('style');
                  style.textContent = \`
                    .copy-inline-wrapper {
                      position: relative;
                      display: inline-flex;
                      align-items: center;
                      gap: 0.25rem;
                    }

                    .copy-inline-btn {
                      display: inline-flex;
                      align-items: center;
                      justify-content: center;
                      padding: 0.125rem;
                      border: none;
                      background: transparent;
                      color: var(--sl-color-gray-4);
                      cursor: pointer;
                      opacity: ${config.showOnHover ? '0' : '0.6'};
                      transition: opacity 0.2s, color 0.2s;
                      border-radius: 0.25rem;
                      vertical-align: middle;
                    }

                    .copy-inline-wrapper:hover .copy-inline-btn,
                    .copy-inline-btn:focus {
                      opacity: 1;
                    }

                    .copy-inline-btn:hover {
                      color: var(--sl-color-white);
                      background: var(--sl-color-gray-5);
                    }

                    .copy-inline-btn.copied {
                      color: var(--sl-color-green);
                    }

                    .copy-inline-btn svg {
                      pointer-events: none;
                    }
                  \`;
                  document.head.appendChild(style);
                })();
                `
              );
            },
          },
        });
      },
    },
  };
}
