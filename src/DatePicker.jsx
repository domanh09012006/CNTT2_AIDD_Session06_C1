import {useRef} from 'react';
import {formatDateVN} from './dateUtils.js';

export default function DatePicker({
  value,
  onChange,
  prefix = '',
  id,
  className = '',
  ariaLabel = 'Chọn ngày',
}) {
  const inputRef = useRef(null);

  const openPicker = () => {
    const input = inputRef.current;
    if (!input) return;
    try {
      if (typeof input.showPicker === 'function') {
        input.showPicker();
      } else {
        input.focus();
      }
    } catch {
      input.focus();
    }
  };

  return (
    <span className={`date-picker ${className}`.trim()} onClick={openPicker}>
      <span className="date-picker-text">
        {prefix}
        {formatDateVN(value)}
      </span>
      <input
        ref={inputRef}
        id={id}
        type="date"
        value={value}
        aria-label={ariaLabel}
        className="date-picker-native"
        onClick={openPicker}
        onChange={(event) => {
          if (event.target.value) {
            onChange(event.target.value);
          }
        }}
      />
    </span>
  );
}
