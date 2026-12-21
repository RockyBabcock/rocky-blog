import type { ShikiTransformer } from 'shiki';

export const SHIKI_THEMES = { light: 'github-light', dark: 'catppuccin-mocha' } as const;

/** Keep small tokens legible on warm paper, highlighted lines and selected ranges. */
export const paperContrast: ShikiTransformer = {
  name: 'paper-contrast',
  preprocess(_, options) {
    options.colorReplacements = {
      ...options.colorReplacements,
      [SHIKI_THEMES.light]: {
        '#d73a49': '#ad293d',
        '#22863a': '#15672f',
        '#6a737d': '#4a5965',
        '#e36209': '#944108',
        '#005cc5': '#004f9e',
      },
    };
  },
};
