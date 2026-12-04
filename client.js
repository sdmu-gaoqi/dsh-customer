window.__ModuleLoader__.load({
  id: '@local/dsh-customer',
  factory(require) {
    const module = { exports: {} }
    ;(function (module, exports, require) {
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/api.ts
var api_exports = {};
__export(api_exports, {
  contractFileUrl: () => contractFileUrl,
  exportUrl: () => exportUrl,
  getJson: () => getJson,
  post: () => post,
  streamPost: () => streamPost
});
var BASE, readBody, assertOk, getJson, post, streamPost, exportUrl, contractFileUrl;
var init_api = __esm({
  "src/client/api.ts"() {
    BASE = "api/dsh-customer";
    readBody = async (response) => {
      const text = await response.text();
      if (text === "") return {};
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error(text.slice(0, 200));
      }
    };
    assertOk = (data, response) => {
      if (response.ok && data.ok !== false) return;
      const message = typeof data.message === "string" && data.message !== "" ? data.message : `\u8BF7\u6C42\u5931\u8D25\uFF08HTTP ${response.status}\uFF09`;
      throw new Error(message);
    };
    getJson = async (path) => {
      const response = await fetch(`${BASE}/${path}`, { cache: "no-store" });
      const data = await readBody(response);
      assertOk(data, response);
      return data;
    };
    post = async (path, body = {}) => {
      const response = await fetch(`${BASE}/${path}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await readBody(response);
      assertOk(data, response);
      return data;
    };
    streamPost = async (path, body, onEvent, signal) => {
      const response = await fetch(`${BASE}/${path}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal
      });
      if (!response.ok || response.body === null) throw new Error(`\u8BF7\u6C42\u5931\u8D25\uFF08HTTP ${response.status}\uFF09`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (; ; ) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let index = buffer.indexOf("\n");
        while (index >= 0) {
          const line = buffer.slice(0, index).trim();
          buffer = buffer.slice(index + 1);
          if (line !== "") onEvent(JSON.parse(line));
          index = buffer.indexOf("\n");
        }
      }
      const rest = buffer.trim();
      if (rest !== "") onEvent(JSON.parse(rest));
    };
    exportUrl = (tabId) => `${BASE}/export.csv?tab=${encodeURIComponent(tabId)}`;
    contractFileUrl = (contractId, fileId) => `${BASE}/contract.file?contract=${encodeURIComponent(contractId)}&file=${encodeURIComponent(fileId)}`;
  }
});

// src/client/search-session.ts
var search_session_exports = {};
__export(search_session_exports, {
  searchSession: () => searchSession,
  useSearchSession: () => useSearchSession
});
var useEffect, useState, streamPost2, empty, state, controller, listeners, publish, searchSession, useSearchSession;
var init_search_session = __esm({
  "src/client/search-session.ts"() {
    ({ useEffect, useState } = require("react"));
    ({ streamPost: streamPost2 } = (init_api(), __toCommonJS(api_exports)));
    empty = () => ({
      query: "",
      filters: { region: "", scale: "", feature: "", exclude: "" },
      model: null,
      searching: false,
      phase: "",
      error: null,
      result: null,
      selected: /* @__PURE__ */ new Set()
    });
    state = empty();
    controller = null;
    listeners = /* @__PURE__ */ new Set();
    publish = (patch) => {
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener(state));
    };
    searchSession = {
      get: () => state,
      subscribe: (listener) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      setQuery: (query) => publish({ query }),
      setFilters: (filters) => publish({ filters }),
      setModel: (model) => publish({ model }),
      setSelected: (selected) => publish({ selected }),
      clearError: () => publish({ error: null }),
      clearResult: () => publish({ result: null, selected: /* @__PURE__ */ new Set(), error: null, phase: "" }),
      stop: () => {
        if (controller !== null) controller.abort();
      },
      start: async ({ body, failureMessage }) => {
        if (controller !== null) controller.abort();
        const next = new AbortController();
        controller = next;
        publish({ searching: true, phase: "", error: null, result: null, selected: /* @__PURE__ */ new Set() });
        try {
          await streamPost2("search", body, (event) => {
            var _a, _b, _c;
            if (event.type === "phase") publish({ phase: String(event.message) });
            if (event.type === "error") {
              publish({
                phase: "",
                error: {
                  message: String((_a = event.message) != null ? _a : failureMessage),
                  detail: String((_b = event.detail) != null ? _b : ""),
                  hint: String((_c = event.hint) != null ? _c : "")
                }
              });
            }
            if (event.type === "result") {
              const data = event.data;
              publish({
                phase: "",
                error: null,
                result: { ...data },
                selected: data.enriching === true ? new Set(data.customers.map((item) => item.name)) : state.selected
              });
            }
            if (event.type === "enrich") {
              publish({
                result: state.result === null ? state.result : {
                  ...state.result,
                  customers: state.result.customers.map((item) => item.name === event.name ? { ...item, ...event.patch } : item)
                }
              });
            }
          }, next.signal);
        } catch (error) {
          if ((error == null ? void 0 : error.name) !== "AbortError") {
            publish({ phase: "", error: { message: failureMessage, detail: error.message, hint: "" } });
          }
        } finally {
          if (controller === next) controller = null;
          publish({ searching: false });
        }
      }
    };
    useSearchSession = () => {
      const [value, setValue] = useState(state);
      useEffect(() => searchSession.subscribe(setValue), []);
      return value;
    };
  }
});

// src/client/ui.tsx
var ui_exports = {};
__export(ui_exports, {
  Button: () => Button,
  Empty: () => Empty,
  Field: () => Field,
  Icon: () => Icon,
  Modal: () => Modal,
  Select: () => Select,
  TextArea: () => TextArea,
  TextInput: () => TextInput,
  Toast: () => Toast,
  copyText: () => copyText,
  endOfToday: () => endOfToday,
  fileSize: () => fileSize,
  formatDate: () => formatDate,
  formatDateTime: () => formatDateTime,
  formatShort: () => formatShort,
  fromDateInput: () => fromDateInput,
  readFileBase64: () => readFileBase64,
  readFileText: () => readFileText,
  startOfWeek: () => startOfWeek,
  toDateInput: () => toDateInput
});
var h, useEffect2, ICONS, Icon, Button, Modal, Field, TextInput, TextArea, Select, Toast, Empty, decodeCsv, readFileText, readFileBytes, readFileBase64, fileSize, copyText, pad, formatDate, formatShort, formatDateTime, endOfToday, startOfWeek, toDateInput, fromDateInput;
var init_ui = __esm({
  "src/client/ui.tsx"() {
    ({ createElement: h, useEffect: useEffect2 } = require("react"));
    ICONS = {
      search: [
        { tag: "circle", props: { cx: 7, cy: 7, r: 4.2, fill: "none", stroke: "currentColor", strokeWidth: 1.5 } },
        { tag: "path", props: { d: "M10.2 10.2 13.4 13.4", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" } }
      ],
      settings: [
        { tag: "path", props: { d: "M2.5 5.2h11M2.5 10.8h11", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" } },
        { tag: "circle", props: { cx: 6, cy: 5.2, r: 1.6, fill: "var(--dsw-alias-bg-layer-1)", stroke: "currentColor", strokeWidth: 1.4 } },
        { tag: "circle", props: { cx: 10.4, cy: 10.8, r: 1.6, fill: "var(--dsw-alias-bg-layer-1)", stroke: "currentColor", strokeWidth: 1.4 } }
      ],
      history: [
        { tag: "circle", props: { cx: 8, cy: 8, r: 5.3, fill: "none", stroke: "currentColor", strokeWidth: 1.4 } },
        { tag: "path", props: { d: "M8 5.1v3.4l2.3 1.3", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" } }
      ],
      folder: [
        { tag: "path", props: { d: "M2.4 4.6h4l1.2 1.6h6v6.2H2.4z", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinejoin: "round" } }
      ],
      pin: [
        { tag: "path", props: { d: "M8 13.2c2.9-3.1 4.4-5.2 4.4-7.1a4.4 4.4 0 1 0-8.8 0c0 1.9 1.5 4 4.4 7.1z", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinejoin: "round" } },
        { tag: "circle", props: { cx: 8, cy: 6, r: 1.6, fill: "none", stroke: "currentColor", strokeWidth: 1.3 } }
      ],
      close: [
        { tag: "path", props: { d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" } }
      ],
      plus: [
        { tag: "path", props: { d: "M8 3.4v9.2M3.4 8h9.2", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" } }
      ],
      upload: [
        { tag: "path", props: { d: "M8 10.8V3.6M4.9 6.5 8 3.4l3.1 3.1M2.8 11.2v1.6h10.4v-1.6", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } }
      ]
    };
    Icon = ({ name, className }) => h(
      "svg",
      {
        className: ["customer-icon", className != null ? className : ""].filter(Boolean).join(" "),
        viewBox: "0 0 16 16",
        "aria-hidden": "true",
        focusable: "false"
      },
      ICONS[name].map((node, index) => h(node.tag, { key: index, ...node.props }))
    );
    Button = ({ children, variant, size, onClick, disabled, title, ariaLabel, className }) => h(
      "button",
      {
        type: "button",
        title,
        disabled,
        onClick,
        "aria-label": ariaLabel,
        className: [
          "customer-button",
          variant === void 0 ? "" : `customer-button--${variant}`,
          size === void 0 ? "" : `customer-button--${size}`,
          className != null ? className : ""
        ].filter(Boolean).join(" ")
      },
      children
    );
    Modal = ({ title, children, footer, onClose, width }) => {
      useEffect2(() => {
        const handle = (event) => {
          if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handle);
        return () => window.removeEventListener("keydown", handle);
      }, [onClose]);
      return h(
        "div",
        { className: "customer-modal" },
        h("div", { className: "customer-modal__mask", onClick: onClose }),
        h(
          "div",
          { className: "customer-modal__panel", style: width === void 0 ? void 0 : { width } },
          h(
            "div",
            { className: "customer-modal__head" },
            h("span", null, title),
            h(
              Button,
              { variant: "ghost", size: "small", className: "customer-modal__spacer", onClick: onClose },
              "\u2715"
            )
          ),
          h("div", { className: "customer-modal__body" }, children),
          footer === void 0 || footer === null ? null : h("div", { className: "customer-modal__foot" }, footer)
        )
      );
    };
    Field = ({ label, hint, children }) => h(
      "div",
      { className: "customer-modal__field" },
      label === void 0 ? null : h("div", { className: "customer-modal__label" }, label),
      children,
      hint === void 0 ? null : h("div", { className: "customer-modal__hint" }, hint)
    );
    TextInput = ({ value, onChange, placeholder, onKeyDown, autoFocus }) => h("input", {
      className: "customer-input",
      value,
      placeholder,
      autoFocus,
      onChange: (event) => onChange(event.target.value),
      onKeyDown
    });
    TextArea = ({ value, onChange, placeholder, rows, onKeyDown }) => h("textarea", {
      className: "customer-textarea",
      value,
      rows,
      placeholder,
      onChange: (event) => onChange(event.target.value),
      onKeyDown
    });
    Select = ({ value, onChange, options, className }) => h(
      "select",
      {
        className: className != null ? className : "customer-select",
        value,
        onChange: (event) => onChange(event.target.value)
      },
      options.map((option) => h("option", { key: option.value, value: option.value }, option.label))
    );
    Toast = ({ message }) => message === "" ? null : h("div", { className: "customer-toast" }, message);
    Empty = ({ title, hint, icon }) => h(
      "div",
      { className: "customer-empty" },
      h("span", { className: "customer-empty__icon" }, h(Icon, { name: icon != null ? icon : "search", className: "customer-empty__icon-mark" })),
      h("div", { className: "customer-empty__title" }, title),
      hint === void 0 ? null : h("div", { className: "customer-empty__hint" }, hint)
    );
    decodeCsv = (buffer) => {
      const bytes = new Uint8Array(buffer);
      try {
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch (e) {
        try {
          return new TextDecoder("gbk").decode(bytes);
        } catch (e2) {
          return new TextDecoder().decode(bytes);
        }
      }
    };
    readFileText = async (file) => {
      if (typeof file.arrayBuffer === "function") return decodeCsv(await file.arrayBuffer());
      const buffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => {
          var _a;
          return reject((_a = reader.error) != null ? _a : new Error("\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25"));
        };
        reader.readAsArrayBuffer(file);
      });
      return decodeCsv(buffer);
    };
    readFileBytes = async (file) => {
      if (typeof file.arrayBuffer === "function") return new Uint8Array(await file.arrayBuffer());
      const buffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => {
          var _a;
          return reject((_a = reader.error) != null ? _a : new Error("\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25"));
        };
        reader.readAsArrayBuffer(file);
      });
      return new Uint8Array(buffer);
    };
    readFileBase64 = async (file) => {
      const bytes = await readFileBytes(file);
      let binary = "";
      const chunk = 32768;
      for (let index = 0; index < bytes.length; index += chunk) {
        binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
      }
      return btoa(binary);
    };
    fileSize = (size) => {
      const bytes = Number(size) || 0;
      if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
      return bytes >= 1024 ? `${Math.round(bytes / 1024)} KB` : `${bytes} B`;
    };
    copyText = async (value) => {
      const body = String(value != null ? value : "");
      if (body === "") return false;
      try {
        await navigator.clipboard.writeText(body);
        return true;
      } catch (e) {
        const area = document.createElement("textarea");
        area.value = body;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(area);
        return ok;
      }
    };
    pad = (value) => String(value).padStart(2, "0");
    formatDate = (value) => {
      const stamp = Number(value);
      if (stamp <= 0) return "";
      const date = new Date(stamp);
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    };
    formatShort = (value) => {
      const stamp = Number(value);
      if (stamp <= 0) return "";
      const date = new Date(stamp);
      return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    };
    formatDateTime = (value) => {
      const stamp = Number(value);
      if (stamp <= 0) return "";
      const date = new Date(stamp);
      return `${formatDate(stamp)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };
    endOfToday = () => {
      const date = /* @__PURE__ */ new Date();
      date.setHours(23, 59, 59, 999);
      return date.getTime();
    };
    startOfWeek = () => {
      const date = /* @__PURE__ */ new Date();
      const day = date.getDay();
      const offset = day === 0 ? 6 : day - 1;
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - offset);
      return date.getTime();
    };
    toDateInput = (value) => {
      const stamp = Number(value);
      if (stamp <= 0) return "";
      return formatDate(stamp);
    };
    fromDateInput = (value) => {
      if (typeof value !== "string" || value.trim() === "") return 0;
      const parsed = /* @__PURE__ */ new Date(`${value.trim()}T10:00:00`);
      const stamp = parsed.getTime();
      return Number.isNaN(stamp) ? 0 : stamp;
    };
  }
});

// src/client/constants.ts
var constants_exports = {};
__export(constants_exports, {
  CHANNELS: () => CHANNELS,
  COLUMN_KEYS: () => COLUMN_KEYS,
  COLUMN_LABEL_KEYS: () => COLUMN_LABEL_KEYS,
  COLUMN_WIDTHS: () => COLUMN_WIDTHS,
  CONTRACT_WARN_DAYS: () => CONTRACT_WARN_DAYS,
  QUICK_NOTES: () => QUICK_NOTES,
  RATINGS: () => RATINGS,
  SIZES: () => SIZES,
  STATUSES: () => STATUSES,
  channelKey: () => channelKey,
  contractDaysLeft: () => contractDaysLeft,
  contractDue: () => contractDue,
  contractState: () => contractState,
  contractStateKey: () => contractStateKey,
  customerContracts: () => customerContracts,
  featuredContract: () => featuredContract,
  statusClass: () => statusClass,
  statusKey: () => statusKey
});
var STATUSES, CHANNELS, RATINGS, SIZES, COLUMN_KEYS, COLUMN_LABEL_KEYS, COLUMN_WIDTHS, STATUS_KEYS, STATUS_CLASSES, CHANNEL_KEYS, statusKey, statusClass, channelKey, QUICK_NOTES, CONTRACT_DAY, CONTRACT_WARN_DAYS, CONTRACT_STATE_KEYS, contractState, contractStateKey, contractDue, contractDaysLeft, customerContracts, featuredContract;
var init_constants = __esm({
  "src/client/constants.ts"() {
    STATUSES = ["\u5F85\u8054\u7CFB", "\u5DF2\u8054\u7CFB", "\u5DF2\u62A5\u4EF7", "\u5DF2\u6210\u4EA4", "\u5DF2\u6D41\u5931"];
    CHANNELS = ["\u7535\u8BDD", "\u5FAE\u4FE1", "\u62DC\u8BBF", "\u62A5\u4EF7", "\u90AE\u4EF6"];
    RATINGS = ["A", "B", "C"];
    SIZES = ["\u4E0D\u9650\u89C4\u6A21", "10 \u4EBA\u4EE5\u4E0B", "10-50 \u4EBA", "50-200 \u4EBA", "200-1000 \u4EBA", "1000 \u4EBA\u4EE5\u4E0A"];
    COLUMN_KEYS = [
      "region",
      "industry",
      "scale",
      "products",
      "status",
      "contract",
      "rating",
      "tags",
      "lastFollowAt",
      "nextFollowAt",
      "sourceUrl",
      "reason"
    ];
    COLUMN_LABEL_KEYS = {
      region: "table.region",
      industry: "table.industry",
      scale: "table.scale",
      products: "table.products",
      status: "table.status",
      contract: "table.contract",
      rating: "table.rating",
      tags: "table.tags",
      lastFollowAt: "table.lastFollow",
      nextFollowAt: "table.nextFollow",
      sourceUrl: "table.source",
      reason: "table.reason"
    };
    COLUMN_WIDTHS = {
      region: 11,
      industry: 12,
      scale: 9,
      products: 17,
      status: 9,
      contract: 13,
      rating: 7,
      tags: 10,
      lastFollowAt: 10,
      nextFollowAt: 10,
      sourceUrl: 8,
      reason: 20
    };
    STATUS_KEYS = {
      "\u5F85\u8054\u7CFB": "status.pending",
      "\u5DF2\u8054\u7CFB": "status.contacted",
      "\u5DF2\u62A5\u4EF7": "status.quoted",
      "\u5DF2\u6210\u4EA4": "status.won",
      "\u5DF2\u6D41\u5931": "status.lost"
    };
    STATUS_CLASSES = {
      "\u5F85\u8054\u7CFB": "",
      "\u5DF2\u8054\u7CFB": "contacted",
      "\u5DF2\u62A5\u4EF7": "quoted",
      "\u5DF2\u6210\u4EA4": "won",
      "\u5DF2\u6D41\u5931": "lost"
    };
    CHANNEL_KEYS = {
      "\u7535\u8BDD": "channel.phone",
      "\u5FAE\u4FE1": "channel.wechat",
      "\u62DC\u8BBF": "channel.visit",
      "\u62A5\u4EF7": "channel.quote",
      "\u90AE\u4EF6": "channel.mail"
    };
    statusKey = (status) => {
      var _a;
      return (_a = STATUS_KEYS[status]) != null ? _a : "status.pending";
    };
    statusClass = (status) => {
      var _a;
      return (_a = STATUS_CLASSES[status]) != null ? _a : "";
    };
    channelKey = (channel) => {
      var _a;
      return (_a = CHANNEL_KEYS[channel]) != null ? _a : "channel.phone";
    };
    QUICK_NOTES = {
      "\u7535\u8BDD": "\u7535\u8BDD\u65E0\u4EBA\u63A5\uFF0C\u660E\u5929\u518D\u6253",
      "\u5FAE\u4FE1": "\u5DF2\u52A0\u5FAE\u4FE1\uFF0C\u7B49\u5BF9\u65B9\u56DE\u590D",
      "\u62A5\u4EF7": "\u5DF2\u53D1\u62A5\u4EF7\uFF0C\u7B49\u5BF9\u65B9\u786E\u8BA4",
      "\u62DC\u8BBF": "\u7EA6\u4E86\u4E0B\u5468\u4E0A\u95E8\u62DC\u8BBF"
    };
    CONTRACT_DAY = 24 * 3600 * 1e3;
    CONTRACT_WARN_DAYS = 30;
    CONTRACT_STATE_KEYS = {
      open: "contract.state.open",
      active: "contract.state.active",
      expiring: "contract.state.expiring",
      expired: "contract.state.expired",
      pending: "contract.state.pending"
    };
    contractState = (contract) => {
      const end = Number(contract.endAt) || 0;
      if (end === 0) return "open";
      const now = Date.now();
      if (end < now) return "expired";
      if (end - now <= CONTRACT_WARN_DAYS * CONTRACT_DAY) return "expiring";
      if ((Number(contract.startAt) || 0) > now) return "pending";
      return "active";
    };
    contractStateKey = (state2) => {
      var _a;
      return (_a = CONTRACT_STATE_KEYS[state2]) != null ? _a : CONTRACT_STATE_KEYS.active;
    };
    contractDue = (contract) => {
      const state2 = contractState(contract);
      return state2 === "expiring" || state2 === "expired";
    };
    contractDaysLeft = (contract) => {
      const end = Number(contract.endAt) || 0;
      return end === 0 ? 0 : Math.ceil((end - Date.now()) / CONTRACT_DAY);
    };
    customerContracts = (contracts, customerId) => contracts.filter((contract) => contract.customerId === customerId);
    featuredContract = (contracts, customerId) => {
      const list = customerContracts(contracts, customerId);
      if (list.length === 0) return null;
      const due = list.filter(contractDue).sort((left, right) => left.endAt - right.endAt)[0];
      if (due !== void 0) return due;
      return list.sort((left, right) => (right.endAt || Number.MAX_SAFE_INTEGER) - (left.endAt || Number.MAX_SAFE_INTEGER))[0];
    };
  }
});

// src/client/search-panel.tsx
var search_panel_exports = {};
__export(search_panel_exports, {
  SearchPanel: () => SearchPanel
});
var h2, useEffect3, useRef, useState2, Button2, Icon2, SIZES2, EXAMPLE_KEYS, ModelPicker, FilterInput, SearchPanel;
var init_search_panel = __esm({
  "src/client/search-panel.tsx"() {
    ({ createElement: h2, useEffect: useEffect3, useRef, useState: useState2 } = require("react"));
    ({ Button: Button2, Icon: Icon2 } = (init_ui(), __toCommonJS(ui_exports)));
    ({ SIZES: SIZES2 } = (init_constants(), __toCommonJS(constants_exports)));
    EXAMPLE_KEYS = ["search.example1", "search.example2", "search.example3"];
    ModelPicker = ({ t, catalog, model, onModel }) => {
      const [open2, setOpen] = useState2(false);
      const [filter, setFilter] = useState2("");
      const ref = useRef(null);
      useEffect3(() => {
        if (!open2) return void 0;
        const handlePointer = (event) => {
          if (ref.current !== null && !ref.current.contains(event.target)) {
            setOpen(false);
            setFilter("");
          }
        };
        const handleKey = (event) => {
          if (event.key === "Escape") {
            setOpen(false);
            setFilter("");
          }
        };
        window.addEventListener("mousedown", handlePointer);
        window.addEventListener("keydown", handleKey);
        return () => {
          window.removeEventListener("mousedown", handlePointer);
          window.removeEventListener("keydown", handleKey);
        };
      }, [open2]);
      const total = catalog.providers.reduce((sum, provider) => sum + provider.models.length, 0);
      const keyword = filter.trim().toLowerCase();
      const groups = catalog.providers.map((provider) => ({
        ...provider,
        models: provider.models.filter((item) => keyword === "" || `${item.name} ${item.id}`.toLowerCase().includes(keyword))
      })).filter((provider) => provider.models.length > 0);
      const current = model === null || model === void 0 ? void 0 : catalog.providers.flatMap((provider) => provider.models.map((item) => ({ provider, item }))).find((entry) => entry.provider.id === model.provider && entry.item.id === model.model);
      const label = current === void 0 ? t("search.noModel") : current.item.name;
      const providerName = current === void 0 ? "" : current.provider.name;
      return h2(
        "div",
        { className: "customer-model", ref },
        h2(
          "button",
          {
            type: "button",
            className: "customer-model__trigger",
            title: providerName === "" ? `${t("search.model")}\uFF1A${label}` : `${t("search.model")}\uFF1A${providerName} \xB7 ${label}`,
            "aria-haspopup": "listbox",
            "aria-expanded": open2,
            onClick: () => setOpen((value) => !value)
          },
          h2("span", { className: "customer-model__mark" }, "\u2726"),
          h2("span", { className: "customer-model__name" }, label),
          h2("span", { className: "customer-model__caret" }, "\u25BE")
        ),
        open2 ? h2(
          "div",
          { className: "customer-model__menu", role: "listbox" },
          total > 8 ? h2("input", {
            className: "customer-model__search",
            autoFocus: true,
            value: filter,
            placeholder: t("search.modelSearch"),
            onChange: (event) => setFilter(event.target.value)
          }) : null,
          groups.length === 0 ? h2("div", { className: "customer-model__empty" }, t("search.noModel")) : groups.map((provider) => h2(
            "div",
            { key: provider.id },
            h2("div", { className: "customer-model__group" }, provider.name),
            provider.models.map((item) => {
              const active = model !== null && model !== void 0 && model.provider === provider.id && model.model === item.id;
              return h2(
                "button",
                {
                  key: `${provider.id}:${item.id}`,
                  type: "button",
                  role: "option",
                  "aria-selected": active,
                  className: "customer-model__item" + (active ? " customer-model__item--active" : ""),
                  title: item.name,
                  onClick: () => {
                    onModel({ provider: provider.id, model: item.id });
                    setOpen(false);
                    setFilter("");
                  }
                },
                h2("span", { className: "customer-model__item-name" }, item.name),
                active ? h2("span", { className: "customer-model__check" }, "\u2713") : null
              );
            })
          ))
        ) : null
      );
    };
    FilterInput = ({ label, value, placeholder, onChange }) => h2(
      "label",
      { className: "customer-search__filter" },
      h2("span", { className: "customer-search__filter-label" }, label),
      h2("input", {
        className: "customer-search__filter-input",
        value,
        placeholder,
        onChange: (event) => onChange(event.target.value)
      })
    );
    SearchPanel = ({
      t,
      query,
      onQuery,
      filters,
      onFilters,
      catalog,
      model,
      onModel,
      onSearch,
      onStop,
      searching,
      phase,
      history,
      onReuse
    }) => {
      const [historyOpen, setHistoryOpen] = useState2(false);
      const historyRef = useRef(null);
      useEffect3(() => {
        if (!historyOpen) return void 0;
        const handlePointer = (event) => {
          if (historyRef.current !== null && !historyRef.current.contains(event.target)) setHistoryOpen(false);
        };
        const handleKey = (event) => {
          if (event.key === "Escape") setHistoryOpen(false);
        };
        window.addEventListener("mousedown", handlePointer);
        window.addEventListener("keydown", handleKey);
        return () => {
          window.removeEventListener("mousedown", handlePointer);
          window.removeEventListener("keydown", handleKey);
        };
      }, [historyOpen]);
      const update = (key, value) => onFilters({ ...filters, [key]: value });
      const submit = () => {
        if (!searching) onSearch();
      };
      return h2(
        "section",
        { className: "customer-search" },
        h2(
          "div",
          { className: "customer-search__lead" },
          h2("span", { className: "customer-search__lead-text" }, t("search.lead")),
          h2("span", { className: "customer-search__shortcut" }, t("search.shortcut"))
        ),
        h2("textarea", {
          className: "customer-search__input",
          value: query,
          placeholder: t("search.placeholder"),
          "aria-label": t("search.placeholder"),
          rows: 2,
          onChange: (event) => onQuery(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              submit();
            }
          }
        }),
        query.trim() === "" ? h2(
          "div",
          { className: "customer-search__examples" },
          h2("span", { className: "customer-search__examples-label" }, t("search.exampleLabel")),
          EXAMPLE_KEYS.map((key) => h2(
            "button",
            {
              key,
              type: "button",
              className: "customer-search__example",
              onClick: () => onQuery(t(key))
            },
            t(key)
          ))
        ) : null,
        h2(
          "div",
          { className: "customer-search__bar" },
          h2(
            "div",
            { className: "customer-search__filters" },
            h2(FilterInput, { label: t("search.region"), value: filters.region, placeholder: t("search.regionHint"), onChange: (value) => update("region", value) }),
            h2(
              "label",
              { className: "customer-search__filter" },
              h2("span", { className: "customer-search__filter-label" }, t("search.scale")),
              h2(
                "select",
                {
                  className: "customer-search__filter-input customer-search__filter-input--select",
                  value: filters.scale,
                  onChange: (event) => update("scale", event.target.value)
                },
                SIZES2.map((size) => h2("option", { key: size, value: size === SIZES2[0] ? "" : size }, size))
              )
            ),
            h2(FilterInput, { label: t("search.feature"), value: filters.feature, placeholder: t("search.featureHint"), onChange: (value) => update("feature", value) }),
            h2(FilterInput, { label: t("search.exclude"), value: filters.exclude, placeholder: t("search.excludeHint"), onChange: (value) => update("exclude", value) })
          ),
          h2(
            "div",
            { className: "customer-search__actions" },
            h2(
              "div",
              { className: "customer-search__tools" },
              h2(ModelPicker, { t, catalog, model, onModel }),
              history.length === 0 ? null : h2(
                "div",
                { className: "customer-model", ref: historyRef },
                h2(
                  Button2,
                  { variant: "ghost", size: "small", className: "customer-search__history", onClick: () => setHistoryOpen((value) => !value) },
                  h2(Icon2, { name: "history", className: "customer-search__history-icon" }),
                  t("search.history")
                ),
                historyOpen ? h2(
                  "div",
                  { className: "customer-model__menu customer-model__menu--history" },
                  history.map((record) => h2(
                    "button",
                    {
                      key: record.id,
                      type: "button",
                      className: "customer-model__item",
                      onClick: () => {
                        onReuse(record.query);
                        setHistoryOpen(false);
                      }
                    },
                    record.query
                  ))
                ) : null
              )
            ),
            h2(
              "div",
              { className: "customer-search__submit" },
              searching ? h2("span", { className: "customer-searching" }, h2("span", { className: "customer-searching__dot" }), phase) : phase === "" ? null : h2("span", { className: "customer-search__phase" }, phase),
              searching ? h2(Button2, { variant: "outline", className: "customer-search__stop", onClick: onStop }, t("search.stop")) : h2(
                Button2,
                { variant: "primary", className: "customer-search__run", onClick: submit, disabled: query.trim() === "" },
                h2(Icon2, { name: "search", className: "customer-search__run-icon" }),
                t("search.run")
              )
            )
          )
        )
      );
    };
  }
});

// src/client/results.tsx
var results_exports = {};
__export(results_exports, {
  ResultsPanel: () => ResultsPanel
});
var h3, Button3, Icon3, ResultsPanel;
var init_results = __esm({
  "src/client/results.tsx"() {
    ({ createElement: h3 } = require("react"));
    ({ Button: Button3, Icon: Icon3 } = (init_ui(), __toCommonJS(ui_exports)));
    ResultsPanel = ({ t, result, selected, onToggle, onToggleAll, onCollect, onClear }) => {
      const rows = result.customers;
      const allChecked = rows.length > 0 && rows.every((row) => selected.has(row.name));
      return h3(
        "section",
        { className: "customer-results" },
        h3(
          "div",
          { className: "customer-results__head" },
          h3("input", {
            type: "checkbox",
            className: "customer-results__check",
            checked: allChecked,
            onChange: () => onToggleAll(!allChecked)
          }),
          h3("span", { className: "customer-results__title" }, `${t("results.found")} ${rows.length} ${t("results.unit")}`),
          result.summary === "" ? null : h3("span", { className: "customer-results__summary" }, `\xB7 ${result.summary}`),
          result.enriching === true ? h3("span", { className: "customer-results__enriching" }, h3("span", { className: "customer-results__enriching-dot" }), t("results.enriching")) : null,
          h3("span", { className: "customer-results__count" }, `${t("results.selected")} ${selected.size}`),
          h3(Button3, { variant: "ghost", size: "small", onClick: onClear }, t("results.clear"))
        ),
        h3(
          "ul",
          { className: "customer-results__list" },
          rows.map((row) => h3(
            "li",
            {
              key: row.name,
              className: "customer-results__row" + (selected.has(row.name) ? " customer-results__row--picked" : "")
            },
            h3("input", {
              type: "checkbox",
              className: "customer-results__check",
              checked: selected.has(row.name),
              onChange: () => onToggle(row.name)
            }),
            h3(
              "div",
              { className: "customer-results__main" },
              h3("div", { className: "customer-results__name" }, row.name),
              h3(
                "div",
                { className: "customer-results__meta" },
                row.region === "" ? null : h3("span", { className: "customer-results__meta-item" }, row.region),
                row.industry === "" ? null : h3("span", { className: "customer-results__meta-item" }, row.industry),
                row.scale === "" ? null : h3("span", { className: "customer-results__meta-item" }, row.scale),
                row.phone === "" ? null : h3(
                  "span",
                  {
                    className: "customer-results__meta-item" + (row.phoneVerified === true ? " customer-results__meta-item--verified" : ""),
                    title: row.phoneVerified === true ? t("results.verified") : t("results.unverified")
                  },
                  row.phone,
                  row.phoneVerified === true ? h3("span", { className: "customer-results__verified" }, "\u2713") : h3("span", { className: "customer-results__meta-note" }, `\uFF08${t("results.unverified")}\uFF09`)
                )
              ),
              row.address === void 0 || row.address === "" ? null : h3(
                "div",
                { className: "customer-results__address", title: row.address },
                h3(Icon3, { name: "pin", className: "customer-results__address-icon" }),
                h3("span", { className: "customer-results__address-text" }, row.address)
              ),
              row.products === "" ? null : h3("div", { className: "customer-results__meta" }, h3("span", { className: "customer-results__meta-item" }, row.products)),
              row.reason === "" ? null : h3("div", { className: "customer-results__reason" }, `${t("results.reason")}\uFF1A${row.reason}`),
              row.sourceUrl === "" ? h3("span", { className: "customer-results__unverified" }, t("results.modelOnly")) : h3(
                "a",
                {
                  className: "customer-results__link",
                  href: row.sourceUrl,
                  target: "_blank",
                  rel: "noreferrer"
                },
                `${t("results.source")}\uFF1A${row.sourceTitle === "" ? row.sourceUrl : row.sourceTitle}`
              )
            )
          ))
        ),
        h3(
          "div",
          { className: "customer-results__foot" },
          h3("span", { className: "customer-results__count customer-results__count--foot" }, `${t("results.selected")} ${selected.size}`),
          h3(Button3, { variant: "primary", onClick: onCollect, disabled: rows.length === 0 }, t("results.collect"))
        )
      );
    };
  }
});

// src/client/library.tsx
var library_exports = {};
__export(library_exports, {
  CustomerTable: () => CustomerTable
});
var h4, Button4, Empty2, Icon4, formatShort2, formatDate2, endOfToday2, COLUMN_LABEL_KEYS2, COLUMN_WIDTHS2, STATUSES2, statusKey2, statusClass2, contractState2, contractStateKey2, featuredContract2, cellText, Cell, contractTitle, CustomerTable;
var init_library = __esm({
  "src/client/library.tsx"() {
    ({ createElement: h4 } = require("react"));
    ({ Button: Button4, Empty: Empty2, Icon: Icon4, formatShort: formatShort2, formatDate: formatDate2, endOfToday: endOfToday2 } = (init_ui(), __toCommonJS(ui_exports)));
    ({
      COLUMN_LABEL_KEYS: COLUMN_LABEL_KEYS2,
      COLUMN_WIDTHS: COLUMN_WIDTHS2,
      STATUSES: STATUSES2,
      statusKey: statusKey2,
      statusClass: statusClass2,
      contractState: contractState2,
      contractStateKey: contractStateKey2,
      featuredContract: featuredContract2
    } = (init_constants(), __toCommonJS(constants_exports)));
    cellText = (customer, key) => {
      if (key === "region") return customer.region;
      if (key === "industry") return customer.industry;
      if (key === "scale") return customer.scale;
      if (key === "products") return customer.products;
      if (key === "reason") return customer.reason;
      if (key === "lastFollowAt") return formatShort2(customer.lastFollowAt);
      if (key === "nextFollowAt") return formatShort2(customer.nextFollowAt);
      return "";
    };
    Cell = ({ t, customer, column, contracts }) => {
      if (column === "status") {
        return h4("span", { className: `customer-status customer-status--${statusClass2(customer.status)}` }, t(statusKey2(customer.status)));
      }
      if (column === "contract") {
        const contract = featuredContract2(contracts, customer.id);
        if (contract === null) return h4("span", { className: "customer-void" }, t("common.never"));
        const state2 = contractState2(contract);
        return h4("span", { className: `customer-contract__state customer-contract__state--${state2}` }, t(contractStateKey2(state2)));
      }
      if (column === "rating") {
        return h4("span", { className: `customer-rating customer-rating--${customer.rating.toLowerCase()}` }, customer.rating);
      }
      if (column === "tags") {
        return customer.tags.length === 0 ? null : h4("span", null, customer.tags.map((tag) => h4("span", { key: tag, className: "customer-tag" }, tag)));
      }
      if (column === "sourceUrl") {
        if (customer.sourceUrl === "") return null;
        return h4(
          "a",
          {
            className: "customer-table__link",
            href: customer.sourceUrl,
            target: "_blank",
            rel: "noreferrer",
            onClick: (event) => event.stopPropagation()
          },
          t("table.source")
        );
      }
      const value = cellText(customer, column);
      if (column === "nextFollowAt" && Number(customer.nextFollowAt) > 0 && Number(customer.nextFollowAt) <= endOfToday2()) {
        return h4("span", { className: "customer-table__due" }, value);
      }
      return value === "" ? null : value;
    };
    contractTitle = (t, contracts, customer) => {
      const contract = featuredContract2(contracts, customer.id);
      if (contract === null) return "";
      return `${contract.title} \xB7 ${t("contract.end")} ${formatDate2(contract.endAt) || t("contract.openEnd")}`;
    };
    CustomerTable = ({
      t,
      title,
      customers,
      columns,
      contracts,
      keyword,
      onKeyword,
      status,
      onStatus,
      onOpen,
      onColumns,
      onExport,
      onAdd,
      onImport,
      showingToday,
      onShowAll,
      emptyTitle,
      emptyHint
    }) => {
      const nameWidth = 24;
      const totalWeight = columns.reduce((sum, column) => {
        var _a;
        return sum + ((_a = COLUMN_WIDTHS2[column]) != null ? _a : 10);
      }, 0) || 1;
      const options = [{ value: "", label: t("library.all") }].concat(STATUSES2.map((item) => ({ value: item, label: t(statusKey2(item)) })));
      return h4(
        "section",
        { className: "customer-library" },
        h4(
          "div",
          { className: "customer-library__toolbar" },
          h4(
            "div",
            { className: "customer-library__heading" },
            h4("span", { className: "customer-library__title" }, title),
            h4("span", { className: "customer-library__count" }, `${customers.length} ${t("library.count")}`)
          ),
          h4(
            Button4,
            { variant: "primary", size: "small", className: "customer-library__add", onClick: onAdd },
            h4(Icon4, { name: "plus", className: "customer-library__add-icon" }),
            t("library.add")
          ),
          h4(
            Button4,
            { variant: "ghost", size: "small", className: "customer-library__import", onClick: onImport },
            h4(Icon4, { name: "upload", className: "customer-library__import-icon" }),
            t("library.import")
          ),
          showingToday && onShowAll !== void 0 ? h4(Button4, { variant: "ghost", size: "small", className: "customer-library__all", onClick: onShowAll }, t("library.all")) : null,
          h4("div", { className: "customer-modal__spacer" }),
          h4(
            "div",
            { className: "customer-library__search" },
            h4(Icon4, { name: "search", className: "customer-library__search-icon" }),
            h4("input", {
              className: "customer-library__search-input",
              value: keyword,
              placeholder: t("library.search"),
              onChange: (event) => onKeyword(event.target.value)
            })
          ),
          h4(
            "select",
            {
              className: "customer-select customer-library__status",
              value: status,
              onChange: (event) => onStatus(event.target.value)
            },
            options.map((option) => h4("option", { key: option.value, value: option.value }, option.label))
          ),
          h4(Button4, { variant: "ghost", size: "small", onClick: onColumns }, t("library.columns")),
          h4(Button4, { variant: "outline", size: "small", onClick: onExport }, t("library.export"))
        ),
        h4(
          "div",
          { className: "customer-library__body" },
          customers.length === 0 ? h4(Empty2, { title: emptyTitle != null ? emptyTitle : t("library.empty"), hint: emptyHint != null ? emptyHint : t("library.emptyHint") }) : h4(
            "table",
            { className: "customer-table" },
            h4(
              "thead",
              null,
              h4(
                "tr",
                null,
                h4("th", { className: "customer-table__head", style: { width: `${nameWidth}%` } }, t("table.name")),
                columns.map((column) => {
                  var _a;
                  return h4(
                    "th",
                    {
                      key: column,
                      className: "customer-table__head",
                      style: { width: `${76 * ((_a = COLUMN_WIDTHS2[column]) != null ? _a : 10) / totalWeight}%` }
                    },
                    t(COLUMN_LABEL_KEYS2[column])
                  );
                })
              )
            ),
            h4(
              "tbody",
              null,
              customers.map((customer) => h4(
                "tr",
                {
                  key: customer.id,
                  className: "customer-table__row",
                  onClick: () => onOpen(customer.id)
                },
                h4(
                  "td",
                  { className: "customer-table__cell customer-table__cell--name", title: customer.name },
                  h4("div", { className: "customer-table__name" }, customer.name),
                  customer.address === void 0 || customer.address === "" ? null : h4("div", { className: "customer-table__name-address", title: customer.address }, customer.address)
                ),
                columns.map((column) => h4(
                  "td",
                  {
                    key: column,
                    className: "customer-table__cell",
                    title: column === "contract" ? contractTitle(t, contracts, customer) : cellText(customer, column)
                  },
                  h4(Cell, { t, customer, column, contracts })
                ))
              ))
            )
          )
        )
      );
    };
  }
});

// src/client/rail.tsx
var rail_exports = {};
__export(rail_exports, {
  GroupRail: () => GroupRail
});
var h5, useEffect4, useRef2, useState3, Icon5, MENU_WIDTH, MENU_HEIGHT, GroupRail;
var init_rail = __esm({
  "src/client/rail.tsx"() {
    ({ createElement: h5, useEffect: useEffect4, useRef: useRef2, useState: useState3 } = require("react"));
    ({ Icon: Icon5 } = (init_ui(), __toCommonJS(ui_exports)));
    MENU_WIDTH = 168;
    MENU_HEIGHT = 88;
    GroupRail = ({
      t,
      tabs,
      activeTab,
      onTab,
      todayCount,
      showingToday,
      onToday,
      renewCount,
      showingRenew,
      onRenew,
      dataPath,
      onRename,
      onDelete
    }) => {
      const [menu, setMenu] = useState3(null);
      const menuRef = useRef2(null);
      useEffect4(() => {
        if (menu === null) return void 0;
        const close = () => setMenu(null);
        const handlePointer = (event) => {
          if (menuRef.current !== null && !menuRef.current.contains(event.target)) close();
        };
        const handleKey = (event) => {
          if (event.key === "Escape") close();
        };
        window.addEventListener("mousedown", handlePointer);
        window.addEventListener("keydown", handleKey);
        window.addEventListener("scroll", close, true);
        return () => {
          window.removeEventListener("mousedown", handlePointer);
          window.removeEventListener("keydown", handleKey);
          window.removeEventListener("scroll", close, true);
        };
      }, [menu]);
      const openMenu = (tab, x, y) => {
        setMenu({
          tab,
          x: Math.max(8, Math.min(x, window.innerWidth - MENU_WIDTH - 8)),
          y: Math.max(8, Math.min(y, window.innerHeight - MENU_HEIGHT - 8))
        });
      };
      const menuFor = menu !== null && tabs.some((tab) => tab.id === menu.tab.id) ? menu : null;
      return h5(
        "aside",
        { className: "customer-rail" },
        h5(
          "div",
          { className: "customer-rail__head" },
          h5("span", { className: "customer-rail__label" }, t("rail.groups")),
          tabs.length === 0 ? null : h5("span", { className: "customer-rail__total" }, tabs.length)
        ),
        tabs.length === 0 ? h5("div", { className: "customer-rail__empty" }, t("rail.empty")) : tabs.map((tab) => h5(
          "div",
          {
            key: tab.id,
            className: "customer-rail__item" + (menuFor !== null && menuFor.tab.id === tab.id ? " customer-rail__item--open" : "")
          },
          h5(
            "button",
            {
              type: "button",
              className: "customer-rail__row" + (!showingToday && tab.id === activeTab ? " customer-rail__row--active" : ""),
              onClick: () => onTab(tab.id),
              onContextMenu: (event) => {
                event.preventDefault();
                openMenu(tab, event.clientX, event.clientY);
              },
              title: tab.name
            },
            h5("span", { className: "customer-rail__name" }, tab.name),
            h5("span", { className: "customer-rail__count" }, tab.count)
          ),
          h5(
            "button",
            {
              type: "button",
              className: "customer-rail__more",
              title: t("rail.more"),
              "aria-label": t("rail.more"),
              "aria-haspopup": "menu",
              "aria-expanded": menuFor !== null && menuFor.tab.id === tab.id,
              onClick: (event) => {
                event.stopPropagation();
                const rect = event.currentTarget.getBoundingClientRect();
                openMenu(tab, rect.right - 8, rect.bottom + 4);
              }
            },
            "\u22EF"
          )
        )),
        todayCount === 0 ? null : h5(
          "div",
          null,
          h5("div", { className: "customer-rail__label customer-rail__label--gap" }, t("rail.follow")),
          h5(
            "button",
            {
              type: "button",
              className: "customer-rail__today" + (showingToday ? " customer-rail__today--active" : ""),
              onClick: onToday
            },
            h5("span", { className: "customer-rail__today-title" }, `${t("rail.today")} ${todayCount} ${t("results.unit")}`),
            h5("span", { className: "customer-rail__today-hint" }, showingToday ? t("rail.todayBack") : t("rail.todayHint"))
          )
        ),
        renewCount === 0 ? null : h5(
          "div",
          null,
          h5("div", { className: "customer-rail__label customer-rail__label--gap" }, t("rail.contracts")),
          h5(
            "button",
            {
              type: "button",
              className: "customer-rail__today customer-rail__today--renew" + (showingRenew ? " customer-rail__today--active" : ""),
              onClick: onRenew
            },
            h5("span", { className: "customer-rail__today-title" }, `${t("rail.renew")} ${renewCount} ${t("results.unit")}`),
            h5("span", { className: "customer-rail__today-hint" }, showingRenew ? t("rail.todayBack") : t("rail.renewHint"))
          )
        ),
        h5(
          "div",
          { className: "customer-rail__foot" },
          h5(
            "div",
            { className: "customer-rail__foot-head" },
            h5(Icon5, { name: "folder", className: "customer-rail__foot-icon" }),
            h5("span", null, t("rail.dataFile"))
          ),
          h5("div", { className: "customer-rail__path", title: dataPath }, dataPath)
        ),
        menuFor === null ? null : h5(
          "div",
          {
            className: "customer-rail__menu",
            role: "menu",
            ref: menuRef,
            style: { left: `${menuFor.x}px`, top: `${menuFor.y}px` }
          },
          h5(
            "button",
            {
              type: "button",
              role: "menuitem",
              className: "customer-rail__menu-item",
              onClick: () => {
                const target = menuFor.tab;
                setMenu(null);
                onRename(target);
              }
            },
            t("rail.rename")
          ),
          h5(
            "button",
            {
              type: "button",
              role: "menuitem",
              className: "customer-rail__menu-item customer-rail__menu-item--danger",
              onClick: () => {
                const target = menuFor.tab;
                setMenu(null);
                onDelete(target);
              }
            },
            t("rail.delete")
          )
        )
      );
    };
  }
});

// src/client/dialogs.tsx
var dialogs_exports = {};
__export(dialogs_exports, {
  AddCustomerDialog: () => AddCustomerDialog,
  CollectDialog: () => CollectDialog,
  ColumnsDialog: () => ColumnsDialog,
  ContractDialog: () => ContractDialog,
  DeleteTabDialog: () => DeleteTabDialog,
  FillDialog: () => FillDialog,
  ImportDialog: () => ImportDialog,
  RenameDialog: () => RenameDialog,
  SettingsDialog: () => SettingsDialog,
  TalkDialog: () => TalkDialog
});
var h6, useState4, Button5, Field2, Icon6, Modal2, TextArea2, TextInput2, fileSize2, readFileText2, toDateInput2, fromDateInput2, COLUMN_KEYS2, COLUMN_LABEL_KEYS3, ADD_FIELDS, AddCustomerDialog, ImportDialog, FillDialog, ContractDialog, CollectDialog, RenameDialog, ColumnsDialog, SettingsDialog, DeleteTabDialog, TalkDialog;
var init_dialogs = __esm({
  "src/client/dialogs.tsx"() {
    ({ createElement: h6, useState: useState4 } = require("react"));
    ({ Button: Button5, Field: Field2, Icon: Icon6, Modal: Modal2, TextArea: TextArea2, TextInput: TextInput2, fileSize: fileSize2, readFileText: readFileText2, toDateInput: toDateInput2, fromDateInput: fromDateInput2 } = (init_ui(), __toCommonJS(ui_exports)));
    ({ COLUMN_KEYS: COLUMN_KEYS2, COLUMN_LABEL_KEYS: COLUMN_LABEL_KEYS3 } = (init_constants(), __toCommonJS(constants_exports)));
    ADD_FIELDS = [
      { key: "region", label: "table.region", placeholder: "\u5C71\u4E1C\u4E34\u6C82" },
      { key: "industry", label: "table.industry", placeholder: "\u677F\u6750\u52A0\u5DE5" },
      { key: "products", label: "table.products", placeholder: "\u591A\u5C42\u677F" },
      { key: "phone", label: "drawer.phone", placeholder: "0539-1234567" },
      { key: "website", label: "drawer.website", placeholder: "https://" },
      { key: "sourceUrl", label: "table.source", placeholder: "https://" },
      { key: "address", label: "drawer.address", placeholder: "\u5170\u5C71\u533A\u4E49\u5802\u9547\u5DE5\u4E1A\u56ED" }
    ];
    AddCustomerDialog = ({ t, defaultTab, onCancel, onSubmit, busy, error }) => {
      const [form, setForm] = useState4({
        name: "",
        tabName: defaultTab,
        region: "",
        industry: "",
        products: "",
        phone: "",
        website: "",
        sourceUrl: "",
        address: "",
        tags: "",
        note: ""
      });
      const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
      const submit = () => onSubmit({
        tabName: form.tabName,
        customer: {
          ...form,
          tags: form.tags.split(/[、,，;；\s]+/).map((item) => item.trim()).filter(Boolean)
        }
      });
      return h6(
        Modal2,
        {
          title: t("add.title"),
          width: "640px",
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(Button5, { variant: "primary", onClick: submit, disabled: busy || form.name.trim() === "" }, t("add.save"))
          )
        },
        h6(Field2, { label: `${t("table.name")} *` }, h6(TextInput2, { value: form.name, onChange: (value) => set("name", value), placeholder: t("add.nameHint"), autoFocus: true })),
        h6(Field2, { label: t("add.tab") }, h6(TextInput2, { value: form.tabName, onChange: (value) => set("tabName", value), placeholder: "\u677F\u6750\u5BA2\u6237" })),
        h6(
          "div",
          { className: "customer-form__grid" },
          ADD_FIELDS.map((field) => h6(
            "div",
            { key: field.key, className: "customer-form__cell" },
            h6(Field2, { label: t(field.label) }, h6(TextInput2, {
              value: form[field.key],
              onChange: (value) => set(field.key, value),
              placeholder: field.placeholder
            }))
          ))
        ),
        h6(Field2, { label: t("drawer.tags"), hint: t("add.tagsHint") }, h6(TextInput2, { value: form.tags, onChange: (value) => set("tags", value), placeholder: "\u6269\u4EA7\u3001\u65B0\u5382" })),
        h6(Field2, { label: t("drawer.note") }, h6(TextArea2, { value: form.note, onChange: (value) => set("note", value), rows: 2, placeholder: t("add.noteHint") })),
        error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
      );
    };
    ImportDialog = ({ t, tabs, onCancel, onSubmit, busy, error }) => {
      const [files, setFiles] = useState4([]);
      const [tabName, setTabName] = useState4("");
      const [reading, setReading] = useState4(false);
      const [readError, setReadError] = useState4("");
      const options = [{ value: "", label: t("import.byFile") }].concat(tabs.map((tab) => ({ value: tab.name, label: tab.name })));
      const submit = async () => {
        setReading(true);
        setReadError("");
        try {
          const payload = await Promise.all(files.map(async (file) => ({ name: file.name, content: await readFileText2(file) })));
          await onSubmit(payload, tabName);
        } catch (submitError) {
          setReadError(submitError.message);
        } finally {
          setReading(false);
        }
      };
      const message = error !== "" ? error : readError;
      return h6(
        Modal2,
        {
          title: t("import.title"),
          width: "600px",
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(
              Button5,
              { variant: "primary", onClick: submit, disabled: busy || reading || files.length === 0 },
              reading ? t("import.reading") : `${t("import.save")}\uFF08${files.length}\uFF09`
            )
          )
        },
        h6(
          "label",
          { className: "customer-upload" },
          h6(Icon6, { name: "upload", className: "customer-upload__icon" }),
          h6("span", { className: "customer-upload__text" }, t("import.pick")),
          h6("input", {
            type: "file",
            multiple: true,
            accept: ".csv,text/csv",
            className: "customer-upload__input",
            onChange: (event) => setFiles([...event.target.files])
          })
        ),
        files.length === 0 ? h6("div", { className: "customer-upload__empty" }, t("import.empty")) : h6(
          "ul",
          { className: "customer-upload__list" },
          files.map((file) => h6(
            "li",
            { key: file.name, className: "customer-upload__item" },
            h6("span", { className: "customer-upload__name", title: file.name }, file.name),
            h6("span", { className: "customer-upload__size" }, fileSize2(file.size))
          ))
        ),
        h6(
          Field2,
          { label: t("import.target"), hint: t("import.targetHint") },
          h6(
            "select",
            {
              className: "customer-select customer-import__target",
              value: tabName,
              onChange: (event) => setTabName(event.target.value)
            },
            options.map((option) => h6("option", { key: option.value, value: option.value }, option.label))
          )
        ),
        message === "" ? null : h6("div", { className: "customer-modal__error" }, message)
      );
    };
    FillDialog = ({ t, busy, error, onCancel, onSubmit }) => {
      const [text, setText] = useState4("");
      return h6(
        Modal2,
        {
          title: t("fill.title"),
          width: "580px",
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(
              Button5,
              { variant: "primary", onClick: () => onSubmit(text), disabled: busy || text.trim() === "" },
              busy ? t("fill.busy") : t("fill.save")
            )
          )
        },
        h6("div", { className: "customer-modal__hint" }, t("fill.hint")),
        h6(TextArea2, {
          value: text,
          onChange: setText,
          rows: 9,
          placeholder: t("fill.placeholder")
        }),
        error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
      );
    };
    ContractDialog = ({ t, contract, onCancel, onSubmit, busy, error }) => {
      const [files, setFiles] = useState4([]);
      const [form, setForm] = useState4({
        title: contract === null ? "" : contract.title,
        no: contract === null ? "" : contract.no,
        amount: contract === null ? "" : contract.amount,
        startAt: contract === null ? "" : toDateInput2(contract.startAt),
        endAt: contract === null ? "" : toDateInput2(contract.endAt),
        note: contract === null ? "" : contract.note
      });
      const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
      const submit = () => onSubmit({
        id: contract === null ? "" : contract.id,
        title: form.title,
        no: form.no,
        amount: form.amount,
        note: form.note,
        startAt: fromDateInput2(form.startAt),
        endAt: fromDateInput2(form.endAt),
        files
      });
      return h6(
        Modal2,
        {
          title: contract === null ? t("contract.new") : t("contract.edit"),
          width: "560px",
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(Button5, { variant: "primary", onClick: submit, disabled: busy || form.title.trim() === "" }, t("contract.save"))
          )
        },
        h6(Field2, { label: `${t("contract.name")} *` }, h6(TextInput2, {
          value: form.title,
          onChange: (value) => set("title", value),
          placeholder: t("contract.nameHint"),
          autoFocus: true
        })),
        h6(
          "div",
          { className: "customer-form__grid" },
          h6("div", { className: "customer-form__cell" }, h6(Field2, { label: t("contract.no") }, h6(TextInput2, {
            value: form.no,
            onChange: (value) => set("no", value),
            placeholder: t("contract.noHint")
          }))),
          h6("div", { className: "customer-form__cell" }, h6(Field2, { label: t("contract.amount") }, h6(TextInput2, {
            value: form.amount,
            onChange: (value) => set("amount", value),
            placeholder: t("contract.amountHint")
          }))),
          h6("div", { className: "customer-form__cell" }, h6(Field2, { label: t("contract.start") }, h6("input", {
            className: "customer-input customer-contract__date",
            type: "date",
            value: form.startAt,
            onChange: (event) => set("startAt", event.target.value)
          }))),
          h6("div", { className: "customer-form__cell" }, h6(Field2, { label: t("contract.end") }, h6("input", {
            className: "customer-input customer-contract__date",
            type: "date",
            value: form.endAt,
            onChange: (event) => set("endAt", event.target.value)
          })))
        ),
        h6(Field2, { label: t("contract.note") }, h6(TextArea2, {
          value: form.note,
          onChange: (value) => set("note", value),
          rows: 3,
          placeholder: t("contract.noteHint")
        })),
        h6(
          "label",
          { className: "customer-upload customer-contract__upload" },
          h6(Icon6, { name: "upload", className: "customer-upload__icon" }),
          h6("span", { className: "customer-upload__text" }, t("contract.upload")),
          h6("input", {
            type: "file",
            multiple: true,
            className: "customer-upload__input",
            onChange: (event) => setFiles([...event.target.files])
          })
        ),
        files.length === 0 ? h6("div", { className: "customer-modal__hint" }, t("contract.uploadHint")) : h6(
          "ul",
          { className: "customer-upload__list" },
          files.map((file) => h6(
            "li",
            { key: `${file.name}-${file.size}`, className: "customer-upload__item" },
            h6("span", { className: "customer-upload__name", title: file.name }, file.name),
            h6("span", { className: "customer-upload__size" }, fileSize2(file.size))
          ))
        ),
        error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
      );
    };
    CollectDialog = ({ t, result, selectedCount, defaultTab, onCancel, onSubmit, busy, error }) => {
      const [tabName, setTabName] = useState4(defaultTab);
      const total = result.customers.length;
      return h6(
        Modal2,
        {
          title: t("collect.title"),
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(
              Button5,
              { variant: "outline", onClick: () => onSubmit("selected", tabName), disabled: busy || selectedCount === 0 },
              `${t("collect.selected")}\uFF08${selectedCount}\uFF09`
            ),
            h6(
              Button5,
              { variant: "primary", onClick: () => onSubmit("all", tabName), disabled: busy },
              `${t("collect.all")}\uFF08${total}\uFF09`
            )
          )
        },
        h6(
          Field2,
          { label: t("collect.tab") },
          h6(TextInput2, { value: tabName, onChange: setTabName, placeholder: "\u677F\u6750\u5BA2\u6237" })
        ),
        h6("div", { className: "customer-modal__hint" }, t("collect.hint")),
        h6("div", { className: "customer-modal__hint" }, `${t("results.found")} ${total} ${t("results.unit")} \xB7 ${t("results.selected")} ${selectedCount}`),
        error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
      );
    };
    RenameDialog = ({ t, tab, onCancel, onSubmit, busy, error }) => {
      const [name, setName] = useState4(tab.name);
      return h6(
        Modal2,
        {
          title: t("rename.title"),
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(Button5, { variant: "primary", onClick: () => onSubmit(name), disabled: busy || name.trim() === "" }, t("common.save"))
          )
        },
        h6(Field2, { label: t("rename.label") }, h6(TextInput2, { value: name, onChange: setName, autoFocus: true })),
        error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
      );
    };
    ColumnsDialog = ({ t, columns, onCancel, onSave }) => {
      const [picked, setPicked] = useState4(columns);
      const toggle = (column) => {
        setPicked((current) => current.includes(column) ? current.filter((item) => item !== column) : COLUMN_KEYS2.filter((item) => current.includes(item) || item === column));
      };
      return h6(
        Modal2,
        {
          title: t("columns.title"),
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(Button5, { variant: "primary", onClick: () => onSave(picked) }, t("common.save"))
          )
        },
        h6(
          "div",
          { className: "customer-columns" },
          COLUMN_KEYS2.map((column) => h6(
            "label",
            { key: column, className: "customer-columns__item" },
            h6("input", {
              type: "checkbox",
              checked: picked.includes(column),
              onChange: () => toggle(column)
            }),
            t(COLUMN_LABEL_KEYS3[column])
          ))
        ),
        h6("div", { className: "customer-modal__hint" }, t("columns.hint"))
      );
    };
    SettingsDialog = ({ t, settings, onCancel, onSave, onPickFolder, onOpenFolder, busy, error }) => {
      const [dataPath, setDataPath] = useState4(settings.dataPath);
      return h6(
        Modal2,
        {
          title: t("settings.title"),
          onClose: onCancel,
          footer: h6(
            "div",
            { className: "customer-drawer__row", style: { width: "100%" } },
            h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
            h6("div", { className: "customer-modal__spacer" }),
            h6(Button5, { variant: "primary", onClick: () => onSave(dataPath), disabled: busy || dataPath.trim() === "" }, t("settings.save"))
          )
        },
        h6(
          Field2,
          { label: t("settings.dataPath") },
          h6(TextInput2, { value: dataPath, onChange: setDataPath })
        ),
        h6(
          "div",
          { className: "customer-drawer__row" },
          h6(
            Button5,
            {
              variant: "outline",
              size: "small",
              onClick: async () => {
                const folder = await onPickFolder();
                if (typeof folder === "string" && folder !== "") setDataPath(`${folder.replace(/[\\/]+$/, "")}\\customers.json`);
              }
            },
            t("settings.chooseFolder")
          ),
          h6(Button5, { variant: "ghost", size: "small", onClick: onOpenFolder }, t("settings.openFolder"))
        ),
        h6("div", { className: "customer-modal__hint" }, t("settings.backup")),
        h6("div", { className: "customer-modal__hint" }, t("settings.switchHint")),
        error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
      );
    };
    DeleteTabDialog = ({ t, tab, busy, error, onCancel, onConfirm }) => h6(
      Modal2,
      {
        title: t("rail.delete"),
        onClose: onCancel,
        footer: h6(
          "div",
          { className: "customer-drawer__row", style: { width: "100%" } },
          h6(Button5, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
          h6("div", { className: "customer-modal__spacer" }),
          h6(Button5, { variant: "danger", onClick: onConfirm, disabled: busy }, t("common.delete"))
        )
      },
      h6("div", { className: "customer-modal__hint" }, `${tab.name} \xB7 ${tab.count} ${t("library.count")}`),
      h6("div", { className: "customer-modal__hint" }, t("rail.deleteHint")),
      error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
    );
    TalkDialog = ({ t, kind, text, loading, error, onGenerate, onClose, onCopy }) => h6(
      Modal2,
      {
        title: `${t("talk.title")} \xB7 ${kind === "followup" ? t("talk.followup") : t("talk.opener")}`,
        onClose,
        footer: h6(
          "div",
          { className: "customer-drawer__row", style: { width: "100%" } },
          h6(Button5, { variant: "ghost", onClick: onGenerate, disabled: loading }, loading ? t("common.loading") : t("talk.generate")),
          h6(Button5, { variant: "ghost", onClick: () => onCopy(text), disabled: text === "" }, t("talk.copy")),
          h6("div", { className: "customer-modal__spacer" }),
          h6(Button5, { variant: "primary", onClick: onClose }, t("common.close"))
        )
      },
      text === "" ? h6("div", { className: "customer-modal__hint" }, loading ? t("common.loading") : t("talk.empty")) : h6("div", { className: "customer-talk" }, text),
      error === "" ? null : h6("div", { className: "customer-modal__error" }, error)
    );
  }
});

// src/client/drawer.tsx
var drawer_exports = {};
__export(drawer_exports, {
  CustomerDrawer: () => CustomerDrawer
});
var h7, useEffect5, useState5, Button6, Icon7, formatDate3, formatDateTime2, copyText2, fileSize3, toDateInput3, fromDateInput3, contractFileUrl2, CHANNELS2, RATINGS2, STATUSES3, QUICK_NOTES2, statusKey3, statusClass3, channelKey2, contractState3, contractStateKey3, contractDaysLeft2, FillDialog2, ContractCard, CustomerDrawer;
var init_drawer = __esm({
  "src/client/drawer.tsx"() {
    ({ createElement: h7, useEffect: useEffect5, useState: useState5 } = require("react"));
    ({ Button: Button6, Icon: Icon7, formatDate: formatDate3, formatDateTime: formatDateTime2, copyText: copyText2, fileSize: fileSize3, toDateInput: toDateInput3, fromDateInput: fromDateInput3 } = (init_ui(), __toCommonJS(ui_exports)));
    ({ contractFileUrl: contractFileUrl2 } = (init_api(), __toCommonJS(api_exports)));
    ({
      CHANNELS: CHANNELS2,
      RATINGS: RATINGS2,
      STATUSES: STATUSES3,
      QUICK_NOTES: QUICK_NOTES2,
      statusKey: statusKey3,
      statusClass: statusClass3,
      channelKey: channelKey2,
      contractState: contractState3,
      contractStateKey: contractStateKey3,
      contractDaysLeft: contractDaysLeft2
    } = (init_constants(), __toCommonJS(constants_exports)));
    ({ FillDialog: FillDialog2 } = (init_dialogs(), __toCommonJS(dialogs_exports)));
    ContractCard = ({ t, contract, confirming, onEdit, onAskDelete, onCancelDelete, onDelete, onUploadFiles, onRemoveFile }) => {
      var _a;
      const [confirmingFile, setConfirmingFile] = useState5("");
      const state2 = contractState3(contract);
      const days = contractDaysLeft2(contract);
      const start = formatDate3(contract.startAt);
      const end = formatDate3(contract.endAt);
      const attachments = (_a = contract.attachments) != null ? _a : [];
      return h7(
        "div",
        { className: `customer-contract customer-contract--${state2}` },
        h7(
          "div",
          { className: "customer-contract__head" },
          h7("span", { className: "customer-contract__name" }, contract.title),
          h7("span", { className: `customer-contract__state customer-contract__state--${state2}` }, t(contractStateKey3(state2)))
        ),
        h7(
          "div",
          { className: "customer-contract__meta" },
          contract.no === "" ? null : h7("span", null, `${t("contract.no")} ${contract.no}`),
          h7("span", null, `${t("contract.period")} ${start === "" ? t("common.never") : start} ~ ${end === "" ? t("contract.openEnd") : end}`),
          contract.amount === "" ? null : h7("span", null, `${t("contract.amount")} ${contract.amount}`)
        ),
        contract.note === "" ? null : h7("div", { className: "customer-contract__note" }, contract.note),
        h7(
          "div",
          { className: "customer-contract__files" },
          attachments.length === 0 ? h7("div", { className: "customer-contract__files-empty" }, t("contract.noFile")) : attachments.map((file) => h7(
            "div",
            { key: file.id, className: "customer-contract__file" },
            h7("a", {
              className: "customer-contract__file-name",
              href: contractFileUrl2(contract.id, file.id),
              target: "_blank",
              rel: "noreferrer",
              title: file.name
            }, file.name),
            h7("span", { className: "customer-contract__file-size" }, fileSize3(file.size)),
            confirmingFile === file.id ? h7(
              "span",
              { className: "customer-contract__confirm" },
              h7("span", { className: "customer-muted" }, t("contract.fileDeleteConfirm")),
              h7(Button6, {
                variant: "danger",
                size: "small",
                onClick: () => {
                  setConfirmingFile("");
                  onRemoveFile(file.id);
                }
              }, t("common.confirm")),
              h7(Button6, { variant: "ghost", size: "small", onClick: () => setConfirmingFile("") }, t("common.cancel"))
            ) : h7("button", {
              type: "button",
              className: "customer-contract__action customer-contract__action--danger",
              title: t("contract.fileDelete"),
              "aria-label": t("contract.fileDelete"),
              onClick: () => setConfirmingFile(file.id)
            }, "\u2715")
          )),
          h7(
            "label",
            { className: "customer-contract__attach" },
            h7(Icon7, { name: "upload", className: "customer-contract__attach-icon" }),
            h7("span", null, t("contract.upload")),
            h7("input", {
              type: "file",
              multiple: true,
              className: "customer-contract__attach-input",
              onChange: (event) => {
                const picked = [...event.target.files];
                event.target.value = "";
                if (picked.length > 0) onUploadFiles(picked);
              }
            })
          )
        ),
        h7(
          "div",
          { className: "customer-contract__actions" },
          state2 === "expiring" ? h7("span", { className: "customer-contract__left" }, `${days} ${t("contract.dayAfter")}`) : null,
          h7("div", { className: "customer-modal__spacer" }),
          confirming ? h7(
            "span",
            { className: "customer-contract__confirm" },
            h7("span", { className: "customer-muted" }, t("contract.deleteConfirm")),
            h7(Button6, { variant: "danger", size: "small", onClick: onDelete }, t("common.confirm")),
            h7(Button6, { variant: "ghost", size: "small", onClick: onCancelDelete }, t("common.cancel"))
          ) : h7(
            "span",
            { className: "customer-contract__confirm" },
            h7("button", { type: "button", className: "customer-contract__action", onClick: onEdit }, t("contract.edit")),
            h7("button", { type: "button", className: "customer-contract__action customer-contract__action--danger", onClick: onAskDelete }, t("contract.delete"))
          )
        )
      );
    };
    CustomerDrawer = ({
      t,
      customer,
      followups,
      contracts,
      onClose,
      onUpdate,
      onAddFollowup,
      onDelete,
      onTalk,
      onFill,
      onEditContract,
      onDeleteContract,
      onUploadContractFiles,
      onDeleteContractFile,
      toast
    }) => {
      const [channel, setChannel] = useState5(CHANNELS2[0]);
      const [content, setContent] = useState5("");
      const [phone, setPhone] = useState5(customer.phone);
      const [nextFollow, setNextFollow] = useState5(toDateInput3(customer.nextFollowAt));
      const [tagInput, setTagInput] = useState5("");
      const [confirming, setConfirming] = useState5(false);
      const [confirmContract, setConfirmContract] = useState5("");
      const [fill, setFill] = useState5({ open: false, busy: false, error: "" });
      useEffect5(() => {
        setPhone(customer.phone);
      }, [customer.phone]);
      const submitFill = async (text) => {
        setFill((current) => ({ ...current, busy: true, error: "" }));
        try {
          await onFill(text);
          setFill({ open: false, busy: false, error: "" });
        } catch (fillError) {
          setFill((current) => ({ ...current, busy: false, error: fillError.message }));
        }
      };
      const copy = async (value, message) => {
        const ok = await copyText2(value);
        toast(ok ? message : "\u590D\u5236\u5931\u8D25");
      };
      const addTag = () => {
        const value = tagInput.trim();
        if (value === "" || customer.tags.includes(value)) return;
        onUpdate({ tags: [...customer.tags, value] });
        setTagInput("");
      };
      const ordered = followups.slice().sort((left, right) => right.at - left.at);
      const orderedContracts = contracts.slice().sort((left, right) => (left.endAt || Number.MAX_SAFE_INTEGER) - (right.endAt || Number.MAX_SAFE_INTEGER));
      return h7(
        "div",
        null,
        h7("div", { className: "customer-mask", onClick: onClose }),
        h7(
          "aside",
          { className: "customer-drawer" },
          h7(
            "div",
            { className: "customer-drawer__head" },
            h7(
              "div",
              { className: "customer-drawer__headline" },
              h7("div", { className: "customer-drawer__title" }, customer.name),
              h7(
                "div",
                { className: "customer-drawer__meta" },
                h7("span", { className: `customer-status customer-status--${statusClass3(customer.status)}` }, t(statusKey3(customer.status))),
                customer.region === "" ? null : h7("span", { className: "customer-drawer__meta-item" }, customer.region),
                customer.industry === "" ? null : h7("span", { className: "customer-drawer__meta-item" }, customer.industry)
              )
            ),
            h7(Button6, { variant: "ghost", size: "small", className: "customer-drawer__close", onClick: onClose, title: t("drawer.close") }, "\u2715")
          ),
          h7(
            "div",
            { className: "customer-drawer__body" },
            h7(
              "div",
              { className: "customer-drawer__section" },
              h7(
                "div",
                { className: "customer-drawer__row" },
                h7(
                  "select",
                  {
                    className: "customer-select customer-drawer__status-select",
                    value: customer.status,
                    onChange: (event) => onUpdate({ status: event.target.value })
                  },
                  STATUSES3.map((item) => h7("option", { key: item, value: item }, t(statusKey3(item))))
                ),
                h7(
                  "select",
                  {
                    className: "customer-select customer-drawer__rating-select",
                    value: customer.rating,
                    onChange: (event) => onUpdate({ rating: event.target.value })
                  },
                  RATINGS2.map((item) => h7("option", { key: item, value: item }, item))
                ),
                h7("div", { className: "customer-modal__spacer" }),
                h7(Button6, { variant: "outline", size: "small", onClick: () => setFill({ open: true, busy: false, error: "" }) }, t("fill.open")),
                h7(Button6, { variant: "outline", size: "small", onClick: () => onTalk("opener") }, t("talk.opener")),
                h7(Button6, { variant: "ghost", size: "small", onClick: () => onTalk("followup") }, t("talk.followup"))
              )
            ),
            h7(
              "div",
              { className: "customer-drawer__section" },
              h7("div", { className: "customer-drawer__section-title" }, t("drawer.basic")),
              h7(
                "div",
                { className: "customer-drawer__grid" },
                customer.region === "" ? null : h7("div", { className: "customer-drawer__label" }, t("table.region")),
                customer.region === "" ? null : h7("div", { className: "customer-drawer__value" }, customer.region),
                customer.address === void 0 || customer.address === "" ? null : h7("div", { className: "customer-drawer__label" }, t("drawer.address")),
                customer.address === void 0 || customer.address === "" ? null : h7("div", { className: "customer-drawer__value" }, customer.address),
                customer.industry === "" ? null : h7("div", { className: "customer-drawer__label" }, t("table.industry")),
                customer.industry === "" ? null : h7("div", { className: "customer-drawer__value" }, customer.industry),
                customer.scale === "" ? null : h7("div", { className: "customer-drawer__label" }, t("table.scale")),
                customer.scale === "" ? null : h7("div", { className: "customer-drawer__value" }, customer.scale),
                customer.products === "" ? null : h7("div", { className: "customer-drawer__label" }, t("table.products")),
                customer.products === "" ? null : h7("div", { className: "customer-drawer__value" }, customer.products),
                h7("div", { className: "customer-drawer__label" }, t("table.rating")),
                h7("div", { className: "customer-drawer__value" }, h7("span", { className: `customer-rating customer-rating--${customer.rating.toLowerCase()}` }, customer.rating)),
                customer.website === "" ? null : h7("div", { className: "customer-drawer__label" }, t("drawer.website")),
                customer.website === "" ? null : h7(
                  "div",
                  { className: "customer-drawer__row" },
                  h7("a", { className: "customer-drawer__value customer-drawer__value--link", href: customer.website, target: "_blank", rel: "noreferrer" }, customer.website),
                  h7("button", { type: "button", className: "customer-drawer__copylink", onClick: () => copy(customer.website, t("drawer.copied")) }, t("drawer.copy"))
                ),
                h7("div", { className: "customer-drawer__label" }, t("drawer.phone")),
                h7(
                  "div",
                  { className: "customer-drawer__row" },
                  h7(
                    "input",
                    {
                      className: "customer-input customer-drawer__phone-input",
                      value: phone,
                      placeholder: t("drawer.empty"),
                      onChange: (event) => setPhone(event.target.value),
                      onBlur: () => {
                        if (phone !== customer.phone) onUpdate({ phone });
                      },
                      onKeyDown: (event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          event.target.blur();
                        }
                      }
                    }
                  ),
                  phone === "" ? null : h7(Button6, { variant: "ghost", size: "small", onClick: () => copy(phone, t("drawer.copied")) }, t("drawer.copy")),
                  phone === "" ? null : h7("span", { className: "customer-muted" }, t("results.unverified"))
                ),
                customer.sourceUrl === "" ? null : h7("div", { className: "customer-drawer__label" }, t("results.source")),
                customer.sourceUrl === "" ? null : h7("a", { className: "customer-drawer__value customer-drawer__value--link", href: customer.sourceUrl, target: "_blank", rel: "noreferrer" }, customer.sourceTitle === "" ? customer.sourceUrl : customer.sourceTitle),
                customer.reason === "" ? null : h7("div", { className: "customer-drawer__label" }, t("results.reason")),
                customer.reason === "" ? null : h7("div", { className: "customer-drawer__value" }, customer.reason)
              )
            ),
            h7(
              "div",
              { className: "customer-drawer__section" },
              h7(
                "div",
                { className: "customer-drawer__row" },
                h7("span", { className: "customer-drawer__section-title" }, t("drawer.tags")),
                h7("div", { className: "customer-modal__spacer" }),
                h7(
                  Button6,
                  {
                    variant: "ghost",
                    size: "small",
                    onClick: () => copy(customer.name, t("drawer.copied"))
                  },
                  `${t("drawer.copy")} ${t("table.name")}`
                )
              ),
              h7(
                "div",
                { className: "customer-drawer__row" },
                customer.tags.map((tag) => h7(
                  "span",
                  {
                    key: tag,
                    className: "customer-tag customer-tag--removable",
                    title: t("drawer.delete"),
                    onClick: () => onUpdate({ tags: customer.tags.filter((item) => item !== tag) })
                  },
                  `${tag} \u2715`
                )),
                h7("input", {
                  className: "customer-input customer-drawer__tag-input",
                  value: tagInput,
                  placeholder: t("drawer.tagHint"),
                  onChange: (event) => setTagInput(event.target.value),
                  onKeyDown: (event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTag();
                    }
                  }
                })
              )
            ),
            h7(
              "div",
              { className: "customer-drawer__section" },
              h7(
                "div",
                { className: "customer-drawer__row" },
                h7("span", { className: "customer-drawer__section-title" }, `${t("contract.title")} ${contracts.length}`),
                h7("div", { className: "customer-modal__spacer" }),
                h7(
                  Button6,
                  { variant: "outline", size: "small", className: "customer-contract__add", onClick: () => onEditContract(null) },
                  t("contract.add")
                )
              ),
              contracts.length === 0 ? h7(
                "div",
                { className: "customer-contract__empty" },
                h7("div", { className: "customer-contract__empty-title" }, t("contract.empty")),
                h7("div", { className: "customer-muted" }, t("contract.emptyHint"))
              ) : h7(
                "div",
                { className: "customer-contracts" },
                orderedContracts.map((item) => h7(ContractCard, {
                  key: item.id,
                  t,
                  contract: item,
                  confirming: confirmContract === item.id,
                  onEdit: () => onEditContract(item),
                  onAskDelete: () => setConfirmContract(item.id),
                  onCancelDelete: () => setConfirmContract(""),
                  onDelete: () => {
                    setConfirmContract("");
                    onDeleteContract(item.id);
                  },
                  onUploadFiles: (files) => onUploadContractFiles(item.id, files),
                  onRemoveFile: (fileId) => onDeleteContractFile(item.id, fileId)
                }))
              )
            ),
            h7(
              "div",
              { className: "customer-drawer__section" },
              h7("div", { className: "customer-drawer__section-title" }, t("drawer.addFollowup")),
              h7(
                "div",
                { className: "customer-form" },
                h7(
                  "div",
                  { className: "customer-form__row" },
                  h7(
                    "select",
                    {
                      className: "customer-select",
                      value: channel,
                      onChange: (event) => setChannel(event.target.value)
                    },
                    CHANNELS2.map((item) => h7("option", { key: item, value: item }, t(channelKey2(item))))
                  ),
                  h7("input", {
                    className: "customer-input customer-drawer__date-input",
                    type: "date",
                    value: nextFollow,
                    title: t("drawer.nextFollow"),
                    onChange: (event) => setNextFollow(event.target.value)
                  })
                ),
                h7(
                  "div",
                  { className: "customer-quick" },
                  CHANNELS2.map((item) => h7(
                    "button",
                    {
                      key: item,
                      type: "button",
                      className: "customer-quick__item",
                      onClick: () => {
                        var _a;
                        setChannel(item);
                        setContent((_a = QUICK_NOTES2[item]) != null ? _a : "");
                      }
                    },
                    t(channelKey2(item))
                  ))
                ),
                h7("textarea", {
                  className: "customer-textarea",
                  value: content,
                  rows: 3,
                  placeholder: t("drawer.contentHint"),
                  onChange: (event) => setContent(event.target.value)
                }),
                h7(
                  "div",
                  { className: "customer-drawer__row" },
                  h7("div", { className: "customer-modal__spacer" }),
                  h7(
                    Button6,
                    {
                      variant: "primary",
                      size: "small",
                      disabled: content.trim() === "",
                      onClick: () => {
                        onAddFollowup({ channel, content, nextFollowAt: fromDateInput3(nextFollow) });
                        setContent("");
                      }
                    },
                    t("drawer.saveFollowup")
                  )
                )
              )
            ),
            h7(
              "div",
              { className: "customer-drawer__section" },
              h7("div", { className: "customer-drawer__section-title" }, `${t("drawer.followups")} ${ordered.length}`),
              ordered.length === 0 ? h7("div", { className: "customer-muted" }, t("drawer.noFollowup")) : h7(
                "div",
                { className: "customer-timeline" },
                ordered.map((item) => h7(
                  "div",
                  { key: item.id, className: "customer-timeline__item" },
                  h7(
                    "div",
                    { className: "customer-timeline__meta" },
                    h7("span", null, formatDateTime2(item.at)),
                    h7("span", null, t(channelKey2(item.channel))),
                    item.nextFollowAt > 0 ? h7("span", null, `${t("drawer.nextFollow")} ${formatDate3(item.nextFollowAt)}`) : null
                  ),
                  h7("div", { className: "customer-timeline__content" }, item.content)
                ))
              )
            ),
            h7(
              "div",
              { className: "customer-drawer__row" },
              confirming ? h7(
                "div",
                { className: "customer-drawer__confirm" },
                h7("span", { className: "customer-muted" }, t("drawer.deleteConfirm")),
                h7(Button6, { variant: "danger", size: "small", onClick: () => onDelete(customer.id) }, t("common.confirm")),
                h7(Button6, { variant: "ghost", size: "small", onClick: () => setConfirming(false) }, t("common.cancel"))
              ) : h7(Button6, { variant: "danger", size: "small", onClick: () => setConfirming(true) }, t("drawer.delete"))
            )
          )
        ),
        fill.open ? h7(FillDialog2, {
          t,
          busy: fill.busy,
          error: fill.error,
          onCancel: () => setFill({ open: false, busy: false, error: "" }),
          onSubmit: submitFill
        }) : null
      );
    };
  }
});

// src/client/styles.ts
var styles_exports = {};
__export(styles_exports, {
  styles: () => styles
});
var styles;
var init_styles = __esm({
  "src/client/styles.ts"() {
    styles = `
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
`;
  }
});

// src/client/locale.ts
var locale_exports = {};
__export(locale_exports, {
  NS: () => NS,
  dictionaries: () => dictionaries,
  en: () => en,
  zh: () => zh
});
var NS, zh, en, dictionaries;
var init_locale = __esm({
  "src/client/locale.ts"() {
    NS = "customer-crm";
    zh = {
      "panel.label": "\u83B7\u5BA2\u53F0",
      "search.placeholder": "\u63CF\u8FF0\u4F60\u8981\u627E\u7684\u5BA2\u6237\uFF0C\u4F8B\u5982\uFF1A\u4E34\u6C82\u5730\u533A\u9700\u8981\u677F\u6750\u7684\u4E2D\u5C0F\u578B\u5BB6\u5177\u5382",
      "search.lead": "\u4E00\u53E5\u8BDD\u63CF\u8FF0\u76EE\u6807\u5BA2\u6237\uFF0C\u68C0\u7D22\u540E\u6574\u7406\u6210\u5BA2\u6237\u540D\u5355",
      "search.shortcut": "Ctrl / \u2318 + Enter",
      "search.exampleLabel": "\u8BD5\u8BD5",
      "search.example1": "\u4E34\u6C82\u9700\u8981\u677F\u6750\u7684\u5BB6\u5177\u5382",
      "search.example2": "\u4F5B\u5C71\u505A\u5B9A\u5236\u67DC\u7684\u5DE5\u5382",
      "search.example3": "\u82CF\u5DDE\u65B0\u5F00\u7684\u7535\u5B50\u7EC4\u88C5\u5382",
      "search.run": "\u641C\u7D22",
      "search.running": "\u6B63\u5728\u641C\u7D22",
      "search.stop": "\u505C\u6B62",
      "search.region": "\u5730\u57DF",
      "search.regionHint": "\u5982 \u4E34\u6C82\u3001\u4F5B\u5C71",
      "search.scale": "\u89C4\u6A21",
      "search.scaleHint": "\u4E0D\u9650\u89C4\u6A21",
      "search.feature": "\u91C7\u8D2D\u7279\u5F81",
      "search.featureHint": "\u5982 \u6709\u65B0\u5382\u3001\u5728\u6269\u4EA7",
      "search.exclude": "\u6392\u9664\u8BCD",
      "search.excludeHint": "\u5982 \u8D38\u6613\u5546",
      "search.history": "\u641C\u7D22\u5386\u53F2",
      "search.historyEmpty": "\u8FD8\u6CA1\u6709\u641C\u7D22\u8BB0\u5F55",
      "search.model": "\u6A21\u578B",
      "search.modelSearch": "\u641C\u7D22\u6A21\u578B",
      "search.noModel": "\u672A\u914D\u7F6E\u6A21\u578B",
      "search.failed": "\u641C\u7D22\u6CA1\u8DD1\u901A",
      "search.emptyQuery": "\u5148\u5199\u4E00\u53E5\u4F60\u8981\u627E\u4EC0\u4E48\u5BA2\u6237",
      "results.found": "\u627E\u5230",
      "results.unit": "\u5BB6",
      "results.selected": "\u5DF2\u9009",
      "results.collect": "\u6536\u5F55\u5BA2\u6237",
      "results.clear": "\u6E05\u7A7A",
      "results.source": "\u6765\u6E90",
      "results.unverified": "\u672A\u9A8C\u8BC1",
      "results.verified": "\u5DF2\u6838\u5B9E",
      "results.enriching": "\u6B63\u5728\u8865\u5168\u5730\u5740\u4E0E\u7535\u8BDD",
      "results.reason": "\u63A8\u8350\u7406\u7531",
      "results.modelOnly": "\u8D44\u6599\u672A\u786E\u8BA4\uFF08\u6A21\u578B\u8865\u5145\uFF0C\u5EFA\u8BAE\u81EA\u884C\u6838\u5B9E\uFF09",
      "results.none": "\u8FD9\u6B21\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u5BA2\u6237\uFF0C\u6362\u4E2A\u8BF4\u6CD5\u518D\u8BD5",
      "library.empty": "\u8FD8\u6CA1\u6709\u5BA2\u6237\u3002\u53EF\u4EE5\u641C\u4E00\u6279\u3001\u624B\u5DE5\u6DFB\u52A0\uFF0C\u6216\u628A\u522B\u5904\u5BFC\u51FA\u7684 CSV \u5BFC\u8FDB\u6765\u3002",
      "library.emptyHint": "\u641C\u5230\u7684\u5BA2\u6237\u4E00\u952E\u6536\u5F55\uFF0C\u4E5F\u80FD\u76F4\u63A5\u6DFB\u52A0\u6216\u5BFC\u5165 CSV",
      "library.search": "\u641C\u7D22\u516C\u53F8\u540D\u3001\u4EA7\u54C1\u3001\u6807\u7B7E",
      "library.status": "\u72B6\u6001",
      "library.all": "\u5168\u90E8",
      "library.columns": "\u663E\u793A\u5217",
      "library.export": "\u5BFC\u51FA CSV",
      "library.add": "\u6DFB\u52A0\u5BA2\u6237",
      "library.import": "\u5BFC\u5165 CSV",
      "library.count": "\u5BB6\u5BA2\u6237",
      "library.noMatch": "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BA2\u6237",
      "table.name": "\u516C\u53F8\u540D",
      "table.region": "\u5730\u57DF",
      "table.industry": "\u7EC6\u5206\u884C\u4E1A",
      "table.scale": "\u89C4\u6A21",
      "table.products": "\u4E3B\u8425\u4EA7\u54C1",
      "table.status": "\u72B6\u6001",
      "table.contract": "\u7EF4\u62A4\u5408\u540C",
      "table.rating": "\u8BC4\u7EA7",
      "table.tags": "\u6807\u7B7E",
      "table.lastFollow": "\u6700\u8FD1\u8DDF\u8FDB",
      "table.nextFollow": "\u4E0B\u6B21\u8DDF\u8FDB",
      "table.source": "\u6765\u6E90",
      "table.reason": "\u63A8\u8350\u7406\u7531",
      "today.title": "\u4ECA\u5929\u8BE5\u8DDF\u8FDB",
      "today.view": "\u53EA\u770B\u8FD9\u4E9B",
      "status.pending": "\u5F85\u8054\u7CFB",
      "status.contacted": "\u5DF2\u8054\u7CFB",
      "status.quoted": "\u5DF2\u62A5\u4EF7",
      "status.won": "\u5DF2\u6210\u4EA4",
      "status.lost": "\u5DF2\u6D41\u5931",
      "channel.phone": "\u7535\u8BDD",
      "channel.wechat": "\u5FAE\u4FE1",
      "channel.visit": "\u62DC\u8BBF",
      "channel.quote": "\u62A5\u4EF7",
      "channel.mail": "\u90AE\u4EF6",
      "drawer.title": "\u5BA2\u6237\u8BE6\u60C5",
      "drawer.basic": "\u57FA\u672C\u4FE1\u606F",
      "drawer.address": "\u5730\u5740",
      "drawer.website": "\u5B98\u7F51",
      "drawer.phone": "\u7535\u8BDD",
      "drawer.copy": "\u590D\u5236",
      "drawer.copied": "\u5DF2\u590D\u5236",
      "drawer.followups": "\u8DDF\u8FDB\u8BB0\u5F55",
      "drawer.noFollowup": "\u8FD8\u6CA1\u6709\u8DDF\u8FDB\u8BB0\u5F55",
      "drawer.addFollowup": "\u8BB0\u4E00\u6761\u8DDF\u8FDB",
      "drawer.channel": "\u65B9\u5F0F",
      "drawer.content": "\u5185\u5BB9",
      "drawer.contentHint": "\u4F8B\u5982\uFF1A\u7535\u8BDD\u65E0\u4EBA\u63A5\uFF0C\u660E\u5929\u4E0A\u5348\u518D\u6253",
      "drawer.nextFollow": "\u4E0B\u6B21\u8DDF\u8FDB",
      "drawer.saveFollowup": "\u4FDD\u5B58\u8DDF\u8FDB",
      "drawer.talk": "\u751F\u6210\u8BDD\u672F",
      "drawer.delete": "\u5220\u9664\u5BA2\u6237",
      "drawer.deleteConfirm": "\u5220\u9664\u540E\u8DDF\u8FDB\u8BB0\u5F55\u4E00\u8D77\u6D88\u5931\uFF0C\u786E\u5B9A\u5417\uFF1F",
      "drawer.note": "\u5907\u6CE8",
      "drawer.tags": "\u6807\u7B7E",
      "drawer.tagHint": "\u8F93\u5165\u540E\u56DE\u8F66\u6DFB\u52A0",
      "fill.open": "\u7C98\u8D34\u9875\u9762\u8865\u5168",
      "fill.title": "\u4ECE\u9875\u9762\u5185\u5BB9\u8865\u5168",
      "fill.hint": "\u5728\u7231\u4F01\u67E5\u3001\u5929\u773C\u67E5\u8FD9\u7C7B\u9875\u9762\u5168\u9009\u590D\u5236\uFF08Ctrl+A / Ctrl+C\uFF09\uFF0C\u7C98\u8D34\u8FDB\u6765\uFF0C\u81EA\u52A8\u8BC6\u522B\u7535\u8BDD\u3001\u5730\u5740\u3001\u5B98\u7F51\u3001\u6CD5\u4EBA\u3001\u90AE\u7BB1\u3002",
      "fill.placeholder": "\u628A\u9875\u9762\u4E0A\u7684\u516C\u53F8\u4FE1\u606F\u6574\u6BB5\u7C98\u8FDB\u6765",
      "fill.save": "\u8BC6\u522B\u5E76\u8865\u5168",
      "fill.busy": "\u8BC6\u522B\u4E2D",
      "fill.done": "\u5DF2\u8865\u5168\u5BA2\u6237\u8D44\u6599",
      "drawer.close": "\u5173\u95ED",
      "drawer.empty": "\u672A\u586B\u5199",
      "contract.title": "\u7EF4\u62A4\u5408\u540C",
      "contract.add": "\u8BB0\u4E00\u4EFD\u5408\u540C",
      "contract.new": "\u65B0\u589E\u7EF4\u62A4\u5408\u540C",
      "contract.edit": "\u7F16\u8F91\u5408\u540C",
      "contract.save": "\u4FDD\u5B58\u5408\u540C",
      "contract.saved": "\u7EF4\u62A4\u5408\u540C\u5DF2\u4FDD\u5B58",
      "contract.deleted": "\u7EF4\u62A4\u5408\u540C\u5DF2\u5220\u9664",
      "contract.delete": "\u5220\u9664",
      "contract.deleteConfirm": "\u5220\u9664\u8FD9\u4EFD\u5408\u540C\uFF1F",
      "contract.empty": "\u8FD8\u6CA1\u6709\u7EF4\u62A4\u5408\u540C",
      "contract.emptyHint": "\u7B7E\u4E0B\u7684\u7EF4\u62A4\u3001\u4FDD\u517B\u3001\u7EED\u4FDD\u5408\u540C\u8BB0\u5728\u8FD9\u91CC\uFF0C\u5FEB\u5230\u671F\u4F1A\u63D0\u9192",
      "contract.name": "\u5408\u540C\u540D\u79F0",
      "contract.nameHint": "\u4F8B\u5982\uFF1A2026 \u5E74\u5EA6\u8BBE\u5907\u7EF4\u62A4",
      "contract.no": "\u5408\u540C\u7F16\u53F7",
      "contract.noHint": "\u4F8B\u5982\uFF1AHT-2026-018",
      "contract.start": "\u670D\u52A1\u5F00\u59CB",
      "contract.end": "\u670D\u52A1\u5230\u671F",
      "contract.period": "\u670D\u52A1\u671F",
      "contract.amount": "\u5408\u540C\u91D1\u989D",
      "contract.amountHint": "\u4F8B\u5982\uFF1A3.6 \u4E07/\u5E74",
      "contract.note": "\u670D\u52A1\u5185\u5BB9",
      "contract.noteHint": "\u4F8B\u5982\uFF1A\u6BCF\u5B63\u5EA6\u4E0A\u95E8\u4FDD\u517B\u4E00\u6B21\uFF0C\u542B\u6613\u635F\u4EF6",
      "contract.openEnd": "\u957F\u671F\u6709\u6548",
      "contract.none": "\u6CA1\u6709\u5408\u540C",
      "contract.dayAfter": "\u5929\u540E\u5230\u671F",
      "contract.state.open": "\u957F\u671F\u6709\u6548",
      "contract.state.active": "\u670D\u52A1\u4E2D",
      "contract.state.expiring": "\u5373\u5C06\u5230\u671F",
      "contract.state.expired": "\u5DF2\u5230\u671F",
      "contract.state.pending": "\u672A\u5F00\u59CB",
      "contract.noDue": "\u8FD1 30 \u5929\u6CA1\u6709\u8981\u7EED\u7B7E\u7684\u5408\u540C",
      "contract.noDueHint": "\u5408\u540C\u5230\u671F\u524D 30 \u5929\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC",
      "contract.upload": "\u4E0A\u4F20\u9644\u4EF6",
      "contract.uploadHint": "\u5408\u540C\u626B\u63CF\u4EF6\u3001PDF\u3001\u7167\u7247\u90FD\u53EF\u4EE5\uFF0C\u5355\u4E2A\u4E0D\u8D85\u8FC7 25 MB\uFF0C\u5B58\u5728\u6570\u636E\u6587\u4EF6\u65C1\u7684 attachments \u6587\u4EF6\u5939",
      "contract.noFile": "\u8FD8\u6CA1\u6709\u9644\u4EF6",
      "contract.fileDelete": "\u5220\u9664\u9644\u4EF6",
      "contract.fileDeleteConfirm": "\u5220\u9664\u8FD9\u4EFD\u9644\u4EF6\uFF1F",
      "contract.uploaded": "\u9644\u4EF6\u5DF2\u4E0A\u4F20",
      "contract.fileDeleted": "\u9644\u4EF6\u5DF2\u5220\u9664",
      "collect.title": "\u6536\u5F55\u5BA2\u6237",
      "collect.tab": "\u6536\u5F55\u5230\u5206\u7EC4",
      "collect.all": "\u5168\u90E8\u6536\u5F55",
      "collect.selected": "\u53EA\u6536\u5F55\u52FE\u9009\u7684",
      "collect.hint": "\u5DF2\u5B58\u5728\u7684\u516C\u53F8\u4F1A\u81EA\u52A8\u8DF3\u8FC7",
      "collect.done": "\u5DF2\u6536\u5F55",
      "collect.skipped": "\u5DF2\u8DF3\u8FC7\u91CD\u590D",
      "add.title": "\u6DFB\u52A0\u5BA2\u6237",
      "add.tab": "\u6536\u5F55\u5230\u5206\u7EC4",
      "add.nameHint": "\u4F8B\u5982\uFF1A\u5170\u5C71\u533A\u6052\u4FE1\u677F\u4E1A\u6709\u9650\u516C\u53F8",
      "add.tagsHint": "\u591A\u4E2A\u6807\u7B7E\u7528\u987F\u53F7\u6216\u9017\u53F7\u5206\u5F00",
      "add.noteHint": "\u4F8B\u5982\uFF1A\u5C55\u4F1A\u8BA4\u8BC6\uFF0C\u91C7\u8D2D\u5728\u7B49\u62A5\u4EF7",
      "add.save": "\u4FDD\u5B58\u5BA2\u6237",
      "add.done": "\u5DF2\u6DFB\u52A0\u5BA2\u6237",
      "import.title": "\u5BFC\u5165\u5BA2\u6237",
      "import.pick": "\u9009\u62E9 CSV \u6587\u4EF6\uFF08\u53EF\u591A\u9009\uFF09",
      "import.empty": "\u8FD8\u6CA1\u6709\u9009\u6587\u4EF6\u3002\u522B\u5904\u5BFC\u51FA\u7684 CSV \u90FD\u53EF\u4EE5\u76F4\u63A5\u9009\u8FDB\u6765\u3002",
      "import.target": "\u5BFC\u5165\u5230",
      "import.targetHint": "\u9ED8\u8BA4\u6309\u6587\u4EF6\u540D\u5206\u7EC4\u5EFA\u7EC4\uFF1B\u4E5F\u53EF\u4EE5\u5168\u90E8\u5BFC\u5165\u5230\u67D0\u4E2A\u5DF2\u6709\u5206\u7EC4",
      "import.byFile": "\u6309\u6587\u4EF6\u540D\u5206\u7EC4\u5EFA\u7EC4",
      "import.save": "\u5BFC\u5165",
      "import.reading": "\u6B63\u5728\u8BFB\u53D6",
      "import.done": "\u5DF2\u5BFC\u5165",
      "import.skipped": "\u8DF3\u8FC7\u91CD\u590D",
      "rename.title": "\u91CD\u547D\u540D\u5206\u7EC4",
      "rename.label": "\u5206\u7EC4\u540D",
      "columns.title": "\u663E\u793A\u7684\u5217",
      "columns.hint": "\u516C\u53F8\u540D\u56FA\u5B9A\u663E\u793A",
      "settings.title": "\u8BBE\u7F6E",
      "settings.dataPath": "\u6570\u636E\u6587\u4EF6\u8DEF\u5F84",
      "settings.chooseFolder": "\u9009\u62E9\u6587\u4EF6\u5939",
      "settings.openFolder": "\u6253\u5F00\u6240\u5728\u6587\u4EF6\u5939",
      "settings.backup": "\u6BCF\u6B21\u542F\u52A8\u81EA\u52A8\u5907\u4EFD\u8BE5\u6587\u4EF6\uFF0C\u4FDD\u7559\u6700\u8FD1 7 \u4EFD",
      "settings.switchHint": "\u9009\u62E9\u7A7A\u6587\u4EF6\u5939\u4F1A\u628A\u5F53\u524D\u5BA2\u6237\u590D\u5236\u8FC7\u53BB\uFF1B\u9009\u62E9\u5DF2\u6709 customers.json \u7684\u6587\u4EF6\u5939\u4F1A\u76F4\u63A5\u52A0\u8F7D\u91CC\u9762\u7684\u5BA2\u6237\u3002\u5408\u540C\u9644\u4EF6\u4E00\u8D77\u590D\u5236\u3002",
      "settings.save": "\u4FDD\u5B58",
      "talk.title": "\u751F\u6210\u8BDD\u672F",
      "talk.opener": "\u5F00\u573A\u767D",
      "talk.followup": "\u8DDF\u8FDB\u8BDD\u672F",
      "talk.empty": "\u70B9\u4E0B\u9762\u7684\u6309\u94AE\uFF0C\u57FA\u4E8E\u8FD9\u5BB6\u5BA2\u6237\u7684\u4FE1\u606F\u751F\u6210\u4E00\u6BB5\u53EF\u4EE5\u76F4\u63A5\u53D1\u51FA\u53BB\u7684\u8BDD",
      "talk.generate": "\u751F\u6210",
      "talk.copy": "\u590D\u5236",
      "common.cancel": "\u53D6\u6D88",
      "common.confirm": "\u786E\u5B9A",
      "common.save": "\u4FDD\u5B58",
      "common.delete": "\u5220\u9664",
      "common.loading": "\u52A0\u8F7D\u4E2D",
      "common.retry": "\u91CD\u8BD5",
      "common.close": "\u5173\u95ED",
      "common.never": "\u2014",
      "followup.saved": "\u5DF2\u8BB0\u5F55\u672C\u6B21\u8DDF\u8FDB",
      "stats.total": "\u5BA2\u6237",
      "stats.week": "\u672C\u5468\u65B0\u589E",
      "top.back": "\u8FD4\u56DE\u5DE5\u4F5C\u53F0",
      "rail.groups": "\u5206\u7EC4",
      "rail.follow": "\u8DDF\u8FDB",
      "rail.contracts": "\u7EF4\u62A4\u5408\u540C",
      "rail.renew": "\u5408\u540C\u5F85\u7EED\u7B7E",
      "rail.renewHint": "\u70B9\u8FD9\u91CC\u53EA\u770B\u8FD9\u4E9B",
      "rail.more": "\u5206\u7EC4\u64CD\u4F5C",
      "rail.rename": "\u91CD\u547D\u540D\u5206\u7EC4",
      "rail.delete": "\u5220\u9664\u5206\u7EC4",
      "rail.deleteHint": "\u5206\u7EC4\u91CC\u7684\u5BA2\u6237\u548C\u8DDF\u8FDB\u8BB0\u5F55\u4F1A\u4E00\u8D77\u5220\u9664\uFF0C\u5220\u4E86\u5C31\u627E\u4E0D\u56DE\u6765\u3002",
      "rail.deleted": "\u5DF2\u5220\u9664\u5206\u7EC4",
      "rail.today": "\u4ECA\u5929\u8BE5\u8DDF\u8FDB",
      "rail.todayHint": "\u70B9\u8FD9\u91CC\u53EA\u770B\u8FD9\u4E9B",
      "rail.todayBack": "\u70B9\u8FD9\u91CC\u770B\u5168\u90E8",
      "rail.dataFile": "\u6570\u636E\u6587\u4EF6",
      "rail.empty": "\u8FD8\u6CA1\u6709\u5206\u7EC4\uFF0C\u5148\u5728\u4E0A\u9762\u641C\u4E00\u6279\u5BA2\u6237"
    };
    en = {
      "panel.label": "Customer desk",
      "search.placeholder": "Describe the customers you want, e.g. mid-size furniture factories near Linyi that buy boards",
      "search.lead": "Describe the buyers you want, then turn the results into a list",
      "search.shortcut": "Ctrl / \u2318 + Enter",
      "search.exampleLabel": "Try",
      "search.example1": "Furniture factories near Linyi that buy boards",
      "search.example2": "Custom cabinet makers in Foshan",
      "search.example3": "New electronics assembly plants in Suzhou",
      "search.run": "Search",
      "search.running": "Searching",
      "search.stop": "Stop",
      "search.region": "Region",
      "search.regionHint": "e.g. Linyi",
      "search.scale": "Size",
      "search.scaleHint": "Any size",
      "search.feature": "Buying signal",
      "search.featureHint": "e.g. new plant, expanding",
      "search.exclude": "Exclude",
      "search.excludeHint": "e.g. traders",
      "search.history": "History",
      "search.historyEmpty": "No searches yet",
      "search.model": "Model",
      "search.modelSearch": "Filter models",
      "search.noModel": "No model configured",
      "search.failed": "Search failed",
      "search.emptyQuery": "Describe the customers you are looking for first",
      "results.found": "Found",
      "results.unit": "",
      "results.selected": "selected",
      "results.collect": "Collect",
      "results.clear": "Clear",
      "results.source": "Source",
      "results.unverified": "unverified",
      "results.reason": "Why",
      "results.modelOnly": "Unverified (model-supplied)",
      "results.none": "Nothing matched. Try another wording.",
      "library.empty": "No customers yet. Search above, add one by hand, or import a CSV exported elsewhere.",
      "library.emptyHint": "Collect what you find, or add and import directly",
      "library.search": "Search name, product, tag",
      "library.status": "Status",
      "library.all": "All",
      "library.columns": "Columns",
      "library.export": "Export CSV",
      "library.add": "Add customer",
      "library.import": "Import CSV",
      "library.count": "customers",
      "library.noMatch": "No customer matches the filters",
      "table.name": "Company",
      "table.region": "Region",
      "table.industry": "Industry",
      "table.scale": "Size",
      "table.products": "Products",
      "table.status": "Status",
      "table.contract": "Contract",
      "table.rating": "Rating",
      "table.tags": "Tags",
      "table.lastFollow": "Last contact",
      "table.nextFollow": "Next contact",
      "table.source": "Source",
      "table.reason": "Why",
      "today.title": "Follow up today",
      "today.view": "Show these",
      "status.pending": "To contact",
      "status.contacted": "Contacted",
      "status.quoted": "Quoted",
      "status.won": "Won",
      "status.lost": "Lost",
      "channel.phone": "Call",
      "channel.wechat": "WeChat",
      "channel.visit": "Visit",
      "channel.quote": "Quote",
      "channel.mail": "Email",
      "drawer.title": "Customer",
      "drawer.basic": "Details",
      "drawer.address": "Address",
      "drawer.website": "Website",
      "drawer.phone": "Phone",
      "drawer.copy": "Copy",
      "drawer.copied": "Copied",
      "drawer.followups": "Follow-ups",
      "drawer.noFollowup": "No follow-up yet",
      "drawer.addFollowup": "Log a follow-up",
      "drawer.channel": "Channel",
      "drawer.content": "Note",
      "drawer.contentHint": "e.g. No answer, retry tomorrow morning",
      "drawer.nextFollow": "Next contact",
      "drawer.saveFollowup": "Save",
      "drawer.talk": "Draft message",
      "drawer.delete": "Delete customer",
      "drawer.deleteConfirm": "Deleting removes its follow-ups too. Continue?",
      "drawer.note": "Memo",
      "drawer.tags": "Tags",
      "drawer.tagHint": "Press Enter to add",
      "fill.open": "Fill from page",
      "fill.title": "Fill from page text",
      "fill.hint": "Open the company page (e.g. aiqicha, tianyancha), select all and copy, then paste here \u2014 phone, address, website, legal person and email are picked out automatically.",
      "fill.placeholder": "Paste the company block from that page",
      "fill.save": "Read and fill",
      "fill.busy": "Reading",
      "fill.done": "Customer details filled",
      "drawer.close": "Close",
      "drawer.empty": "Not filled",
      "contract.title": "Maintenance contracts",
      "contract.add": "Add contract",
      "contract.new": "New maintenance contract",
      "contract.edit": "Edit contract",
      "contract.save": "Save contract",
      "contract.saved": "Contract saved",
      "contract.deleted": "Contract deleted",
      "contract.delete": "Delete",
      "contract.deleteConfirm": "Delete this contract?",
      "contract.empty": "No maintenance contract yet",
      "contract.emptyHint": "Log service and renewal contracts here, expiring ones are flagged",
      "contract.name": "Contract name",
      "contract.nameHint": "e.g. 2026 equipment maintenance",
      "contract.no": "Contract no.",
      "contract.noHint": "e.g. HT-2026-018",
      "contract.start": "Starts",
      "contract.end": "Expires",
      "contract.period": "Term",
      "contract.amount": "Amount",
      "contract.amountHint": "e.g. 36k a year",
      "contract.note": "Scope",
      "contract.noteHint": "e.g. quarterly on-site service, spare parts included",
      "contract.openEnd": "Open ended",
      "contract.none": "No contract",
      "contract.dayAfter": "days to expiry",
      "contract.state.open": "Open ended",
      "contract.state.active": "Active",
      "contract.state.expiring": "Expiring",
      "contract.state.expired": "Expired",
      "contract.state.pending": "Not started",
      "contract.noDue": "Nothing renews in the next 30 days",
      "contract.noDueHint": "Contracts show up here 30 days before they end",
      "contract.upload": "Attach files",
      "contract.uploadHint": "Scans, PDFs or photos, up to 25 MB each, kept in the attachments folder next to the data file",
      "contract.noFile": "No attachment yet",
      "contract.fileDelete": "Delete attachment",
      "contract.fileDeleteConfirm": "Delete this attachment?",
      "contract.uploaded": "Attachment uploaded",
      "contract.fileDeleted": "Attachment deleted",
      "collect.title": "Collect customers",
      "collect.tab": "Collect into group",
      "collect.all": "Collect all",
      "collect.selected": "Collect selected",
      "collect.hint": "Existing companies are skipped automatically",
      "collect.done": "collected",
      "collect.skipped": "duplicates skipped",
      "add.title": "Add customer",
      "add.tab": "Group",
      "add.nameHint": "e.g. Hengxin Board Co., Ltd.",
      "add.tagsHint": "Separate tags with commas",
      "add.noteHint": "e.g. Met at the expo, waiting for a quote",
      "add.save": "Save customer",
      "add.done": "Customer added",
      "import.title": "Import customers",
      "import.pick": "Choose CSV files (multiple allowed)",
      "import.empty": "No file yet. Any CSV exported from the desk can be picked here.",
      "import.target": "Import into",
      "import.targetHint": "By default each file creates a group named after it; you can also put everything into one group",
      "import.byFile": "One group per file name",
      "import.save": "Import",
      "import.reading": "Reading",
      "import.done": "imported",
      "import.skipped": "duplicates skipped",
      "rename.title": "Rename group",
      "rename.label": "Group name",
      "columns.title": "Visible columns",
      "columns.hint": "Company always shows",
      "settings.title": "Settings",
      "settings.dataPath": "Data file path",
      "settings.chooseFolder": "Choose folder",
      "settings.openFolder": "Open folder",
      "settings.backup": "A backup is written at startup, keeping the latest 7",
      "settings.switchHint": "An empty folder receives a copy of the current file; a folder that already has customers.json loads its customers. Contract attachments come along.",
      "settings.save": "Save",
      "talk.title": "Draft message",
      "talk.opener": "Opening message",
      "talk.followup": "Follow-up message",
      "talk.empty": "Generate a ready-to-send message from this customer",
      "talk.generate": "Generate",
      "talk.copy": "Copy",
      "common.cancel": "Cancel",
      "common.confirm": "OK",
      "common.save": "Save",
      "common.delete": "Delete",
      "common.loading": "Loading",
      "common.retry": "Retry",
      "common.close": "Close",
      "common.never": "\u2014",
      "followup.saved": "Follow-up saved",
      "stats.total": "Customers",
      "stats.week": "Added this week",
      "top.back": "Back to workbench",
      "rail.groups": "Groups",
      "rail.follow": "Follow-up",
      "rail.contracts": "Contracts",
      "rail.renew": "Contracts to renew",
      "rail.renewHint": "Show only these",
      "rail.more": "Group actions",
      "rail.rename": "Rename group",
      "rail.delete": "Delete group",
      "rail.deleteHint": "Customers and follow-ups in this group are deleted too.",
      "rail.deleted": "Group deleted",
      "rail.today": "Follow up today",
      "rail.todayHint": "Show only these",
      "rail.todayBack": "Show all",
      "rail.dataFile": "Data file",
      "rail.empty": "No group yet. Search above first."
    };
    dictionaries = { zh, en };
  }
});

// src/client/workspace.tsx
var workspace_exports = {};
__export(workspace_exports, {
  CustomerWorkspace: () => CustomerWorkspace
});
var h8, useCallback, useEffect6, useMemo, useRef3, useState6, getJson2, post2, exportUrl2, searchSession2, useSearchSession2, Button7, Toast2, copyText3, endOfToday3, Icon8, readFileBase642, SearchPanel2, ResultsPanel2, CustomerTable2, GroupRail2, CustomerDrawer2, CollectDialog2, RenameDialog2, DeleteTabDialog2, ColumnsDialog2, SettingsDialog2, TalkDialog2, AddCustomerDialog2, ImportDialog2, ContractDialog2, contractDue2, styles2, zh2, pickDefaultModel, CustomerWorkspace;
var init_workspace = __esm({
  "src/client/workspace.tsx"() {
    ({ createElement: h8, useCallback, useEffect: useEffect6, useMemo, useRef: useRef3, useState: useState6 } = require("react"));
    ({ getJson: getJson2, post: post2, exportUrl: exportUrl2 } = (init_api(), __toCommonJS(api_exports)));
    ({ searchSession: searchSession2, useSearchSession: useSearchSession2 } = (init_search_session(), __toCommonJS(search_session_exports)));
    ({ Button: Button7, Toast: Toast2, copyText: copyText3, endOfToday: endOfToday3, Icon: Icon8, readFileBase64: readFileBase642 } = (init_ui(), __toCommonJS(ui_exports)));
    ({ SearchPanel: SearchPanel2 } = (init_search_panel(), __toCommonJS(search_panel_exports)));
    ({ ResultsPanel: ResultsPanel2 } = (init_results(), __toCommonJS(results_exports)));
    ({ CustomerTable: CustomerTable2 } = (init_library(), __toCommonJS(library_exports)));
    ({ GroupRail: GroupRail2 } = (init_rail(), __toCommonJS(rail_exports)));
    ({ CustomerDrawer: CustomerDrawer2 } = (init_drawer(), __toCommonJS(drawer_exports)));
    ({ CollectDialog: CollectDialog2, RenameDialog: RenameDialog2, DeleteTabDialog: DeleteTabDialog2, ColumnsDialog: ColumnsDialog2, SettingsDialog: SettingsDialog2, TalkDialog: TalkDialog2, AddCustomerDialog: AddCustomerDialog2, ImportDialog: ImportDialog2, ContractDialog: ContractDialog2 } = (init_dialogs(), __toCommonJS(dialogs_exports)));
    ({ contractDue: contractDue2 } = (init_constants(), __toCommonJS(constants_exports)));
    ({ styles: styles2 } = (init_styles(), __toCommonJS(styles_exports)));
    ({ zh: zh2 } = (init_locale(), __toCommonJS(locale_exports)));
    pickDefaultModel = (catalog) => {
      for (const provider of catalog.providers) {
        const first = provider.models[0];
        if (first !== void 0) return { provider: provider.id, model: first.id };
      }
      return null;
    };
    CustomerWorkspace = (props) => {
      var _a, _b, _c;
      const t = typeof props.t === "function" ? props.t : (key) => {
        var _a2;
        return (_a2 = zh2[key]) != null ? _a2 : key;
      };
      const onBack = typeof props.onBack === "function" ? props.onBack : () => {
      };
      const [snapshot, setSnapshot] = useState6(null);
      const [catalog, setCatalog] = useState6({ providers: [], last: null });
      const session = useSearchSession2();
      const { query, filters, model, searching, phase, error: searchError, result, selected } = session;
      const [activeTab, setActiveTab] = useState6(null);
      const [keyword, setKeyword] = useState6("");
      const [status, setStatus] = useState6("");
      const [showingToday, setShowingToday] = useState6(false);
      const [showingRenew, setShowingRenew] = useState6(false);
      const [drawerId, setDrawerId] = useState6(null);
      const [dialog, setDialog] = useState6(null);
      const [toast, setToast] = useState6("");
      const [busy, setBusy] = useState6(false);
      const [error, setError] = useState6("");
      const [talk, setTalk] = useState6({ text: "", loading: false, error: "" });
      const toastTimer = useRef3(null);
      const showToast = useCallback((message) => {
        setToast(String(message));
        clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(""), 2800);
      }, []);
      useEffect6(() => () => {
        clearTimeout(toastTimer.current);
      }, []);
      const applySnapshot = useCallback((data) => {
        setSnapshot(data);
        setActiveTab((current) => {
          var _a2, _b2;
          return current !== null && data.tabs.some((tab) => tab.id === current) ? current : (_b2 = (_a2 = data.tabs[0]) == null ? void 0 : _a2.id) != null ? _b2 : null;
        });
      }, []);
      useEffect6(() => {
        let alive = true;
        const load = async () => {
          var _a2;
          try {
            const [data, models] = await Promise.all([getJson2("state"), getJson2("models")]);
            if (!alive) return;
            applySnapshot(data);
            setCatalog(models);
            if (searchSession2.get().model === null) searchSession2.setModel((_a2 = models.last) != null ? _a2 : pickDefaultModel(models));
          } catch (loadError) {
            if (alive) showToast(loadError.message);
          }
        };
        void load();
        return () => {
          alive = false;
        };
      }, [applySnapshot, showToast]);
      useEffect6(() => {
        const handle = (event) => {
          if (event.key !== "Escape") return;
          if (document.querySelector(".customer-model__menu, .customer-rail__menu") !== null) return;
          if (dialog === null && drawerId === null) onBack();
        };
        window.addEventListener("keydown", handle);
        return () => window.removeEventListener("keydown", handle);
      }, [dialog, drawerId, onBack]);
      const chooseModel = useCallback((next) => {
        searchSession2.setModel(next);
        void post2("settings.set", { lastModel: next }).then(setSnapshot).catch(() => {
        });
      }, []);
      const runSearch = useCallback(() => {
        const current = searchSession2.get();
        if (current.query.trim() === "") {
          showToast(t("search.emptyQuery"));
          return;
        }
        void searchSession2.start({
          body: { query: current.query, filters: current.filters, model: current.model },
          failureMessage: t("search.failed")
        });
      }, [showToast, t]);
      const stopSearch = () => {
        searchSession2.stop();
      };
      const toggleSelected = (name) => {
        const next = new Set(searchSession2.get().selected);
        if (next.has(name)) next.delete(name);
        else next.add(name);
        searchSession2.setSelected(next);
      };
      const toggleAll = (checked) => {
        if (result === null) return;
        searchSession2.setSelected(checked ? new Set(result.customers.map((item) => item.name)) : /* @__PURE__ */ new Set());
      };
      const submitCollect = async (mode, tabName) => {
        var _a2;
        if (result === null) return;
        const list = mode === "all" ? result.customers : result.customers.filter((item) => selected.has(item.name));
        setBusy(true);
        setError("");
        try {
          const data = await post2("collect", { tabName, keyword: query, searchId: result.searchId, customers: list });
          applySnapshot(data);
          setDialog(null);
          searchSession2.clearResult();
          setShowingToday(false);
          if (typeof data.tabId === "string") setActiveTab(data.tabId);
          showToast(`${t("collect.done")} ${(_a2 = data.added) != null ? _a2 : 0}${data.skipped && data.skipped.length > 0 ? ` \xB7 ${t("collect.skipped")} ${data.skipped.length}` : ""}`);
        } catch (collectError) {
          setError(collectError.message);
        } finally {
          setBusy(false);
        }
      };
      const submitCreate = async (payload) => {
        setBusy(true);
        setError("");
        try {
          const data = await post2("customer.create", { tabName: payload.tabName, customer: payload.customer });
          applySnapshot(data);
          setDialog(null);
          setShowingToday(false);
          if (typeof data.tabId === "string") setActiveTab(data.tabId);
          showToast(t("add.done"));
        } catch (createError) {
          setError(createError.message);
        } finally {
          setBusy(false);
        }
      };
      const submitImport = async (files, tabName) => {
        setBusy(true);
        setError("");
        try {
          const data = await post2("import.csv", { files, tabName });
          const added = Number(data.added) || 0;
          const skipped = Array.isArray(data.skipped) ? data.skipped.length : 0;
          applySnapshot(data);
          setDialog(null);
          setShowingToday(false);
          if (typeof data.tabId === "string" && data.tabId !== "") setActiveTab(data.tabId);
          showToast(added === 0 && skipped > 0 ? `${t("import.skipped")} ${skipped}` : `${t("import.done")} ${added}${skipped > 0 ? ` \xB7 ${t("import.skipped")} ${skipped}` : ""}`);
        } catch (importError) {
          setError(importError.message);
        } finally {
          setBusy(false);
        }
      };
      const updateCustomer = async (id, patch) => {
        try {
          applySnapshot(await post2("customer.update", { id, patch }));
        } catch (updateError) {
          showToast(updateError.message);
        }
      };
      const fillCustomer = async (id, text) => {
        applySnapshot(await post2("customer.fill", { id, text }));
        showToast(t("fill.done"));
      };
      const addFollowup = async (payload) => {
        try {
          setSnapshot(await post2("followup.add", { customerId: drawerId, ...payload }));
          showToast(t("followup.saved"));
        } catch (followupError) {
          showToast(followupError.message);
        }
      };
      const removeCustomer = async (id) => {
        try {
          applySnapshot(await post2("customer.delete", { id }));
          setDrawerId(null);
        } catch (deleteError) {
          showToast(deleteError.message);
        }
      };
      const saveContract = async (payload) => {
        const { files = [], ...contract } = payload;
        setBusy(true);
        setError("");
        let data;
        try {
          data = await post2("contract.save", { customerId: drawerId, contract });
        } catch (contractError) {
          setError(contractError.message);
          setBusy(false);
          return;
        }
        applySnapshot(data);
        setDialog(null);
        try {
          for (const file of files) {
            const content = await readFileBase642(file);
            applySnapshot(await post2("contract.file.add", { contractId: data.contractId, file: { name: file.name, content } }));
          }
          showToast(t("contract.saved"));
        } catch (uploadError) {
          showToast(uploadError.message);
        } finally {
          setBusy(false);
        }
      };
      const removeContract = async (id) => {
        try {
          applySnapshot(await post2("contract.delete", { id }));
          showToast(t("contract.deleted"));
        } catch (contractError) {
          showToast(contractError.message);
        }
      };
      const uploadContractFiles = async (contractId, files) => {
        try {
          for (const file of files) {
            const content = await readFileBase642(file);
            applySnapshot(await post2("contract.file.add", { contractId, file: { name: file.name, content } }));
          }
          showToast(t("contract.uploaded"));
        } catch (uploadError) {
          showToast(uploadError.message);
        }
      };
      const removeContractFile = async (contractId, fileId) => {
        try {
          applySnapshot(await post2("contract.file.delete", { contractId, fileId }));
          showToast(t("contract.fileDeleted"));
        } catch (fileError) {
          showToast(fileError.message);
        }
      };
      const submitRename = async (name) => {
        setBusy(true);
        setError("");
        try {
          applySnapshot(await post2("tab.rename", { id: dialog.tab.id, name }));
          setDialog(null);
        } catch (renameError) {
          setError(renameError.message);
        } finally {
          setBusy(false);
        }
      };
      const removeTab = async (id) => {
        setBusy(true);
        setError("");
        try {
          applySnapshot(await post2("tab.delete", { id }));
          setDialog(null);
          setShowingToday(false);
          showToast(t("rail.deleted"));
        } catch (deleteError) {
          setError(deleteError.message);
        } finally {
          setBusy(false);
        }
      };
      const saveColumns = async (columns) => {
        try {
          applySnapshot(await post2("settings.set", { columns }));
          setDialog(null);
        } catch (columnsError) {
          showToast(columnsError.message);
        }
      };
      const saveSettings = async (dataPath) => {
        setBusy(true);
        setError("");
        try {
          applySnapshot(await post2("settings.set", { dataPath }));
          setDialog(null);
        } catch (settingsError) {
          setError(settingsError.message);
        } finally {
          setBusy(false);
        }
      };
      const pickFolder = async () => {
        try {
          const data = await post2("pick-folder", {});
          if (typeof data.path === "string" && data.path !== "") return data.path;
          if (typeof data.message === "string" && data.message !== "") showToast(data.message);
          return null;
        } catch (pickError) {
          showToast(pickError.message);
          return null;
        }
      };
      const openFolder = async () => {
        try {
          await post2("open-folder", {});
        } catch (openError) {
          showToast(openError.message);
        }
      };
      const generateTalk = async (kind) => {
        var _a2;
        setTalk({ text: "", loading: true, error: "" });
        try {
          const data = await post2("talk", { customerId: drawerId, kind });
          setTalk({ text: String((_a2 = data.text) != null ? _a2 : ""), loading: false, error: "" });
        } catch (talkError) {
          setTalk({ text: "", loading: false, error: talkError.message });
        }
      };
      const contracts = useMemo(() => {
        var _a2;
        return snapshot === null ? [] : (_a2 = snapshot.contracts) != null ? _a2 : [];
      }, [snapshot]);
      const renewing = useMemo(
        () => new Set(contracts.filter(contractDue2).map((item) => item.customerId)),
        [contracts]
      );
      const customers = useMemo(() => {
        if (snapshot === null) return [];
        const word = keyword.trim().toLowerCase();
        const due = showingToday ? endOfToday3() : 0;
        return snapshot.customers.filter((item) => showingRenew ? renewing.has(item.id) : item.tabId === activeTab).filter((item) => status === "" ? true : item.status === status).filter((item) => due === 0 ? true : item.nextFollowAt > 0 && item.nextFollowAt <= due).filter((item) => word === "" ? true : [item.name, item.products, item.industry, item.region, item.tags.join(" ")].join(" ").toLowerCase().includes(word)).sort((left, right) => due > 0 ? left.nextFollowAt - right.nextFollowAt : right.createdAt - left.createdAt);
      }, [snapshot, activeTab, status, keyword, showingToday, showingRenew, renewing]);
      const todayCount = useMemo(() => {
        if (snapshot === null) return 0;
        const due = endOfToday3();
        return snapshot.customers.filter((item) => item.nextFollowAt > 0 && item.nextFollowAt <= due).length;
      }, [snapshot]);
      const activeTabName = snapshot === null || activeTab === null ? "" : (_b = (_a = snapshot.tabs.find((tab) => tab.id === activeTab)) == null ? void 0 : _a.name) != null ? _b : "";
      const drawerCustomer = snapshot === null || drawerId === null ? null : (_c = snapshot.customers.find((item) => item.id === drawerId)) != null ? _c : null;
      const drawerFollowups = snapshot === null || drawerCustomer === null ? [] : snapshot.followups.filter((item) => item.customerId === drawerCustomer.id);
      return h8(
        "div",
        { className: "customer-takeover" },
        h8("style", null, styles2),
        h8(
          "header",
          { className: "customer-takeover__top" },
          h8(
            "div",
            { className: "customer-takeover__brand" },
            h8("span", { className: "customer-takeover__title" }, t("panel.label")),
            snapshot === null ? null : h8("span", { className: "customer-takeover__count" }, `${snapshot.customers.length} ${t("library.count")}`)
          ),
          h8("div", { className: "customer-modal__spacer" }),
          snapshot !== null && snapshot.notice !== null ? h8("span", { className: "customer-takeover__badge customer-takeover__badge--warn" }, snapshot.notice) : null,
          h8(
            "div",
            { className: "customer-takeover__actions" },
            h8(
              Button7,
              {
                variant: "ghost",
                size: "small",
                className: "customer-takeover__settings",
                onClick: () => setDialog({ kind: "settings" }),
                title: t("settings.title"),
                ariaLabel: t("settings.title")
              },
              h8(Icon8, { name: "settings", className: "customer-takeover__settings-icon" })
            ),
            h8(
              Button7,
              {
                variant: "ghost",
                size: "small",
                className: "customer-takeover__close",
                onClick: onBack,
                title: t("top.back"),
                ariaLabel: t("top.back")
              },
              h8(Icon8, { name: "close", className: "customer-takeover__close-icon" })
            )
          )
        ),
        h8(
          "div",
          { className: "customer-takeover__body" },
          h8(GroupRail2, {
            t,
            tabs: snapshot === null ? [] : snapshot.tabs,
            activeTab,
            onTab: (id) => {
              setActiveTab(id);
              setShowingToday(false);
              setShowingRenew(false);
            },
            todayCount,
            showingToday,
            onToday: () => {
              setShowingRenew(false);
              setShowingToday((value) => !value);
            },
            renewCount: renewing.size,
            showingRenew,
            onRenew: () => {
              setShowingToday(false);
              setShowingRenew((value) => !value);
            },
            dataPath: snapshot === null ? "" : snapshot.settings.dataPath,
            onRename: (tab) => setDialog({ kind: "rename", tab }),
            onDelete: (tab) => {
              setError("");
              setDialog({ kind: "delete-tab", tab });
            }
          }),
          h8(
            "main",
            { className: "customer-takeover__main" },
            h8(SearchPanel2, {
              t,
              query,
              onQuery: (value) => searchSession2.setQuery(value),
              filters,
              onFilters: (value) => searchSession2.setFilters(value),
              catalog,
              model,
              onModel: chooseModel,
              onSearch: runSearch,
              onStop: stopSearch,
              searching,
              phase,
              history: snapshot === null ? [] : snapshot.searches,
              onReuse: (value) => searchSession2.setQuery(value)
            }),
            searchError === null ? null : h8(
              "section",
              { className: "customer-search-error" },
              h8("div", { className: "customer-search-error__head" }, `\u26A0 ${searchError.message}`),
              searchError.detail === "" ? null : h8("div", { className: "customer-search-error__detail" }, searchError.detail),
              searchError.hint === "" ? null : h8("div", { className: "customer-search-error__hint" }, searchError.hint),
              h8(
                "div",
                { className: "customer-search-error__actions" },
                h8(Button7, { variant: "outline", size: "small", onClick: runSearch }, t("common.retry")),
                h8(Button7, { variant: "ghost", size: "small", onClick: () => searchSession2.clearError() }, t("common.close"))
              )
            ),
            result === null ? null : h8(ResultsPanel2, {
              t,
              result,
              selected,
              onToggle: toggleSelected,
              onToggleAll: toggleAll,
              onCollect: () => {
                setError("");
                setDialog({ kind: "collect" });
              },
              onClear: () => {
                searchSession2.clearResult();
              }
            }),
            snapshot === null ? h8("div", { className: "customer-empty" }, t("common.loading")) : h8(CustomerTable2, {
              t,
              title: showingRenew ? t("rail.renew") : showingToday ? t("today.title") : activeTabName,
              customers,
              contracts,
              columns: snapshot.settings.columns,
              keyword,
              onKeyword: setKeyword,
              status,
              onStatus: setStatus,
              onOpen: setDrawerId,
              onColumns: () => setDialog({ kind: "columns" }),
              onAdd: () => {
                setError("");
                setDialog({ kind: "add" });
              },
              onImport: () => {
                setError("");
                setDialog({ kind: "import" });
              },
              onExport: () => {
                if (activeTab === null) return;
                const anchor = document.createElement("a");
                anchor.href = exportUrl2(activeTab);
                anchor.click();
              },
              showingToday: showingToday || showingRenew,
              emptyTitle: showingRenew ? t("contract.noDue") : void 0,
              emptyHint: showingRenew ? t("contract.noDueHint") : void 0,
              onShowAll: () => {
                setShowingToday(false);
                setShowingRenew(false);
              }
            })
          )
        ),
        drawerCustomer === null ? null : h8(CustomerDrawer2, {
          t,
          customer: drawerCustomer,
          followups: drawerFollowups,
          contracts: contracts.filter((item) => item.customerId === drawerCustomer.id),
          onClose: () => setDrawerId(null),
          onUpdate: (patch) => updateCustomer(drawerCustomer.id, patch),
          onAddFollowup: addFollowup,
          onDelete: removeCustomer,
          onFill: (text) => fillCustomer(drawerCustomer.id, text),
          onEditContract: (contract) => {
            setError("");
            setDialog({ kind: "contract", contract });
          },
          onDeleteContract: removeContract,
          onUploadContractFiles: uploadContractFiles,
          onDeleteContractFile: removeContractFile,
          onTalk: (kind) => {
            setDialog({ kind: "talk", talkKind: kind });
            void generateTalk(kind);
          },
          toast: showToast
        }),
        dialog !== null && dialog.kind === "collect" && result !== null ? h8(CollectDialog2, {
          t,
          result,
          selectedCount: selected.size,
          defaultTab: result.tabName,
          onCancel: () => setDialog(null),
          onSubmit: submitCollect,
          busy,
          error
        }) : null,
        dialog !== null && dialog.kind === "rename" ? h8(RenameDialog2, {
          t,
          tab: dialog.tab,
          onCancel: () => setDialog(null),
          onSubmit: submitRename,
          busy,
          error
        }) : null,
        dialog !== null && dialog.kind === "delete-tab" ? h8(DeleteTabDialog2, {
          t,
          tab: dialog.tab,
          busy,
          error,
          onCancel: () => setDialog(null),
          onConfirm: () => removeTab(dialog.tab.id)
        }) : null,
        dialog !== null && dialog.kind === "add" ? h8(AddCustomerDialog2, {
          t,
          defaultTab: activeTabName,
          onCancel: () => setDialog(null),
          onSubmit: submitCreate,
          busy,
          error
        }) : null,
        dialog !== null && dialog.kind === "import" ? h8(ImportDialog2, {
          t,
          tabs: snapshot === null ? [] : snapshot.tabs,
          onCancel: () => setDialog(null),
          onSubmit: submitImport,
          busy,
          error
        }) : null,
        dialog !== null && dialog.kind === "columns" && snapshot !== null ? h8(ColumnsDialog2, {
          t,
          columns: snapshot.settings.columns,
          onCancel: () => setDialog(null),
          onSave: saveColumns
        }) : null,
        dialog !== null && dialog.kind === "settings" && snapshot !== null ? h8(SettingsDialog2, {
          t,
          settings: snapshot.settings,
          onCancel: () => setDialog(null),
          onSave: saveSettings,
          onPickFolder: pickFolder,
          onOpenFolder: openFolder,
          busy,
          error
        }) : null,
        dialog !== null && dialog.kind === "contract" ? h8(ContractDialog2, {
          t,
          contract: dialog.contract,
          onCancel: () => setDialog(null),
          onSubmit: saveContract,
          busy,
          error
        }) : null,
        dialog !== null && dialog.kind === "talk" ? h8(TalkDialog2, {
          t,
          kind: dialog.talkKind,
          text: talk.text,
          loading: talk.loading,
          error: talk.error,
          onGenerate: () => generateTalk(dialog.talkKind),
          onClose: () => setDialog(null),
          onCopy: async (value) => {
            const ok = await copyText3(value);
            showToast(ok ? t("drawer.copied") : "\u590D\u5236\u5931\u8D25");
          }
        }) : null,
        h8(Toast2, { message: toast })
      );
    };
  }
});

// src/client/takeover.ts
var takeover_exports = {};
__export(takeover_exports, {
  takeover: () => takeover,
  useTakeover: () => useTakeover
});
var useEffect7, useState7, open, listeners2, publish2, takeover, useTakeover;
var init_takeover = __esm({
  "src/client/takeover.ts"() {
    ({ useEffect: useEffect7, useState: useState7 } = require("react"));
    open = false;
    listeners2 = /* @__PURE__ */ new Set();
    publish2 = () => {
      listeners2.forEach((listener) => listener());
    };
    takeover = {
      isOpen: () => open,
      open: () => {
        if (open) return;
        open = true;
        publish2();
      },
      close: () => {
        if (!open) return;
        open = false;
        publish2();
      },
      subscribe: (listener) => {
        listeners2.add(listener);
        return () => {
          listeners2.delete(listener);
        };
      }
    };
    useTakeover = () => {
      const [value, setValue] = useState7(open);
      useEffect7(() => takeover.subscribe(() => setValue(open)), []);
      return value;
    };
  }
});

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  CustomerWorkspace: () => CustomerWorkspace2,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var { createElement: h9, useEffect: useEffect8 } = require("react");
var { CustomerWorkspace: CustomerWorkspace2 } = (init_workspace(), __toCommonJS(workspace_exports));
var { takeover: takeover2, useTakeover: useTakeover2 } = (init_takeover(), __toCommonJS(takeover_exports));
var { NS: NS2, dictionaries: dictionaries2 } = (init_locale(), __toCommonJS(locale_exports));
var inject = ["slots", "locale", "layout"];
var PANEL_ID = "customer-crm";
var PANEL_ORDER = 30;
var PanelIcon = ({ size }) => h9(
  "svg",
  { width: size, height: size, viewBox: "0 0 36 36", "aria-hidden": true, focusable: "false" },
  h9("rect", { x: 5, y: 7, width: 26, height: 22, rx: 4, fill: "#4176E6" }),
  h9("circle", { cx: 13, cy: 15.5, r: 3.4, fill: "#FFFFFF" }),
  h9("path", { d: "M8.4 23.6c0-2.8 2.1-4.6 4.6-4.6s4.6 1.8 4.6 4.6z", fill: "#FFFFFF" }),
  h9("rect", { x: 20.4, y: 12.6, width: 7.4, height: 2.2, rx: 1.1, fill: "#FFFFFF", opacity: 0.92 }),
  h9("rect", { x: 20.4, y: 17.4, width: 5.6, height: 2.2, rx: 1.1, fill: "#FFFFFF", opacity: 0.72 }),
  h9("rect", { x: 20.4, y: 22.2, width: 6.6, height: 2.2, rx: 1.1, fill: "#FFFFFF", opacity: 0.52 })
);
var apply = (ctx) => {
  ctx.effect(() => ctx.locale.register(NS2, dictionaries2), "customer-crm: dictionaries");
  const t = ctx.locale.bind(NS2);
  let previousPanel = null;
  ctx.effect(() => ctx.layout.panelInfo.subscribe(() => {
    const active = ctx.layout.panelInfo.getSnapshot().activePanelId;
    if (active !== PANEL_ID) previousPanel = active != null ? active : null;
  }), "customer-crm: remember the panel to return to");
  const restorePanel = () => {
    try {
      ctx.layout.selectPanel(previousPanel);
    } catch (e) {
      ctx.layout.selectPanel(null);
    }
  };
  const EntryPanel = () => {
    useEffect8(() => {
      takeover2.open();
      restorePanel();
    }, []);
    return null;
  };
  const TakeoverOverlay = (props) => {
    const open2 = useTakeover2();
    if (!open2) return null;
    return h9(CustomerWorkspace2, {
      t: typeof props.t === "function" ? props.t : t,
      onBack: () => takeover2.close()
    });
  };
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register(
    { name: "sidebar.panellist", id: PANEL_ID, order: PANEL_ORDER, locale: NS2, label: () => t("panel.label") },
    PanelIcon
  ));
  ctx.slots.inject("main", () => ctx.slots.register(
    { name: "main", key: PANEL_ID, locale: NS2 },
    EntryPanel
  ));
  ctx.slots.inject("shell.overlay", () => ctx.slots.register(
    { name: "shell.overlay", id: PANEL_ID, locale: NS2 },
    TakeoverOverlay
  ));
};

    })(module, module.exports, require)
    return module.exports
  },
})
