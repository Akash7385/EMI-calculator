import { memo, useLayoutEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { formatIndianGrouping } from '../utils/formatters.js';

const getStepPrecision = (step) => {
  const stepText = String(step);
  const decimalIndex = stepText.indexOf('.');
  return decimalIndex === -1 ? 0 : stepText.length - decimalIndex - 1;
};

const caretIndexForNonCommaCount = (formattedValue, nonCommaCount) => {
  if (nonCommaCount <= 0) {
    return 0;
  }

  let seen = 0;
  for (let i = 0; i < formattedValue.length; i += 1) {
    if (formattedValue[i] !== ',') {
      seen += 1;
    }
    if (seen === nonCommaCount) {
      return i + 1;
    }
  }

  return formattedValue.length;
};

const LoanInputControl = ({
  id,
  fieldKey,
  label,
  icon: Icon,
  rawValue,
  sliderValue,
  min,
  max,
  step,
  prefix,
  suffix,
  inputMode = 'decimal',
  useIndianGrouping = false,
  helperText,
  error,
  minLabel,
  maxLabel,
  onTextChange,
  onSliderChange,
}) => {
  const inputRef = useRef(null);
  const pendingCaretRef = useRef(null);

  const sliderId = `${id}-slider`;
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;

  const displayValue = useIndianGrouping ? formatIndianGrouping(rawValue) : rawValue;

  useLayoutEffect(() => {
    if (!useIndianGrouping || pendingCaretRef.current === null || !inputRef.current) {
      return;
    }

    const targetNonCommaCount = pendingCaretRef.current;
    pendingCaretRef.current = null;

    if (document.activeElement === inputRef.current) {
      const nextCaret = caretIndexForNonCommaCount(displayValue, targetNonCommaCount);
      inputRef.current.setSelectionRange(nextCaret, nextCaret);
    }
  }, [displayValue, useIndianGrouping]);

  const describedBy =
    [helperText ? helperId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  const progress =
    max > min ? Math.min(100, Math.max(0, ((sliderValue - min) / (max - min)) * 100)) : 0;

  const handleTextChange = (event) => {
    const nextInputValue = event.target.value;

    if (!useIndianGrouping) {
      onTextChange(fieldKey, nextInputValue);
      return;
    }

    const caretPos = event.target.selectionStart ?? nextInputValue.length;
    const beforeCaret = nextInputValue.slice(0, caretPos);
    const nonCommaBeforeCaret = beforeCaret.replace(/,/g, '').length;

    const isGroupedNumericLike = /^-?[\d,]*(\.\d*)?$/.test(nextInputValue.trim());
    const nextRawValue = isGroupedNumericLike ? nextInputValue.replace(/,/g, '') : nextInputValue;

    pendingCaretRef.current = nonCommaBeforeCaret;
    onTextChange(fieldKey, nextRawValue);
  };

  const handleSliderChange = (event) => {
    onSliderChange(fieldKey, event.target.value);
  };

  const handleInputKeyDown = (event) => {
    // Allow Backspace/Delete immediately next to a formatting comma to remove the
    // adjacent digit rather than feeling stuck on a separator character.
    if (useIndianGrouping && inputRef.current) {
      const { selectionStart, selectionEnd } = inputRef.current;
      const hasCollapsedCaret = selectionStart !== null && selectionStart === selectionEnd;

      if (
        hasCollapsedCaret &&
        event.key === 'Backspace' &&
        selectionStart > 0 &&
        displayValue[selectionStart - 1] === ','
      ) {
        event.preventDefault();
        const removeIndex = selectionStart - 2;
        if (removeIndex >= 0) {
          const nextDisplay =
            displayValue.slice(0, removeIndex) + displayValue.slice(selectionStart);
          const nonCommaBeforeCaret = displayValue
            .slice(0, removeIndex)
            .replace(/,/g, '').length;
          pendingCaretRef.current = nonCommaBeforeCaret;
          onTextChange(fieldKey, nextDisplay.replace(/,/g, ''));
        }
        return;
      }

      if (
        hasCollapsedCaret &&
        event.key === 'Delete' &&
        selectionStart < displayValue.length &&
        displayValue[selectionStart] === ','
      ) {
        event.preventDefault();
        const removeIndex = selectionStart + 1;
        if (removeIndex < displayValue.length) {
          const nextDisplay =
            displayValue.slice(0, selectionStart) + displayValue.slice(removeIndex + 1);
          const nonCommaBeforeCaret = displayValue
            .slice(0, selectionStart)
            .replace(/,/g, '').length;
          pendingCaretRef.current = nonCommaBeforeCaret;
          onTextChange(fieldKey, nextDisplay.replace(/,/g, ''));
        }
        return;
      }
    }

    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
      return;
    }

    const trimmed = rawValue.trim();
    const current = trimmed === '' ? Number.NaN : Number(trimmed);
    if (!Number.isFinite(current)) {
      return;
    }

    event.preventDefault();
    const direction = event.key === 'ArrowUp' ? 1 : -1;
    const multiplier = event.shiftKey ? 10 : 1;
    const precision = getStepPrecision(step);
    const nextValue = Math.min(max, Math.max(min, current + direction * step * multiplier));
    const formattedNext =
      precision > 0 ? Number(nextValue.toFixed(precision)) : Math.round(nextValue);

    onSliderChange(fieldKey, String(formattedNext));
  };

  return (
    <div className={`cs-input-group ${error ? 'has-error' : ''}`}>
      <div className="cs-input-header">
        <label htmlFor={id} className="cs-input-label">
          {Icon && (
            <span className="cs-label-icon" aria-hidden="true">
              <Icon size={16} />
            </span>
          )}
          <span>{label}</span>
        </label>

        <div className={`cs-numeric-shell ${error ? 'is-invalid' : ''}`}>
          {prefix && (
            <span className="cs-input-affix cs-input-prefix" aria-hidden="true">
              {prefix}
            </span>
          )}
          <input
            ref={inputRef}
            id={id}
            name={fieldKey}
            type="text"
            inputMode={inputMode}
            autoComplete="off"
            value={displayValue}
            onChange={handleTextChange}
            onKeyDown={handleInputKeyDown}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className="cs-numeric-input"
          />
          {suffix && (
            <span className="cs-input-affix cs-input-suffix" aria-hidden="true">
              {suffix}
            </span>
          )}
        </div>
      </div>

      {helperText && (
        <p id={helperId} className="cs-helper-text">
          {helperText}
        </p>
      )}

      <div className="cs-slider-wrap">
        <label htmlFor={sliderId} className="visually-hidden">
          {label} range slider
        </label>
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={sliderValue}
          onChange={handleSliderChange}
          aria-describedby={helperText ? helperId : undefined}
          className="cs-range-slider"
          style={{ '--slider-progress': `${progress}%` }}
        />
        <div className="cs-slider-bounds" aria-hidden="true">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      </div>

      {error && (
        <p id={errorId} role="alert" className="cs-error-text">
          <AlertCircle size={15} aria-hidden="true" className="flex-shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export default memo(LoanInputControl);
