function clampNumber(value) {
  if (!Number.isFinite(value)) return 0;
  return value;
}

function toNumber(raw) {
  if (raw === "" || raw === null || raw === undefined) return 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

function formatNumber(value, digits) {
  const v = clampNumber(value);
  if (typeof digits === "number") return v.toFixed(digits);
  return String(v);
}

export function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 1800);
}

export function storageGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function storageSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function ensureDefaultStorage() {
  const defaults = {
    deviceList: [],
    partsList: [],
    dataRecords: []
  };
  for (const [k, v] of Object.entries(defaults)) {
    if (localStorage.getItem(k) === null) storageSet(k, v);
  }
}

export function createCalcPage(config) {
  return {
    title: config.title,
    render(container) {
      const values = {};
      for (const input of config.inputs) values[input.key] = toNumber(input.value);

      const inputsCard = document.createElement("div");
      inputsCard.className = "card";
      inputsCard.innerHTML = `<div class="card-title"><span class="bar"></span><span>📥 输入参数</span></div>`;

      const inputsWrap = document.createElement("div");
      for (const item of config.inputs) {
        const row = document.createElement("div");
        row.className = "form-row";

        const label = document.createElement("div");
        label.className = "label";
        label.textContent = item.unit ? `${item.label}（${item.unit}）` : item.label;

        const field = document.createElement("div");
        field.className = "field";

        const input = document.createElement("input");
        input.type = "number";
        input.inputMode = "decimal";
        input.step = "any";
        input.value = String(values[item.key] ?? 0);
        input.addEventListener("input", () => {
          values[item.key] = toNumber(input.value);
          renderOutputs();
        });

        const unit = document.createElement("div");
        unit.className = "unit";
        unit.textContent = item.unit || "";

        field.appendChild(input);
        field.appendChild(unit);
        row.appendChild(label);
        row.appendChild(field);
        inputsWrap.appendChild(row);
      }
      inputsCard.appendChild(inputsWrap);

      const outputsCard = document.createElement("div");
      outputsCard.className = "card";
      outputsCard.innerHTML = `<div class="card-title"><span class="bar"></span><span>📊 计算结果</span></div>`;

      const outputsWrap = document.createElement("div");
      outputsCard.appendChild(outputsWrap);

      const refsCard = document.createElement("div");
      refsCard.className = "card";
      refsCard.innerHTML = `<div class="card-title"><span class="bar"></span><span>📌 常用参考</span></div>`;
      const refsWrap = document.createElement("div");
      refsCard.appendChild(refsWrap);

      function renderOutputs() {
        const computed = config.calculate({ ...values });

        outputsWrap.innerHTML = "";
        for (const item of config.outputs) {
          const row = document.createElement("div");
          row.className = "form-row";

          const label = document.createElement("div");
          label.className = "label";
          label.textContent = item.label;

          const field = document.createElement("div");
          field.className = "field";

          const value = document.createElement("div");
          value.className = "value";
          value.textContent = formatNumber(computed[item.key], item.digits);

          const unit = document.createElement("div");
          unit.className = "unit";
          unit.textContent = item.unit || "";

          field.appendChild(value);
          field.appendChild(unit);
          row.appendChild(label);
          row.appendChild(field);
          outputsWrap.appendChild(row);
        }

        if (!config.refs || config.refs.length === 0) {
          refsCard.style.display = "none";
          return;
        }
        refsCard.style.display = "";
        refsWrap.innerHTML = "";
        for (const ref of config.refs) {
          const row = document.createElement("div");
          row.className = "form-row";

          const left = document.createElement("div");
          left.className = "label";
          left.textContent = ref.name;

          const right = document.createElement("div");
          right.className = "field";
          const val = document.createElement("div");
          val.style.color = "var(--muted)";
          val.textContent = ref.value;
          right.appendChild(val);

          row.appendChild(left);
          row.appendChild(right);
          refsWrap.appendChild(row);
        }
      }

      renderOutputs();
      container.appendChild(inputsCard);
      container.appendChild(outputsCard);
      container.appendChild(refsCard);
    }
  };
}

