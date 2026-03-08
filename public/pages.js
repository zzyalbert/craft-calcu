import { createCalcPage, createCrudPage } from "./ui.js";

export const homeTiles = [
  { path: "/", emoji: "⚙️", name: "工艺计算助手", desc: "根据Excel表格整理 · 简洁版" },
  { path: "/belt", emoji: "🪢", name: "皮带计算", desc: "线速度/流量" },
  { path: "/glue", emoji: "🧴", name: "施胶计算", desc: "分钟胶量/小时胶量" },
  { path: "/boiler", emoji: "🔥", name: "锅炉效率", desc: "蒸发量/热效率" },
  { path: "/fan", emoji: "💨", name: "风机参数", desc: "风量/风压/风速" },
  { path: "/spreading", emoji: "📦", name: "铺装计算", desc: "板坯重量" },
  { path: "/ratio", emoji: "🧪", name: "胶水配比", desc: "摩尔比/固含/密度" },
  { path: "/record", emoji: "📋", name: "数据记录", desc: "本地保存" },
  { path: "/device", emoji: "📟", name: "设备目录", desc: "本地保存" },
  { path: "/parts", emoji: "🔩", name: "配件记录", desc: "本地保存" }
];

export const routes = {
  "/": {
    title: "工艺计算助手",
    render(container) {
      const hero = document.createElement("div");
      hero.className = "card";
      hero.innerHTML = `
        <div class="card-title"><span class="bar"></span><span>⚙️ 工艺计算助手</span></div>
        <div style="color: var(--muted); font-size: 13px;">根据 Excel 表格整理 · 简洁版（H5）</div>
      `;

      const gridWrap = document.createElement("div");
      gridWrap.className = "card";
      gridWrap.innerHTML = `<div class="card-title"><span class="bar"></span><span>功能入口</span></div>`;

      const grid = document.createElement("div");
      grid.className = "grid";
      for (const tile of homeTiles.filter((t) => t.path !== "/")) {
        const el = document.createElement("a");
        el.className = "tile";
        el.href = `#${tile.path}`;
        el.innerHTML = `
          <div class="left">
            <div class="emoji">${tile.emoji}</div>
            <div class="name"><strong>${tile.name}</strong><span>${tile.desc}</span></div>
          </div>
          <div class="arrow">›</div>
        `;
        grid.appendChild(el);
      }
      gridWrap.appendChild(grid);

      container.appendChild(hero);
      container.appendChild(gridWrap);
    }
  },

  "/belt": createCalcPage({
    title: "🪢 皮带计算",
    inputs: [
      { key: "width", label: "皮带宽度", unit: "m", value: 1.2 },
      { key: "dia", label: "传动直径", unit: "m", value: 0.24 },
      { key: "height", label: "物料高度", unit: "m", value: 1.2 },
      { key: "density", label: "堆积密度", unit: "t/m³", value: 0.2 },
      { key: "motorSpeed", label: "电机转速", unit: "r/min", value: 1440 },
      { key: "ratio", label: "减速比", unit: "", value: 100 },
      { key: "gear", label: "齿轮比", unit: "", value: 2 },
      { key: "freqNom", label: "额定频率", unit: "Hz", value: 50 },
      { key: "freqUse", label: "使用频率", unit: "Hz", value: 50 },
      { key: "efficiency", label: "效率", unit: "", value: 0.85 }
    ],
    outputs: [
      { key: "lineSpeed", label: "线速度", unit: "m/min", digits: 2 },
      { key: "useSpeed", label: "使用速度", unit: "m/min", digits: 2 },
      { key: "hourFlow", label: "小时流量", unit: "t/h", digits: 2 },
      { key: "minFlow", label: "分钟流量", unit: "kg/min", digits: 2 }
    ],
    refs: [
      { name: "湿芯料仓", value: "--" },
      { name: "湿表料仓", value: "--" },
      { name: "干芯料仓", value: "--" },
      { name: "干表料仓", value: "--" },
      { name: "预压带", value: "--" },
      { name: "上表料仓", value: "--" },
      { name: "下表料仓", value: "--" },
      { name: "芯层料仓", value: "--" }
    ],
    calculate(v) {
      const lineSpeed = (v.dia * Math.PI * v.motorSpeed) / v.ratio / v.gear * v.efficiency;
      const useSpeed = (lineSpeed * v.freqUse) / v.freqNom;
      const hourFlow = useSpeed * v.height * v.width * v.density * 60;
      const minFlow = useSpeed * v.width * v.height * v.density * 1000;
      return { lineSpeed, useSpeed, hourFlow, minFlow };
    }
  }),

  "/glue": createCalcPage({
    title: "🧴 施胶计算",
    inputs: [
      { key: "pumpDisplacement", label: "齿轮泵排量", unit: "mL/转", value: 20 },
      { key: "ratedSpeed", label: "额定转速", unit: "r/min", value: 2000 },
      { key: "ratedPressure", label: "额定压力", unit: "MPa", value: 20 },
      { key: "volumeRate", label: "容积率", unit: "", value: 0.91 },
      { key: "ratedFreq", label: "额定频率", unit: "Hz", value: 50 },
      { key: "density", label: "脲醛胶密度", unit: "kg/L", value: 1.2 },
      { key: "useFreq", label: "使用频率", unit: "Hz", value: 8 },
      { key: "surfaceWeight", label: "板坯表皮重量", unit: "kg", value: 7.8 },
      { key: "coreWeight", label: "板坯芯层重量", unit: "kg", value: 18.2 }
    ],
    outputs: [
      { key: "minGlue", label: "分钟胶量", unit: "kg/min", digits: 2 },
      { key: "hourGlue", label: "小时胶量", unit: "t/h", digits: 2 },
      { key: "surfaceGlue", label: "板坯表皮施胶量", unit: "kg", digits: 2 },
      { key: "coreGlue", label: "板坯芯层施胶量", unit: "kg", digits: 2 }
    ],
    refs: [
      { name: "表胶", value: "--" },
      { name: "芯胶", value: "--" },
      { name: "表层施胶后水分", value: "11—13%" },
      { name: "芯层施胶后水分", value: "8—10%" }
    ],
    calculate(v) {
      const minGlue = (v.pumpDisplacement * (v.useFreq / v.ratedFreq) * v.ratedSpeed) / 1000 * v.density * v.volumeRate;
      const hourGlue = (minGlue * 60) / 1000;
      const surfaceGlue = v.surfaceWeight * 0.1;
      const coreGlue = v.coreWeight * 0.08;
      return { minGlue, hourGlue, surfaceGlue, coreGlue };
    }
  }),

  "/boiler": createCalcPage({
    title: "🔥 锅炉效率",
    inputs: [
      { key: "heatValue", label: "燃烧值", unit: "j", value: 4000 },
      { key: "fuelWeight", label: "燃料重量", unit: "t", value: 2 },
      { key: "evapEnergy", label: "水蒸发耗能", unit: "j", value: 1000 },
      { key: "wetWeight", label: "湿料重量", unit: "t", value: 10 },
      { key: "wetMoisture", label: "湿料水分", unit: "", value: 0.55 },
      { key: "dryMoisture", label: "干料水分", unit: "", value: 0.05 },
      { key: "temp", label: "燃烧温度", unit: "°", value: 150 }
    ],
    outputs: [
      { key: "theoryEvap", label: "理论蒸发量", unit: "t", digits: 2 },
      { key: "actualEvap", label: "实际蒸发量", unit: "t/h", digits: 2 },
      { key: "efficiency", label: "热效率", unit: "", digits: 4 }
    ],
    refs: [
      { name: "破碎料", value: "--" },
      { name: "板边", value: "--" },
      { name: "树皮", value: "--" },
      { name: "燃烧颗粒", value: "--" },
      { name: "150°", value: "--" },
      { name: "170°", value: "--" }
    ],
    calculate(v) {
      const theoryEvap = (v.heatValue * v.fuelWeight) / v.evapEnergy;
      const actualEvap = (v.wetMoisture - v.dryMoisture) * v.wetWeight;
      const efficiency = actualEvap / theoryEvap;
      return { theoryEvap, actualEvap, efficiency };
    }
  }),

  "/fan": createCalcPage({
    title: "💨 风机参数",
    inputs: [
      { key: "ratedFlow", label: "额定风量", unit: "m³/h", value: 15000 },
      { key: "ratedPressure", label: "额定风压", unit: "Pa", value: 1800 },
      { key: "ratedSpeed", label: "额定转速", unit: "r/min", value: 1450 },
      { key: "ratedFreq", label: "额定频率", unit: "Hz", value: 50 },
      { key: "pipeArea", label: "管道截面积", unit: "m²", value: 0.25 },
      { key: "useFreq", label: "使用频率", unit: "Hz", value: 20 }
    ],
    outputs: [
      { key: "actualFlow", label: "实际风量", unit: "m³/h", digits: 0 },
      { key: "actualPressure", label: "实际风压", unit: "Pa", digits: 0 },
      { key: "windSpeed", label: "风速", unit: "m/s", digits: 2 }
    ],
    refs: [
      { name: "18kw风机", value: "--" },
      { name: "22kw风机", value: "--" },
      { name: "37kw风机", value: "--" },
      { name: "90kw风机", value: "--" }
    ],
    calculate(v) {
      const actualFlow = v.ratedFlow * (v.useFreq / v.ratedFreq);
      const actualPressure = v.ratedPressure * Math.pow(v.useFreq / v.ratedFreq, 2);
      const windSpeed = actualFlow / v.pipeArea / 3600;
      return { actualFlow, actualPressure, windSpeed };
    }
  }),

  "/spreading": createCalcPage({
    title: "📦 铺装计算",
    inputs: [
      { key: "bottomWeight", label: "下表每分钟重量", unit: "kg/min", value: 500 },
      { key: "coreWeight", label: "芯层每分钟重量", unit: "kg/min", value: 600 },
      { key: "topWeight", label: "上表每分钟重量", unit: "kg/min", value: 500 },
      { key: "beltSpeed", label: "预压带线速度", unit: "m/min", value: 30 },
      { key: "boardLength", label: "板坯长度", unit: "m", value: 2.54 },
      { key: "freqVarBottom", label: "下表频率变量", unit: "", value: 3 },
      { key: "freqVarCore", label: "芯层频率变量", unit: "", value: 7 },
      { key: "freqVarTop", label: "上表频率变量", unit: "", value: 2 },
      { key: "bigFreq", label: "大带频率", unit: "Hz", value: 20 }
    ],
    outputs: [{ key: "boardWeight", label: "板坯重量", unit: "kg", digits: 2 }],
    refs: [],
    calculate(v) {
      const numerator =
        (v.bottomWeight * v.freqVarBottom) / 50 +
        (v.coreWeight * v.freqVarCore) / 50 +
        (v.topWeight * v.freqVarTop) / 50;
      const denominator = (v.beltSpeed * (v.bigFreq / 50)) / v.boardLength;
      const boardWeight = numerator / denominator;
      return { boardWeight };
    }
  }),

  "/ratio": createCalcPage({
    title: "🧪 胶水配比",
    inputs: [
      { key: "formaldehyde", label: "甲醛", unit: "t", value: 5 },
      { key: "urea", label: "尿素", unit: "t", value: 2.5 },
      { key: "formicAcid", label: "甲醛内甲酸含量", unit: "", value: 0.016 },
      { key: "naohDensity", label: "30%氢氧化钠密度", unit: "20°", value: 1.332 },
      { key: "nh4clDensity", label: "20%氯化铵密度", unit: "20°", value: 1.053 },
      { key: "hchoDensity", label: "37%甲醛密度", unit: "20°", value: 1.083 },
      { key: "finalWeight", label: "成胶重量", unit: "t", value: 7 },
      { key: "finalVolume", label: "成胶体积", unit: "m³", value: 6.9 }
    ],
    outputs: [
      { key: "moleRatio", label: "摩尔比", unit: "", digits: 4 },
      { key: "alkali", label: "第一次加30%碱量", unit: "kg", digits: 2 },
      { key: "solidContent", label: "固体含量", unit: "", digits: 4 },
      { key: "density", label: "密度", unit: "t/m³", digits: 3 }
    ],
    refs: [
      { name: "粘度(25°C)", value: "18-22" },
      { name: "秒数(25°C)", value: "250-350" }
    ],
    calculate(v) {
      const moleRatio = (v.formaldehyde * 0.37 / 30) / (v.urea * 0.98 / 60);
      const alkali = v.formaldehyde * v.formicAcid * (40 / 46) / 0.3 * 10;
      const solidContent = (v.formaldehyde * 0.37 + v.urea) / v.finalWeight;
      const density = v.finalWeight / v.finalVolume;
      return { moleRatio, alkali, solidContent, density };
    }
  }),

  "/record": createCrudPage({
    title: "📋 数据记录",
    storageKey: "dataRecords",
    emptyText: "暂无记录",
    fields: [{ key: "content", label: "记录内容", type: "textarea", required: true }],
    listItem(item) {
      return { name: item.content || "", sub: "" };
    }
  }),

  "/device": createCrudPage({
    title: "📟 设备目录",
    storageKey: "deviceList",
    emptyText: "暂无设备",
    fields: [
      { key: "name", label: "设备名称", type: "text", required: true },
      { key: "model", label: "型号", type: "text", required: false },
      { key: "note", label: "说明", type: "text", required: false }
    ],
    listItem(item) {
      const model = item.model ? `型号：${item.model}` : "";
      const note = item.note ? `说明：${item.note}` : "";
      const sub = [model, note].filter(Boolean).join("\n");
      return { name: item.name || "", sub };
    }
  }),

  "/parts": createCrudPage({
    title: "🔩 配件记录",
    storageKey: "partsList",
    emptyText: "暂无配件",
    fields: [
      { key: "name", label: "配件名称", type: "text", required: true },
      { key: "model", label: "型号", type: "text", required: false },
      { key: "note", label: "说明", type: "text", required: false }
    ],
    listItem(item) {
      const model = item.model ? `型号：${item.model}` : "";
      const note = item.note ? `说明：${item.note}` : "";
      const sub = [model, note].filter(Boolean).join("\n");
      return { name: item.name || "", sub };
    }
  })
};

