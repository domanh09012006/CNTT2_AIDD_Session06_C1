import {useRef} from 'react';
import {formatDateVN} from './dateUtils.js';

export default function DatePicker({
  value,
  onChange,
  prefix = '',
  id,
  name,
  className = '',
  ariaLabel = 'Chọn ngày',
  showIcon = false,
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
      {showIcon && (
        <svg
          className="date-picker-icon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      )}
      <input
        ref={inputRef}
        id={id}
        name={name || id}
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