export function createCrudPage(config) {
  return {
    title: config.title,
    render(container) {
      const header = document.createElement("div");
      header.className = "card";
      header.innerHTML = `
        <div class="card-title">
          <span class="bar"></span>
          <span>${config.title}</span>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button class="btn primary" type="button">新增</button>
        </div>
      `;

      const addBtn = header.querySelector("button");
      container.appendChild(header);

      const listCard = document.createElement("div");
      listCard.className = "card";
      listCard.innerHTML = `<div class="card-title"><span class="bar"></span><span>列表</span></div>`;
      const listWrap = document.createElement("div");
      listWrap.className = "list";
      listCard.appendChild(listWrap);
      container.appendChild(listCard);

      let editIndex = -1;

      function readList() {
        const v = storageGet(config.storageKey, []);
        return Array.isArray(v) ? v : [];
      }

      function writeList(list) {
        storageSet(config.storageKey, list);
      }

      function openModal(initial) {
        const modal = document.createElement("div");
        modal.className = "modal";

        const inner = document.createElement("div");
        inner.className = "modal-inner";

        const head = document.createElement("div");
        head.className = "modal-head";
        const title = document.createElement("strong");
        title.textContent = editIndex === -1 ? "新增" : "编辑";
        const close = document.createElement("button");
        close.type = "button";
        close.className = "btn";
        close.textContent = "关闭";
        close.addEventListener("click", () => modal.remove());
        head.appendChild(title);
        head.appendChild(close);

        const form = document.createElement("div");
        const state = { ...initial };

        for (const field of config.fields) {
          const row = document.createElement("div");
          row.className = "form-row";

          const label = document.createElement("div");
          label.className = "label";
          label.textContent = field.label + (field.required ? "（必填）" : "");

          const fieldWrap = document.createElement("div");
          fieldWrap.className = "field";

          let inputEl;
          if (field.type === "textarea") {
            inputEl = document.createElement("textarea");
            inputEl.value = String(state[field.key] ?? "");
            inputEl.addEventListener("input", () => {
              state[field.key] = inputEl.value;
            });
          } else {
            inputEl = document.createElement("input");
            inputEl.type = "text";
            inputEl.value = String(state[field.key] ?? "");
            inputEl.addEventListener("input", () => {
              state[field.key] = inputEl.value;
            });
          }
          inputEl.placeholder = field.label;
          fieldWrap.appendChild(inputEl);

          row.appendChild(label);
          row.appendChild(fieldWrap);
          form.appendChild(row);
        }

        const actions = document.createElement("div");
        actions.className = "modal-actions";

        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "btn";
        cancel.textContent = "取消";
        cancel.addEventListener("click", () => modal.remove());

        const save = document.createElement("button");
        save.type = "button";
        save.className = "btn primary";
        save.textContent = "保存";
        save.addEventListener("click", () => {
          for (const field of config.fields) {
            if (!field.required) continue;
            const val = String(state[field.key] ?? "").trim();
            if (!val) {
              toast(`${field.label}不能为空`);
              return;
            }
          }

          const list = readList();
          if (editIndex === -1) list.push(state);
          else list[editIndex] = state;
          writeList(list);
          modal.remove();
          renderList();
        });

        actions.appendChild(cancel);
        actions.appendChild(save);

        inner.appendChild(head);
        inner.appendChild(form);
        inner.appendChild(actions);
        modal.appendChild(inner);
        modal.addEventListener("click", (e) => {
          if (e.target === modal) modal.remove();
        });

        document.body.appendChild(modal);
      }

      function renderList() {
        const list = readList();
        listWrap.innerHTML = "";
        if (list.length === 0) {
          const empty = document.createElement("div");
          empty.className = "empty";
          empty.textContent = config.emptyText || "暂无数据";
          listWrap.appendChild(empty);
          return;
        }

        list.forEach((item, idx) => {
          const row = document.createElement("div");
          row.className = "list-item";

          const meta = document.createElement("div");
          meta.className = "meta";
          const view = config.listItem(item);
          const name = document.createElement("div");
          name.className = "name";
          name.textContent = view.name;
          const sub = document.createElement("div");
          sub.className = "sub";
          sub.textContent = view.sub || "";
          meta.appendChild(name);
          if (view.sub) meta.appendChild(sub);

          const right = document.createElement("div");

          const edit = document.createElement("button");
          edit.type = "button";
          edit.className = "link";
          edit.textContent = "编辑";
          edit.addEventListener("click", () => {
            editIndex = idx;
            openModal(item);
          });

          const del = document.createElement("button");
          del.type = "button";
          del.className = "link";
          del.textContent = "删除";
          del.addEventListener("click", () => {
            const next = readList();
            next.splice(idx, 1);
            writeList(next);
            renderList();
          });

          right.appendChild(edit);
          right.appendChild(del);

          row.appendChild(meta);
          row.appendChild(right);
          listWrap.appendChild(row);
        });
      }

      addBtn.addEventListener("click", () => {
        editIndex = -1;
        const blank = {};
        for (const field of config.fields) blank[field.key] = "";
        openModal(blank);
      });

      renderList();
    }
  };
}

