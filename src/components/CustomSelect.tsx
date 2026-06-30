import clsx from "clsx";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type SelectOption<TValue extends string> = {
  value: TValue;
  label: string;
  tone?: "neutral" | "info" | "screening" | "progress" | "success" | "danger";
};

type CustomSelectProps<TValue extends string> = {
  label: string;
  value: TValue;
  options: SelectOption<TValue>[];
  onChange: (value: TValue) => void;
  disabled?: boolean;
  placeholder?: string;
  emptyMessage?: string;
};

export const CustomSelect = <TValue extends string>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  placeholder = "Select",
  emptyMessage = "No options available"
}: CustomSelectProps<TValue>) => {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <div className="custom-select" ref={containerRef}>
      <button
        type="button"
        className="custom-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        disabled={disabled}
        onClick={() => {
          setIsOpen((current) => !current);
        }}
      >
        <span
          className={clsx("custom-select__value", {
            "custom-select__value--placeholder": !selectedOption
          })}
        >
          {selectedOption?.tone ? <span className={`status-dot status-dot--${selectedOption.tone}`} /> : null}
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDown aria-hidden="true" size={18} />
      </button>

      {isOpen ? (
        <div className="custom-select__menu" id={listboxId} role="listbox" aria-label={label}>
          {options.length ? (
            options.map((option) => {
            const isSelected = option.value === value;

            return (
              <button
                type="button"
                className={clsx("custom-select__option", {
                  "custom-select__option--selected": isSelected
                })}
                role="option"
                aria-selected={isSelected}
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                <span>
                  {option.tone ? <span className={`status-dot status-dot--${option.tone}`} /> : null}
                  {option.label}
                </span>
                {isSelected ? <Check aria-hidden="true" size={16} /> : null}
              </button>
            );
            })
          ) : (
            <div className="custom-select__empty">{emptyMessage}</div>
          )}
        </div>
      ) : null}
    </div>
  );
};
