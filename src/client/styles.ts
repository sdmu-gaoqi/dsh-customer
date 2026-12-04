export const styles = `
.customer-takeover {
  position: fixed;
  top: var(--dsh-frame-chrome-top, var(--dsh-frame-top-clearance, var(--dsh-windows-titlebar-height, 0px)));
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 900;
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  pointer-events: auto;
  -webkit-font-smoothing: antialiased;
  --customer-accent: var(--dsw-alias-button-info-fill);
  --customer-accent-soft: color-mix(in srgb, var(--customer-accent) 12%, transparent);
  --customer-accent-line: color-mix(in srgb, var(--customer-accent) 42%, transparent);
  --customer-surface: var(--dsw-alias-bg-layer-2);
  --customer-line: var(--dsw-alias-border-l1);
  --customer-line-strong: var(--dsw-alias-border-l2);
  --customer-shadow-1: 0 1px 2px color-mix(in srgb, var(--dsw-alias-bg-mask-2) 32%, transparent);
  --customer-shadow-2: 0 20px 44px color-mix(in srgb, var(--dsw-alias-bg-mask-3) 62%, transparent);
}

.customer-icon {
  width: 14px;
  height: 14px;
  flex: none;
  display: block;
}

.customer-takeover__top {
  flex: none;
  display: flex;
  align-items: center;
  gap: 14px;
  height: 52px;
  padding: 0 20px;
  border-bottom: 1px solid var(--customer-line);
  background: var(--dsw-alias-bg-base);
  box-sizing: border-box;
}

.customer-takeover__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.customer-takeover__title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.2px;
  white-space: nowrap;
}

.customer-takeover__count {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--customer-accent-soft);
  color: var(--customer-accent);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.customer-takeover__actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.customer-button.customer-takeover__settings,
.customer-button.customer-takeover__close {
  width: 30px;
  height: 30px;
  padding: 0;
  border-radius: 8px;
  color: var(--dsw-alias-label-tertiary);
}

.customer-takeover__settings:hover,
.customer-takeover__close:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.customer-takeover__settings-icon,
.customer-takeover__close-icon {
  width: 14px;
  height: 14px;
}

.customer-takeover__badge {
  display: inline-flex;
  align-items: center;
  height: 22px;
  max-width: 420px;
  padding: 0 10px;
  border: 1px solid var(--customer-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-takeover__badge--warn {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  color: var(--dsw-alias-state-warn-label);
}

.customer-takeover__settings {
  color: var(--dsw-alias-label-secondary);
}

.customer-takeover__settings-icon {
  width: 14px;
  height: 14px;
}

.customer-takeover__body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.customer-takeover__main {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  padding: 20px 24px 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background:
    radial-gradient(760px 220px at 10% -30%, color-mix(in srgb, var(--customer-accent) 10%, transparent), transparent 70%),
    var(--dsw-alias-bg-base);
  box-sizing: border-box;
}

.customer-rail {
  width: 216px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 16px 12px 12px;
  border-right: 1px solid var(--customer-line);
  background: var(--dsw-alias-bg-layer-1);
  box-sizing: border-box;
  overflow: auto;
}

.customer-rail__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0 10px 8px;
}

.customer-rail__label {
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  letter-spacing: 0.8px;
}

.customer-rail__label--gap {
  margin: 18px 10px 8px;
}

.customer-rail__total {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-skeleton);
  color: var(--dsw-alias-label-caption);
  font-size: 10px;
}

.customer-rail__row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 34px 0 12px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease;
}

.customer-rail__item {
  position: relative;
}

.customer-rail__more {
  position: absolute;
  top: 50%;
  right: 6px;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-caption);
  font-family: inherit;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 120ms ease, background 120ms ease, color 120ms ease;
}

.customer-rail__item:hover .customer-rail__more,
.customer-rail__item:focus-within .customer-rail__more,
.customer-rail__item--open .customer-rail__more {
  opacity: 1;
}

.customer-rail__more:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.customer-rail__menu {
  position: fixed;
  z-index: 55;
  width: 168px;
  padding: 5px;
  border: 1px solid var(--customer-line-strong);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  box-shadow: var(--customer-shadow-2);
  box-sizing: border-box;
}

.customer-rail__menu-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 7px 9px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}

.customer-rail__menu-item:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.customer-rail__menu-item--danger {
  color: var(--dsw-alias-state-error-primary);
}

.customer-rail__menu-item--danger:hover {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
}

.customer-rail__row::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 14px;
  border-radius: 0 3px 3px 0;
  background: transparent;
}

.customer-rail__row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.customer-rail__row--active {
  background: var(--customer-accent-soft);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}

.customer-rail__row--active::before {
  background: var(--customer-accent);
}

.customer-rail__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-rail__count {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-skeleton);
  color: var(--dsw-alias-label-caption);
  font-size: 10.5px;
  font-weight: 500;
}

.customer-rail__empty {
  padding: 8px 10px;
  color: var(--dsw-alias-label-caption);
  font-size: 11.5px;
  line-height: 1.7;
}

.customer-rail__today {
  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 32%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  color: var(--dsw-alias-state-warn-label);
  font-family: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, background 120ms ease;
}

.customer-rail__today:hover {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 60%, transparent);
}

.customer-rail__today--active {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 72%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent);
}

.customer-rail__today-title {
  font-weight: 600;
}

.customer-rail__today-hint {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
}

.customer-rail__today--renew {
  border-color: color-mix(in srgb, var(--dsw-alias-button-info-fill) 32%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-button-info-fill) 8%, transparent);
  color: var(--dsw-alias-button-info-fill);
}

.customer-rail__today--renew:hover {
  border-color: color-mix(in srgb, var(--dsw-alias-button-info-fill) 60%, transparent);
}

.customer-rail__today--renew.customer-rail__today--active {
  border-color: color-mix(in srgb, var(--dsw-alias-button-info-fill) 72%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-button-info-fill) 16%, transparent);
}

.customer-rail__foot {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 12px 10px 2px;
  border-top: 1px dashed var(--customer-line-strong);
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  line-height: 1.6;
}

.customer-rail__foot-head {
  display: flex;
  align-items: center;
  gap: 6px;
}

.customer-rail__foot-icon {
  width: 12px;
  height: 12px;
  color: var(--dsw-alias-label-caption);
}

.customer-rail__path {
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  line-height: 1.55;
  word-break: break-all;
}

.customer-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1;
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease, border-color 120ms ease, box-shadow 120ms ease;
}

.customer-button:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.customer-button--primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-inverted);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-button-primary-fill) 42%, transparent);
}

.customer-button--primary:hover {
  background: var(--dsw-alias-button-primary-hover);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--dsw-alias-button-primary-fill) 32%, transparent);
}

.customer-button--outline {
  border-color: var(--customer-line-strong);
  background: var(--dsw-alias-bg-base);
}

.customer-button--outline:hover {
  border-color: var(--customer-accent-line);
  color: var(--customer-accent);
  background: var(--dsw-alias-bg-base);
}

.customer-button--ghost {
  color: var(--dsw-alias-label-secondary);
}

.customer-button--danger {
  color: var(--dsw-alias-state-error-primary);
}

.customer-button--danger:hover {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
}

.customer-button--small {
  height: 28px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 12px;
}

.customer-button[disabled] {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}

.customer-button:focus-visible,
.customer-model__trigger:focus-visible,
.customer-rail__row:focus-visible,
.customer-rail__today:focus-visible,
.customer-search__example:focus-visible,
.customer-quick__item:focus-visible,
.customer-drawer__copylink:focus-visible {
  outline: 2px solid var(--customer-accent-line);
  outline-offset: 2px;
}

.customer-search {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px 14px;
  border: 1px solid var(--customer-line);
  border-radius: 18px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--customer-accent) 6%, transparent), transparent 62%),
    var(--customer-surface);
  box-shadow: var(--customer-shadow-1);
  box-sizing: border-box;
}

.customer-search__lead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.customer-search__lead-text {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  letter-spacing: 0.2px;
}

.customer-search__shortcut {
  flex: none;
  padding: 2px 7px;
  border: 1px solid var(--customer-line);
  border-radius: 6px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-caption);
  font-size: 10.5px;
  letter-spacing: 0.2px;
}

.customer-search__input {
  width: 100%;
  min-height: 54px;
  padding: 2px 0;
  resize: none;
  border: none;
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 16px;
  line-height: 1.55;
}

.customer-search__input::placeholder {
  color: var(--dsw-alias-label-dimmed);
}

.customer-search__examples {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: -2px;
}

.customer-search__examples-label {
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
}

.customer-search__example {
  height: 24px;
  padding: 0 10px;
  border: 1px dashed var(--customer-line-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-family: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: color 120ms ease, border-color 120ms ease, background 120ms ease;
}

.customer-search__example:hover {
  border-style: solid;
  border-color: var(--customer-accent-line);
  background: var(--customer-accent-soft);
  color: var(--customer-accent);
}

.customer-search__bar {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--customer-line);
}

.customer-search__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.customer-search__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  min-width: 0;
}

.customer-search__tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.customer-search__submit {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.customer-search__filter {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--customer-line);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  box-sizing: border-box;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.customer-search__filter:focus-within {
  border-color: var(--customer-accent-line);
  box-shadow: 0 0 0 3px var(--customer-accent-soft);
}

.customer-search__filter-label {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  white-space: nowrap;
}

.customer-search__filter-input {
  width: 96px;
  min-width: 54px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
}

.customer-search__filter-input--select {
  width: auto;
  cursor: pointer;
}

.customer-search__filter-input::placeholder {
  color: var(--dsw-alias-label-dimmed);
}

.customer-search__phase {
  max-width: 240px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-search__run {
  height: 34px;
  padding: 0 20px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.customer-search__run-icon {
  width: 14px;
  height: 14px;
}

.customer-search__stop {
  height: 34px;
  border-radius: 10px;
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  color: var(--dsw-alias-state-error-primary);
}

.customer-search__history {
  color: var(--dsw-alias-label-secondary);
}

.customer-search__history-icon {
  width: 13px;
  height: 13px;
}

.customer-model {
  position: relative;
}

.customer-model__trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 220px;
  min-width: 0;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--customer-line);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: color 120ms ease, border-color 120ms ease;
}

.customer-model__trigger:hover {
  border-color: var(--customer-accent-line);
  color: var(--customer-accent);
}

.customer-model__mark {
  color: var(--customer-accent);
}

.customer-model__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-model__caret {
  color: var(--dsw-alias-label-caption);
  font-size: 10px;
}

.customer-model__menu {
  position: absolute;
  z-index: 30;
  top: calc(100% + 6px);
  left: 0;
  width: 320px;
  max-width: calc(100vw - 48px);
  max-height: 320px;
  overflow: auto;
  padding: 6px;
  border: 1px solid var(--customer-line-strong);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
  box-shadow: var(--customer-shadow-2);
  box-sizing: border-box;
}

.customer-model__menu--history {
  left: 0;
  width: 300px;
}

.customer-model__search {
  width: 100%;
  height: 28px;
  margin-bottom: 4px;
  padding: 0 8px;
  border: 1px solid var(--customer-line);
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
  outline: none;
  box-sizing: border-box;
}

.customer-model__search:focus {
  border-color: var(--customer-accent-line);
}

.customer-model__group {
  position: sticky;
  top: -6px;
  z-index: 1;
  padding: 7px 8px 4px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
}

.customer-model__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 8px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}

.customer-model__item:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.customer-model__item--active {
  color: var(--customer-accent);
}

.customer-model__item-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-model__check {
  color: var(--customer-accent);
  font-size: 11px;
}

.customer-model__empty {
  padding: 12px 8px;
  color: var(--dsw-alias-label-caption);
  font-size: 12px;
}

.customer-searching {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 240px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
}

.customer-searching__dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--customer-accent);
  animation: customer-pulse 1s ease-in-out infinite;
}

.customer-search-error {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  box-sizing: border-box;
}

.customer-search-error__head {
  color: var(--dsw-alias-state-warn-label);
  font-size: 13px;
  font-weight: 600;
}

.customer-search-error__detail {
  max-height: 3.6em;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 1.6;
  word-break: break-all;
}

.customer-search-error__hint {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  line-height: 1.6;
}

.customer-search-error__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}

.customer-results {
  flex: none;
  display: flex;
  flex-direction: column;
  max-height: 46vh;
  border: 1px solid var(--customer-line);
  border-radius: 18px;
  background: var(--customer-surface);
  box-shadow: var(--customer-shadow-1);
  box-sizing: border-box;
  overflow: hidden;
}

.customer-results__head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--customer-line);
  background: color-mix(in srgb, var(--customer-accent) 5%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}

.customer-results__title {
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}

.customer-results__summary {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-caption);
}

.customer-results__count {
  color: var(--customer-accent);
  font-weight: 600;
}

.customer-results__enriching {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--customer-accent-soft);
  color: var(--customer-accent);
  font-size: 11px;
}

.customer-results__enriching-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  animation: customer-pulse 1s ease-in-out infinite;
}

.customer-results__count--foot {
  margin-right: auto;
}

.customer-results__list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  margin: 0;
  padding: 6px 10px 10px;
  list-style: none;
}

.customer-results__row {
  display: flex;
  gap: 10px;
  padding: 10px;
  border: 1px solid transparent;
  border-radius: 12px;
  transition: background 120ms ease, border-color 120ms ease;
}

.customer-results__row:hover {
  background: var(--dsw-alias-bg-layer-1);
}

.customer-results__row--picked {
  border-color: color-mix(in srgb, var(--customer-accent) 24%, transparent);
  background: color-mix(in srgb, var(--customer-accent) 5%, transparent);
}

.customer-results__check {
  margin-top: 3px;
  accent-color: var(--dsw-alias-button-primary-fill);
}

.customer-results__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.customer-results__name {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
}

.customer-results__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.customer-results__meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 20px;
  padding: 0 7px;
  border-radius: 6px;
  background: var(--dsw-alias-bg-skeleton);
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
}

.customer-results__meta-item--verified {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent);
  color: var(--dsw-alias-state-success-primary);
}

.customer-results__verified {
  font-size: 10px;
}

.customer-results__meta-note {
  color: var(--dsw-alias-label-caption);
}

.customer-results__address {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
}

.customer-results__address-icon {
  width: 12px;
  height: 12px;
  color: var(--dsw-alias-label-caption);
}

.customer-results__address-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-results__reason {
  padding: 6px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--customer-accent) 5%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.customer-results__link {
  color: var(--dsw-alias-link);
  font-size: 11.5px;
  text-decoration: none;
}

.customer-results__link:hover {
  text-decoration: underline;
}

.customer-results__unverified {
  color: var(--dsw-alias-state-warn-label);
  font-size: 11.5px;
}

.customer-results__foot {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-top: 1px solid var(--customer-line);
  background: var(--dsw-alias-bg-layer-1);
}

.customer-library {
  flex: 1 1 auto;
  min-height: 280px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--customer-line);
  border-radius: 18px;
  background: var(--customer-surface);
  box-shadow: var(--customer-shadow-1);
  overflow: hidden;
}

.customer-library__toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-bottom: 1px solid var(--customer-line);
}

.customer-library__heading {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.customer-library__title {
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 600;
}

.customer-library__count {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--customer-accent-soft);
  color: var(--customer-accent);
  font-size: 11px;
  font-weight: 600;
}

.customer-library__all {
  color: var(--customer-accent);
}

.customer-library__add-icon,
.customer-library__import-icon {
  width: 13px;
  height: 13px;
}

.customer-library__search {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 230px;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--customer-line);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  box-sizing: border-box;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.customer-library__search:focus-within {
  border-color: var(--customer-accent-line);
  box-shadow: 0 0 0 3px var(--customer-accent-soft);
}

.customer-library__search-icon {
  width: 13px;
  height: 13px;
  color: var(--dsw-alias-label-caption);
}

.customer-library__search-input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
}

.customer-library__search-input::placeholder {
  color: var(--dsw-alias-label-dimmed);
}

.customer-library__status {
  min-width: 88px;
}

.customer-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--customer-line);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  outline: none;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.customer-select:focus {
  border-color: var(--customer-accent-line);
  box-shadow: 0 0 0 3px var(--customer-accent-soft);
}

.customer-library__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.customer-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}

.customer-table__head {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 10px 14px;
  border-bottom: 1px solid var(--customer-line-strong);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3px;
  text-align: left;
  white-space: nowrap;
}

.customer-table__row {
  cursor: pointer;
  transition: background 120ms ease;
}

.customer-table__row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.customer-table__cell {
  padding: 12px 14px;
  border-bottom: 1px solid var(--customer-line);
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  vertical-align: middle;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-table__cell--name {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
  white-space: normal;
}

.customer-table__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-table__name-address {
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  font-weight: 400;
}

.customer-table__row:hover .customer-table__cell--name {
  box-shadow: inset 2px 0 0 var(--customer-accent);
}

.customer-table__cell--link {
  color: var(--dsw-alias-link);
}

.customer-table__link {
  color: inherit;
  text-decoration: none;
}

.customer-table__link:hover {
  text-decoration: underline;
}

.customer-table__due {
  color: var(--dsw-alias-state-warn-label);
  font-weight: 500;
}

.customer-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 9px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-skeleton);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}

.customer-status::before {
  content: '';
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.75;
}

.customer-status--contacted {
  color: var(--dsw-alias-button-info-fill);
  background: color-mix(in srgb, var(--dsw-alias-button-info-fill) 12%, transparent);
}

.customer-status--quoted {
  color: var(--dsw-alias-state-warn-label);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
}

.customer-status--won {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
}

.customer-status--lost {
  color: var(--dsw-alias-label-dimmed);
  background: var(--dsw-alias-bg-skeleton);
}

.customer-rating {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 7px;
  background: var(--dsw-alias-bg-skeleton);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 600;
}

.customer-rating--a {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
}

.customer-rating--b {
  color: var(--dsw-alias-state-warn-label);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent);
}

.customer-rating--c {
  color: var(--dsw-alias-label-dimmed);
}

.customer-tag {
  display: inline-flex;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  margin: 0 4px 2px 0;
  border-radius: 6px;
  background: var(--dsw-alias-markdown-tag);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

.customer-tag--removable {
  cursor: pointer;
  transition: color 120ms ease, background 120ms ease;
}

.customer-tag--removable:hover {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
}

.customer-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 52px 24px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  text-align: center;
}

.customer-empty__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: var(--customer-accent-soft);
  color: var(--customer-accent);
}

.customer-empty__icon-mark {
  width: 22px;
  height: 22px;
}

.customer-empty__title {
  max-width: 460px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.customer-empty__hint {
  color: var(--dsw-alias-label-caption);
  font-size: 11.5px;
}

.customer-muted {
  color: var(--dsw-alias-label-caption);
  font-size: 12px;
}

.customer-mask {
  position: absolute;
  inset: 0;
  z-index: 40;
  background: var(--dsw-alias-bg-mask-2);
  backdrop-filter: blur(1px);
}

.customer-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 41;
  display: flex;
  flex-direction: column;
  width: 468px;
  max-width: 94vw;
  border-left: 1px solid var(--customer-line-strong);
  background: var(--dsw-alias-bg-base);
  box-shadow: -24px 0 60px var(--dsw-alias-bg-mask-2);
  box-sizing: border-box;
}

.customer-drawer__head {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--customer-line);
  background: linear-gradient(180deg, color-mix(in srgb, var(--customer-accent) 7%, transparent), transparent);
}

.customer-drawer__headline {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.customer-drawer__title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  word-break: break-all;
}

.customer-drawer__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  color: var(--dsw-alias-label-caption);
  font-size: 11.5px;
}

.customer-drawer__meta-item {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 6px;
  background: var(--dsw-alias-bg-skeleton);
}

.customer-drawer__close {
  color: var(--dsw-alias-label-caption);
}

.customer-drawer__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 16px 20px 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.customer-drawer__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border: 1px solid var(--customer-line);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
}

.customer-drawer__section-title {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.customer-drawer__grid {
  display: grid;
  grid-template-columns: 76px 1fr;
  gap: 9px 12px;
  align-items: start;
}

.customer-drawer__label {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  line-height: 1.6;
}

.customer-drawer__value {
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 1.55;
  word-break: break-all;
}

.customer-drawer__value--link {
  color: var(--dsw-alias-link);
  text-decoration: none;
}

.customer-drawer__value--link:hover {
  text-decoration: underline;
}

.customer-drawer__row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.customer-drawer__status-select {
  min-width: 92px;
}

.customer-drawer__rating-select {
  min-width: 62px;
}

.customer-drawer__confirm {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.customer-drawer__copylink {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-caption);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
}

.customer-drawer__copylink:hover {
  color: var(--customer-accent);
}

.customer-contracts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.customer-contract {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 11px;
  border: 1px solid var(--customer-line);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
}

.customer-contract--expiring {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 40%, transparent);
}

.customer-contract--expired {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, transparent);
}

.customer-contract__head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.customer-contract__name {
  flex: 1;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-contract__state {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-skeleton);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  font-weight: 500;
  white-space: nowrap;
}

.customer-contract__state--active {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent);
}

.customer-contract__state--expiring {
  color: var(--dsw-alias-state-warn-label);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
}

.customer-contract__state--expired {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
}

.customer-contract__state--pending,
.customer-contract__state--open {
  color: var(--dsw-alias-label-caption);
}

.customer-contract__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  color: var(--dsw-alias-label-caption);
  font-size: 11.5px;
  line-height: 1.6;
}

.customer-contract__note {
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.customer-contract__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.customer-contract__left {
  color: var(--dsw-alias-state-warn-label);
  font-size: 11px;
  font-weight: 500;
}

.customer-contract__confirm {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.customer-contract__action {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-caption);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
}

.customer-contract__action:hover {
  color: var(--customer-accent);
}

.customer-contract__action--danger:hover {
  color: var(--dsw-alias-state-error-primary);
}

.customer-contract__empty {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 11px;
  border: 1px dashed var(--customer-line-strong);
  border-radius: 10px;
}

.customer-contract__empty-title {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}

.customer-contract__files {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.customer-contract__files-empty {
  color: var(--dsw-alias-label-dimmed);
  font-size: 11px;
}

.customer-contract__file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 0;
}

.customer-contract__file-name {
  flex: 1;
  min-width: 0;
  color: var(--dsw-alias-link);
  font-size: 11.5px;
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-contract__file-name:hover {
  text-decoration: underline;
}

.customer-contract__file-size {
  color: var(--dsw-alias-label-caption);
  font-size: 10.5px;
}

.customer-contract__attach {
  position: relative;
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 5px;
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  cursor: pointer;
}

.customer-contract__attach:hover {
  color: var(--customer-accent);
}

.customer-contract__attach-icon {
  width: 12px;
  height: 12px;
}

.customer-contract__attach-input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.customer-void {
  color: var(--dsw-alias-label-dimmed);
}

.customer-timeline {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.customer-timeline__item {
  position: relative;
  margin-left: 5px;
  padding: 8px 10px 8px 16px;
  border-left: 1px solid var(--customer-line-strong);
}

.customer-timeline__item::before {
  content: '';
  position: absolute;
  left: -4px;
  top: 14px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--customer-accent);
  box-shadow: 0 0 0 3px var(--dsw-alias-bg-layer-1);
}

.customer-timeline__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
}

.customer-timeline__content {
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.customer-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.customer-form__row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.customer-form__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.customer-form__cell {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.customer-input {
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--customer-line-strong);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  box-sizing: border-box;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.customer-input:focus {
  outline: none;
  border-color: var(--customer-accent-line);
  box-shadow: 0 0 0 3px var(--customer-accent-soft);
}

.customer-input.customer-drawer__phone-input {
  width: 190px;
}

.customer-input.customer-drawer__date-input {
  width: 150px;
}

.customer-input.customer-drawer__tag-input {
  width: 140px;
  height: 26px;
}

.customer-textarea {
  width: 100%;
  min-height: 76px;
  padding: 9px 10px;
  border: 1px solid var(--customer-line-strong);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.55;
  resize: vertical;
  box-sizing: border-box;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.customer-textarea:focus {
  outline: none;
  border-color: var(--customer-accent-line);
  box-shadow: 0 0 0 3px var(--customer-accent-soft);
}

.customer-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.customer-quick__item {
  height: 24px;
  padding: 0 10px;
  border: 1px solid var(--customer-line);
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: color 120ms ease, border-color 120ms ease, background 120ms ease;
}

.customer-quick__item:hover {
  border-color: var(--customer-accent-line);
  background: var(--customer-accent-soft);
  color: var(--customer-accent);
}

.customer-modal {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}

.customer-modal__mask {
  position: absolute;
  inset: 0;
  background: var(--dsw-alias-bg-mask-2);
}

.customer-modal__panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 520px;
  max-width: 100%;
  max-height: 100%;
  border: 1px solid var(--customer-line-strong);
  border-radius: 18px;
  background: var(--dsw-alias-bg-base);
  box-shadow: 0 28px 64px var(--dsw-alias-bg-mask-3);
  box-sizing: border-box;
  overflow: hidden;
}

.customer-modal__head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 18px;
  border-bottom: 1px solid var(--customer-line);
  background: linear-gradient(180deg, color-mix(in srgb, var(--customer-accent) 6%, transparent), transparent);
  font-size: 14px;
  font-weight: 600;
}

.customer-modal__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.customer-modal__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--customer-line);
  background: var(--dsw-alias-bg-layer-1);
}

.customer-modal__spacer {
  margin-left: auto;
}

.customer-modal__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.customer-modal__label {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}

.customer-modal__hint {
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  line-height: 1.6;
}

.customer-modal__error {
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
}

.customer-upload {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 18px 16px;
  border: 1px dashed var(--customer-line-strong);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  cursor: pointer;
  transition: border-color 120ms ease, color 120ms ease, background 120ms ease;
}

.customer-upload:hover {
  border-color: var(--customer-accent-line);
  background: color-mix(in srgb, var(--customer-accent) 5%, transparent);
  color: var(--customer-accent);
}

.customer-upload__icon {
  width: 16px;
  height: 16px;
}

.customer-upload__input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.customer-upload__empty {
  color: var(--dsw-alias-label-caption);
  font-size: 11.5px;
  line-height: 1.6;
}

.customer-upload__list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 148px;
  margin: 0;
  padding: 8px 10px;
  border: 1px solid var(--customer-line);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  list-style: none;
  overflow: auto;
}

.customer-upload__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}

.customer-upload__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-upload__size {
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
}

.customer-upload.customer-contract__upload {
  padding: 12px 14px;
}

.customer-import__target {
  width: 100%;
}

.customer-choice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid var(--customer-line);
  border-radius: 9px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}

.customer-choice__input {
  margin-top: 2px;
  accent-color: var(--dsw-alias-button-primary-fill);
}

.customer-toast {
  position: absolute;
  left: 50%;
  bottom: 30px;
  z-index: 80;
  transform: translateX(-50%);
  max-width: 460px;
  padding: 10px 18px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
  border-radius: 12px;
  background: var(--dsw-alias-hovercard-bg);
  color: var(--dsw-alias-hovercard-label-primary);
  font-size: 12.5px;
  box-shadow: var(--customer-shadow-2);
}

.customer-talk {
  min-height: 100px;
  padding: 12px 14px;
  border: 1px solid var(--customer-line);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
}

.customer-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 10px;
}

.customer-columns__item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}

.customer-takeover__main::-webkit-scrollbar,
.customer-rail::-webkit-scrollbar,
.customer-library__body::-webkit-scrollbar,
.customer-results__list::-webkit-scrollbar,
.customer-drawer__body::-webkit-scrollbar,
.customer-modal__body::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.customer-takeover__main::-webkit-scrollbar-thumb,
.customer-rail::-webkit-scrollbar-thumb,
.customer-library__body::-webkit-scrollbar-thumb,
.customer-results__list::-webkit-scrollbar-thumb,
.customer-drawer__body::-webkit-scrollbar-thumb,
.customer-modal__body::-webkit-scrollbar-thumb {
  border: 3px solid transparent;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-dimmed) 26%, transparent);
  background-clip: content-box;
}

.customer-takeover__main::-webkit-scrollbar-thumb:hover,
.customer-library__body::-webkit-scrollbar-thumb:hover,
.customer-results__list::-webkit-scrollbar-thumb:hover,
.customer-drawer__body::-webkit-scrollbar-thumb:hover,
.customer-modal__body::-webkit-scrollbar-thumb:hover {
  background-color: color-mix(in srgb, var(--dsw-alias-label-dimmed) 40%, transparent);
}

.customer-takeover__main::-webkit-scrollbar-track,
.customer-library__body::-webkit-scrollbar-track,
.customer-results__list::-webkit-scrollbar-track,
.customer-drawer__body::-webkit-scrollbar-track,
.customer-modal__body::-webkit-scrollbar-track,
.customer-rail::-webkit-scrollbar-track {
  background: transparent;
}

@media (max-width: 1180px) {
  .customer-rail {
    width: 190px;
  }

  .customer-library__search {
    width: 190px;
  }
}

@media (max-width: 980px) {
  .customer-search__shortcut {
    display: none;
  }
}

@keyframes customer-pulse {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 1; }
}
`
