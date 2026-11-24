import { forwardRef, useImperativeHandle, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { ClearCircleIcon, SearchIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { SearchProps } from './interface';
import './search.css';

/** Search box (Figma 2074:9531), 255×32. The clear button shows only while there is text. */
export const Search = forwardRef<HTMLInputElement, SearchProps>(function Search(
  {
    variant = 'outline',
    value,
    defaultValue,
    onChange,
    onSearch,
    onClear,
    onKeyDown,
    placeholder = '搜索任务 ID、名称或创建人',
    disabled = false,
    className,
    style,
    ...rest
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(defaultValue ?? '');
  const currentValue = isControlled ? value : innerValue;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInnerValue(e.target.value);
    onChange?.(e);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    // ignore Enter while an IME is composing (Chinese input)
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) onSearch?.(currentValue);
  };

  const handleClear = () => {
    const el = inputRef.current;
    if (!el) return;
    if (!isControlled) setInnerValue('');
    if (onChange) {
      const target = Object.create(el, { value: { value: '' } }) as HTMLInputElement;
      onChange({ target, currentTarget: target } as ChangeEvent<HTMLInputElement>);
    }
    onClear?.();
    el.focus();
  };

  return (
    <label
      className={cx(
        'm-search',
        variant === 'fill' && 'm-search--fill',
        currentValue !== '' && 'has-value',
        disabled && 'is-disabled',
        className,
      )}
      style={style}
    >
      <span className="m-search__icon">
        <SearchIcon />
      </span>
      <input
        ref={inputRef}
        className="m-search__input"
        placeholder={placeholder}
        disabled={disabled}
        value={currentValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        {...rest}
      />
      <button
        type="button"
        className="m-search__clear"
        aria-label="清除内容"
        tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleClear}
      >
        <ClearCircleIcon />
      </button>
    </label>
  );
});
