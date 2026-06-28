const fields = {
  recipeDiameter: document.querySelector("#recipe-diameter"),
  recipeHeight: document.querySelector("#recipe-height"),
  targetDiameter: document.querySelector("#target-diameter"),
  targetHeight: document.querySelector("#target-height"),
  factor: document.querySelector("#factor"),
  summary: document.querySelector("#result-summary"),
  ingredients: document.querySelector("#ingredients"),
  addRow: document.querySelector("#add-row"),
};

const starterIngredients = [
  ["低筋麵粉", 120, "g"],
  ["砂糖", 80, "g"],
  ["雞蛋", 2, "顆"],
];

function readNumber(input) {
  const value = Number.parseFloat(input.value);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function getFactor() {
  const recipeDiameter = readNumber(fields.recipeDiameter);
  const recipeHeight = readNumber(fields.recipeHeight);
  const targetDiameter = readNumber(fields.targetDiameter);
  const targetHeight = readNumber(fields.targetHeight);

  if (!recipeDiameter || !recipeHeight || !targetDiameter || !targetHeight) {
    return null;
  }

  return (targetDiameter ** 2 * targetHeight) / (recipeDiameter ** 2 * recipeHeight);
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return "-";
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, "");
}

function calculate() {
  const factor = getFactor();

  if (!factor) {
    fields.factor.value = "-";
    fields.summary.textContent = "請輸入大於 0 的尺寸";
  } else {
    const formatted = formatNumber(factor);
    fields.factor.value = formatted;
    fields.summary.textContent = `原配方的每個食材用量 x ${formatted}`;
  }

  document.querySelectorAll(".ingredient-row").forEach(updateIngredientRow);
}

function createIngredientRow(name = "", amount = "", unit = "") {
  const row = document.createElement("div");
  row.className = "ingredient-row";

  row.innerHTML = `
    <label>
      <span>食材</span>
      <input class="ingredient-name" type="text" value="${name}" placeholder="例如 奶油" />
    </label>
    <label>
      <span>原用量</span>
      <input class="ingredient-amount" inputmode="decimal" type="number" min="0" step="0.1" value="${amount}" />
    </label>
    <label>
      <span>單位</span>
      <input class="ingredient-unit" type="text" value="${unit}" placeholder="g" />
    </label>
    <label>
      <span>換算後</span>
      <output class="converted">-</output>
    </label>
    <button class="remove-row" type="button" aria-label="刪除此食材">X</button>
  `;

  row.querySelectorAll("input").forEach((input) => input.addEventListener("input", calculate));
  row.querySelector(".remove-row").addEventListener("click", () => {
    row.remove();
    if (!fields.ingredients.children.length) addIngredientRow();
  });

  fields.ingredients.append(row);
  updateIngredientRow(row);
}

function updateIngredientRow(row) {
  const factor = getFactor();
  const amount = Number.parseFloat(row.querySelector(".ingredient-amount").value);
  const unit = row.querySelector(".ingredient-unit").value.trim();
  const output = row.querySelector(".converted");

  if (!factor || !Number.isFinite(amount)) {
    output.value = "-";
    return;
  }

  output.value = `${formatNumber(amount * factor)}${unit ? ` ${unit}` : ""}`;
}

function addIngredientRow() {
  createIngredientRow();
}

[fields.recipeDiameter, fields.recipeHeight, fields.targetDiameter, fields.targetHeight].forEach((input) => {
  input.addEventListener("input", calculate);
});

fields.addRow.addEventListener("click", addIngredientRow);
starterIngredients.forEach((ingredient) => createIngredientRow(...ingredient));
calculate();
