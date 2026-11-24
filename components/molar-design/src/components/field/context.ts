import { createContext, useContext } from 'react';
import type { FieldType } from './interface';

/**
 * Field → Input link. A control inside `<Field type="login">` renders as Fill with
 * 12px text (Figma Form "Log in"); inside `type="regular"` it stays Outline.
 * An explicit `variant` on the Input always wins.
 */
export interface FieldContextValue {
  type: FieldType;
  controlId?: string;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}
