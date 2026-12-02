import React, { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

/**
 * Custom Burnt Sienna Editorial select control with full keyboard navigation,
 * ARIA listbox semantics, and a native <select> fallback in 2G Lite Mode.
 */
export default function ThemeSelect({
  label,
  ariaLabel,
  value,
  options,
  onChange,
  accent = false,
  compact = false,
  lite = false,
  prefixIcon = null,
  className = "",
}) {
  const uid = useId();
  const labelId = `${uid}-label`;
  const valueId = `${uid}-value`;
  const menuId = `${uid}-menu`;
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const selectedIdx = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const selected = options[selectedIdx] || options[0] || { value: "", label: "" };

  useEffect(() => {
    if (!open) return;
    setActiveIdx(selectedIdx);
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUp(spaceBelow < 240 && rect.top > spaceBelow);
    }
    const frame = requestAnimationFrame(() => {
      listRef.current?.focus({ preventScroll: true });
      const activeEl = listRef.current?.children?.[selectedIdx];
      activeEl?.scrollIntoView?.({ block: "nearest" });
    });
    function onPointerDown(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, selectedIdx]);

  function selectValue(nextVal) {
    setOpen(false);
    if (nextVal !== value) onChange(nextVal);
    requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true }));
  }

  function handleTriggerKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen(true);
    }
  }

  function handleListKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true }));
      return;
    }
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => {
        const next = Math.min(options.length - 1, i + 1);
        listRef.current?.children?.[next]?.scrollIntoView?.({ block: "nearest" });
        return next;
      });
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => {
        const next = Math.max(0, i - 1);
        listRef.current?.children?.[next]?.scrollIntoView?.({ block: "nearest" });
        return next;
      });
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      setActiveIdx(0);
      listRef.current?.children?.[0]?.scrollIntoView?.({ block: "nearest" });
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      const last = options.length - 1;
      setActiveIdx(last);
      listRef.current?.children?.[last]?.scrollIntoView?.({ block: "nearest" });
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const opt = options[activeIdx];
      if (opt) selectValue(opt.value);
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const ch = e.key.toLowerCase();
      const start = (activeIdx + 1) % options.length;
      const ordered = [...options.slice(start), ...options.slice(0, start)];
      const hit = ordered.find((o) => o.label.toLowerCase().startsWith(ch));
      if (hit) {
        const nextIdx = options.indexOf(hit);
        setActiveIdx(nextIdx);
        listRef.current?.children?.[nextIdx]?.scrollIntoView?.({ block: "nearest" });
      }
    }
  }

  if (lite) {
    return (
      <label className={`sp-select-field ${compact ? "is-compact" : ""} ${className}`}>
        {label && <span className="sp-select-label">{label}</span>}
        <select
          aria-label={label ? undefined : ariaLabel}
          className="sp-select-native"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`sp-select-field ${compact ? "is-compact" : ""} ${open ? "is-open" : ""} ${className}`}
    >
      {label && (
        <span id={labelId} className="sp-select-label">
          {label}
        </span>
      )}
      <div className="sp-select-wrap">
        <button
          ref={btnRef}
          type="button"
          className={`sp-select-btn${open ? " is-open" : ""}${accent ? " is-accent" : ""}${compact ? " is-compact" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={label ? `${labelId} ${valueId}` : undefined}
          aria-label={label ? undefined : `${ariaLabel}: ${selected.label}`}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={handleTriggerKeyDown}
        >
          <span className="sp-select-main">
            {prefixIcon && (
              <span className="sp-select-prefix" aria-hidden="true">
                {prefixIcon}
              </span>
            )}
            {accent && !compact && <span className="sp-select-dot" aria-hidden="true" />}
            <span id={valueId} className="sp-select-val">
              {selected.label}
            </span>
          </span>
          <span className="sp-select-chevron" aria-hidden="true">
            <ChevronDown size={15} strokeWidth={2.3} />
          </span>
        </button>

        {open && (
          <ul
            ref={listRef}
            id={menuId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : ariaLabel}
            aria-activedescendant={`${menuId}-opt-${activeIdx}`}
            className={`sp-select-menu${openUp ? " is-up" : ""}${compact ? " is-compact" : ""}`}
            onKeyDown={handleListKeyDown}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isActive = idx === activeIdx;
              return (
                <li
                  key={opt.value}
                  id={`${menuId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  className={`sp-select-option${isSelected ? " is-selected" : ""}${isActive ? " is-active" : ""}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => selectValue(opt.value)}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check size={15} className="sp-select-check" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
