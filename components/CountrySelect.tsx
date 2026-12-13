"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type CountrySelectProps = {
  countries: string[];
  selectedCountry?: string;
};

export default function CountrySelect({ countries, selectedCountry }: CountrySelectProps) {
  const options = [
    { value: "", label: "Tous les pays" },
    ...countries.map((country) => ({ value: country, label: country })),
  ];
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === (selectedCountry ?? "")),
  );

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const id = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      listRef.current
        ?.querySelector(`[data-index="${activeIndex}"]`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [isOpen, activeIndex]);

  function openList() {
    setActiveIndex(selectedIndex);
    setIsOpen(true);
  }

  function choose(index: number) {
    setIsOpen(false);
    buttonRef.current?.focus();

    if (index === selectedIndex || !inputRef.current) {
      return;
    }

    inputRef.current.value = options[index].value;
    inputRef.current.form?.requestSubmit();
  }

  function findByLetter(letter: string): number {
    const lower = letter.toLocaleLowerCase("fr");
    for (let step = 1; step <= options.length; step++) {
      const index = (activeIndex + step) % options.length;
      if (options[index].label.toLocaleLowerCase("fr").startsWith(lower)) {
        return index;
      }
    }
    return activeIndex;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const lastIndex = options.length - 1;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (isOpen) {
          setActiveIndex((index) => Math.min(index + 1, lastIndex));
        } else {
          openList();
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        if (isOpen) {
          setActiveIndex((index) => Math.max(index - 1, 0));
        } else {
          openList();
        }
        break;
      case "Home":
        if (isOpen) {
          event.preventDefault();
          setActiveIndex(0);
        }
        break;
      case "End":
        if (isOpen) {
          event.preventDefault();
          setActiveIndex(lastIndex);
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (isOpen) {
          choose(activeIndex);
        } else {
          openList();
        }
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          setIsOpen(false);
        }
        break;
      case "Tab":
        setIsOpen(false);
        break;
      default:
        if (event.key.length === 1 && event.key.trim() !== "") {
          if (!isOpen) {
            setIsOpen(true);
          }
          setActiveIndex(findByLetter(event.key));
        }
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <span id={`${id}-label`} className="sr-only">
        Pays
      </span>
      <input ref={inputRef} type="hidden" name="pays" defaultValue={selectedCountry ?? ""} />

      <button
        ref={buttonRef}
        id={`${id}-button`}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-button`}
        aria-activedescendant={isOpen ? `${id}-option-${activeIndex}` : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className="flex h-12 min-w-44 cursor-pointer items-center justify-between gap-3 rounded-full bg-white pr-4 pl-5 text-[13px] text-ink transition-shadow hover:shadow-[0_0_0_1px_rgb(20_33_61/0.08)]"
      >
        <span>{options[selectedIndex].label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={`size-3 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {isOpen && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          tabIndex={-1}
          className="absolute top-full left-0 z-20 mt-2 max-h-80 w-64 animate-dropdown-in overflow-y-auto rounded-2xl bg-white p-1.5 shadow-[0_0_0_1px_rgb(20_33_61/0.06),0_16px_40px_rgb(20_33_61/0.14)] [scrollbar-color:rgb(20_33_61/0.2)_transparent] [scrollbar-width:thin] md:right-0 md:left-auto"
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex;
            const isActive = index === activeIndex;

            return (
              <li
                key={option.value || "all"}
                id={`${id}-option-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(index)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13px] ${
                  isActive ? "bg-brand-soft" : ""
                } ${isSelected ? "font-semibold text-brand-deep" : "text-ink"} ${
                  index === 0 ? "mb-1 rounded-b-none border-b border-ink/10" : ""
                }`}
              >
                {option.label}
                {isSelected && (
                  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 text-brand">
                    <path d="M2 6.5 4.75 9 10 3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
