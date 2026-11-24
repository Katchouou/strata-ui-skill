import { Fragment, forwardRef, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { CheckboxCheckedIcon, CheckboxEmptyIcon, ClipboardIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Input } from '../input';
import type { Question, QuestionType, QuestionnaireProps, QuestionnaireValue } from './interface';
import './questionnaire.css';

const TYPE_LABEL: Record<QuestionType, string> = { single: '单选', multiple: '多选', text: '填空' };

const picked = (answer: QuestionnaireValue[string], option: string) =>
  Array.isArray(answer) ? answer.includes(option) : answer === option;

// Drop answers of children whose trigger is no longer picked (and of everything under them).
function prune(questions: Question[], value: QuestionnaireValue): QuestionnaireValue {
  const next = { ...value };
  const clear = (qs: Question[]) =>
    qs.forEach((q) => {
      delete next[q.key];
      clear(q.children ?? []);
    });
  const walk = (qs: Question[]) =>
    qs.forEach((q) => {
      (q.children ?? []).forEach((c) => {
        if (c.trigger !== undefined && !picked(next[q.key], c.trigger)) {
          delete next[c.key];
          clear(c.children ?? []);
        } else walk([c]);
      });
    });
  walk(questions);
  return next;
}

/**
 * Tool Questionnaire (Figma 2195:27562 Preview / 2195:27877 Edit): header + question cards.
 * Edit shows the 单选 / 多选 / 填空 pill and selects a card on click; Preview answers the questions
 * and reveals child questions (Q1.1 …) when their trigger option is picked.
 */
export const Questionnaire = forwardRef<HTMLDivElement, QuestionnaireProps>(function Questionnaire(
  {
    name,
    showName = true,
    questions,
    mode = 'edit',
    selectedKey,
    defaultSelectedKey = null,
    onSelect,
    value,
    defaultValue = {},
    onChange,
    showAllChildren = false,
    textPlaceholder = '请输入',
    className,
    ...rest
  },
  ref,
) {
  const uid = useId();
  const edit = mode === 'edit';

  const selControlled = selectedKey !== undefined;
  const [innerSel, setInnerSel] = useState<string | null>(defaultSelectedKey);
  const selected = selControlled ? selectedKey : innerSel;

  const valControlled = value !== undefined;
  const [innerVal, setInnerVal] = useState<QuestionnaireValue>(defaultValue);
  const answers = valControlled ? value : innerVal;

  const select = (key: string) => {
    if (!selControlled) setInnerSel(key);
    onSelect?.(key);
  };

  const answer = (key: string, v: string | string[] | undefined) => {
    const next = prune(questions, { ...answers, [key]: v });
    if (!valControlled) setInnerVal(next);
    onChange?.(next);
  };

  const cardKeys = (key: string) =>
    edit
      ? {
          tabIndex: 0,
          onClick: () => select(key),
          onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
            if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
            e.preventDefault();
            select(key);
          },
        }
      : {};

  const renderBody = (q: Question) => {
    const type = q.type ?? 'single';
    const title = <span className="m-toolq__qtitle">{q.title ?? '未命名问题'}</span>;

    if (q.cells) {
      return (
        <div className="m-toolq__childsec">
          {title}
          <div className="m-toolq__childgrid">
            {q.cells.map((c, i) => (
              <div key={i} className="m-toolq__childcell">
                {typeof c === 'string' ? <span className="m-toolq__childcell-label">{c}</span> : c}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (type === 'text') {
      const v = answers[q.key];
      return (
        <>
          {title}
          <Input
            size="small"
            placeholder={textPlaceholder}
            readOnly={edit}
            tabIndex={edit ? -1 : undefined}
            value={edit ? '' : typeof v === 'string' ? v : ''}
            onChange={edit ? undefined : (e) => answer(q.key, e.target.value || undefined)}
          />
        </>
      );
    }

    const multiple = type === 'multiple';
    const current = answers[q.key];
    return (
      <>
        {title}
        <div className="m-toolq__opts" role={edit ? undefined : multiple ? 'group' : 'radiogroup'}>
          {(q.options ?? []).map((o) => {
            if (edit) {
              return (
                <div key={o.key} className="m-toolq__opt">
                  <span className="m-toolq__opt-box">
                    <CheckboxEmptyIcon />
                  </span>
                  <span className="m-toolq__opt-text">{o.label}</span>
                </div>
              );
            }
            const on = picked(current, o.key);
            const toggle = () => {
              if (!multiple) return answer(q.key, o.key);
              const list = Array.isArray(current) ? current : [];
              const next = on ? list.filter((k) => k !== o.key) : [...list, o.key];
              answer(q.key, next.length ? next : undefined);
            };
            return (
              <label key={o.key} className={cx('m-toolq__opt', on && 'is-checked')}>
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={`${uid}-${q.key}`}
                  value={o.key}
                  checked={on}
                  onChange={toggle}
                />
                <span className="m-toolq__opt-box">{on ? <CheckboxCheckedIcon /> : <CheckboxEmptyIcon />}</span>
                <span className="m-toolq__opt-text">{o.label}</span>
              </label>
            );
          })}
        </div>
      </>
    );
  };

  const renderQuestion = (q: Question, no: string, parent?: { q: Question; no: string }): ReactNode => {
    let desc = q.description;
    if (desc === undefined && parent && q.trigger !== undefined) {
      const opt = parent.q.options?.find((o) => o.key === q.trigger);
      desc = (
        <>
          由Q{parent.no}选择「{opt?.label ?? q.trigger}」触发
        </>
      );
    }
    const kids = (q.children ?? []).filter(
      (c) => edit || showAllChildren || c.trigger === undefined || picked(answers[q.key], c.trigger),
    );
    return (
      <Fragment key={q.key}>
        <div className={cx('m-toolq__card', edit && selected === q.key && 'is-select')} {...cardKeys(q.key)}>
          <div className="m-toolq__qrow">
            <span className="m-toolq__qlabel">Q{no}</span>
            {desc !== undefined && <span className="m-toolq__qdesc">{desc}</span>}
            {edit && !q.cells && <span className="m-toolq__pill">{TYPE_LABEL[q.type ?? 'single']}</span>}
          </div>
          {renderBody(q)}
        </div>
        {kids.length > 0 && (
          <div className={cx('m-toolq__childwrap', !edit && 'm-toolq__childwrap--indent')}>
            {kids.map((c) => renderQuestion(c, `${no}.${(q.children ?? []).indexOf(c) + 1}`, { q, no }))}
          </div>
        )}
      </Fragment>
    );
  };

  return (
    <div
      ref={ref}
      className={cx('m-toolq', `m-toolq--${mode}`, !showName && 'm-toolq--noname', className)}
      aria-label={!showName && typeof name === 'string' ? name : undefined}
      {...rest}
    >
      {showName && (
        <div className="m-toolq__header">
          <span className="m-toolq__hicon">
            <ClipboardIcon />
          </span>
          <span className="m-toolq__hname">{name}</span>
        </div>
      )}
      <div className="m-toolq__body">{questions.map((q, i) => renderQuestion(q, String(i + 1)))}</div>
    </div>
  );
});
