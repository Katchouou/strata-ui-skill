import { createContext } from 'react';

/**
 * Default for `MenuProps.dark` inside a panel whose color would merge with a #242628 menu.
 * Dialog provides `true`, so a Select or Dropdown in a dialog opens the dark Regular menu.
 */
export const DarkMenuContext = createContext(false);
