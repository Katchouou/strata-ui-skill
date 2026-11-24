import type { HTMLAttributes, ReactNode } from 'react';

/** 单选 / 多选 / 填空. Edit mode shows it as the pill next to the number. */
export type QuestionType = 'single' | 'multiple' | 'text';

export interface QuestionOption {
  key: string;
  label: ReactNode;
}

export interface Question {
  /** Unique across the whole tree (answers and selection use it). */
  key: string;
  /** Default `'未命名问题'`. */
  title?: ReactNode;
  /** Default `'single'`. */
  type?: QuestionType;
  /** Choices for `single` / `multiple`. */
  options?: QuestionOption[];
  /**
   * Show two 160px-high side-by-side cells under the title instead of options
   * (Figma child block: Markdown源码 / Markdown示例). A string is drawn in the #8894AE label style.
   */
  cells?: ReactNode[];
  /** Child questions (Q1.1, Q1.2 …), shown right after this question. */
  children?: Question[];
  /** On a child: key of the parent's option that reveals it. Without it the child is always shown. */
  trigger?: string;
  /** Grey note after the number. Children default to `由Q1选择「<option label>」触发`. */
  description?: ReactNode;
}

/** Answers by question key: `single` / `text` → string, `multiple` → string[]. */
export type QuestionnaireValue = Record<string, string | string[] | undefined>;

export interface QuestionnaireProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'onSelect'> {
  /** Header text, e.g. `'questionnaire_1'`. */
  name: ReactNode;
  /** 展示标题: show the name row (header). Default `true`. */
  showName?: boolean;
  questions: Question[];
  /**
   * `'edit'` (default): type pill, every child shown without indent, click a card to select it.
   * `'preview'`: no pill, options can be checked, children appear when their trigger is picked, indented 24px.
   */
  mode?: 'edit' | 'preview';

  /** Edit: selected question (#51A2FF border). Controlled. */
  selectedKey?: string | null;
  /** Edit: initial selected question. Uncontrolled. */
  defaultSelectedKey?: string | null;
  /** Edit: fired when a card is clicked. */
  onSelect?: (key: string) => void;

  /** Preview: answers. Controlled. */
  value?: QuestionnaireValue;
  /** Preview: initial answers. Uncontrolled. */
  defaultValue?: QuestionnaireValue;
  /** Preview: fired on every answer change. Answers of children that get hidden are removed. */
  onChange?: (value: QuestionnaireValue) => void;
  /** Preview: show every child even when its trigger option is not picked. Default `false`. */
  showAllChildren?: boolean;
  /** Placeholder of the 填空 input. Default `'请输入'`. */
  textPlaceholder?: string;
}
