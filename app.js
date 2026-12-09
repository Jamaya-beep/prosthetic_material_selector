const materials = [
  {
    name: "Carbon fiber",
    category: "Composite",
    description: "Exceptional strength-to-weight performance for dynamic, load-bearing components.",
    strength: 96,
    weight: 92,
    flexibility: 58,
    durability: 94,
    cost: 42,
  },
  {
    name: "Titanium alloy",
    category: "Metal",
    description: "Premium biocompatibility and fatigue resistance for critical structural parts.",
    strength: 94,
    weight: 72,
    flexibility: 38,
    durability: 98,
    cost: 24,
  },
  {
    name: "Thermoplastic",
    category: "Polymer",
    description: "Light, adaptable and economical for sockets and adjustable interfaces.",
    strength: 62,
    weight: 84,
    flexibility: 82,
    durability: 74,
    cost: 88,
  },
  {
    name: "Stainless steel",
    category: "Metal",
    description: "Reliable and impact-resistant, with established fabrication processes.",
    strength: 90,
    weight: 42,
    flexibility: 28,
    durability: 96,
    cost: 64,
  },
  {
    name: "Aluminum 7075",
    category: "Metal",
    description: "Strong, lightweight and cost-effective for modular structural components.",
    strength: 82,
    weight: 78,
    flexibility: 44,
    durability: 82,
    cost: 76,
  },
  {
    name: "Silicone",
    category: "Elastomer",
    description: "Soft, skin-compatible material for liners and cushioning interfaces.",
    strength: 32,
    weight: 68,
    flexibility: 96,
    durability: 76,
    cost: 72,
  },
];

const state = {
  application: "limb",
  activity: "moderate",
  priorities: { strength: 70, weight: 60, flexibility: 45, durability: 80, cost: 50 },
};

const applicationAdjustments = {
  limb: { strength: 1.12, weight: 1.08, flexibility: 0.92, durability: 1.08, cost: 0.9 },
  upper: { strength: 0.95, weight: 1.12, flexibility: 1.18, durability: 1, cost: 1 },
  socket: { strength: 0.78, weight: 1, flexibility: 1.2, durability: 0.92, cost: 1.12 },
};

const activityAdjustments = {
  light: { strength: 0.85, weight: 1.05, flexibility: 1.05, durability: 0.9, cost: 1.1 },
  moderate: { strength: 1, weight: 1, flexibility: 1, durability: 1, cost: 1 },
  high: { strength: 1.18, weight: 1.08, flexibility: 0.88, durability: 1.15, cost: 0.82 },
};

function calculateScore(material) {
  const priorities = state.priorities;
  const appAdj = applicationAdjustments[state.application];
  const activityAdj = activityAdjustments[state.activity];
  let weightedTotal = 0;
  let weightTotal = 0;

  Object.keys(priorities).forEach((key) => {
    const priority = priorities[key] / 100;
    const adjustedPriority = priority * appAdj[key] * activityAdj[key];
    weightedTotal += material[key] * adjustedPriority;
    weightTotal += adjustedPriority;
  });

  return Math.round(weightedTotal / weightTotal);
}

function formatProperty(key, value) {
  const labels = { strength: "Strength", weight: "Weight", flexibility: "Flexibility", durability: "Durability", cost: "Cost" };
  const values = ["Very low", "Low", "Moderate", "High", "Very high"];
  return { label: labels[key], value: values[Math.min(4, Math.floor(value / 20))] };
}

function render() {
  const ranked = materials
    .map((material) => ({ ...material, score: calculateScore(material) }))
    .sort((a, b) => b.score - a.score);

  const recommended = document.querySelector("#recommended");
  recommended.replaceChildren();
  ranked.slice(0, 3).forEach((material, index) => {
    const card = document.querySelector("#card-template").content.cloneNode(true);
    card.querySelector(".rank span").textContent = `0${index + 1}`;
    card.querySelector(".score-ring strong").textContent = material.score;
    card.querySelector(".material-category").textContent = material.category;
    card.querySelector("h3").textContent = material.name;
    card.querySelector(".material-description").textContent = material.description;

    const grid = card.querySelector(".property-grid");
    ["strength", "weight", "durability", "cost"].forEach((key) => {
      const property = formatProperty(key, material[key]);
      const item = document.createElement("div");
      item.innerHTML = `<span>${property.label}</span><strong>${property.value}</strong>`;
      grid.appendChild(item);
    });

    recommended.appendChild(card);
  });

  document.querySelector("#match-count").textContent = ranked.filter((item) => item.score >= 55).length;

  const table = document.querySelector("#materials");
  table.innerHTML = `
    <div class="table-row header">
      <span>Material</span><span>Strength</span><span>Weight</span><span>Flexibility</span><span>Durability</span><span>Cost</span>
    </div>
  `;
  ranked.forEach((material) => {
    const row = document.createElement("div");
    row.className = "table-row";
    row.innerHTML = `
      <strong>${material.name}</strong>
      ${["strength", "weight", "flexibility", "durability", "cost"].map((key) =>
        `<span><i class="bar"><i style="width:${material[key]}%"></i></i></span>`
      ).join("")}
    `;
    table.appendChild(row);
  });
}

document.querySelectorAll("#application-options .segment").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("#application-options .segment").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.application = button.dataset.value;
    render();
  });
});

document.querySelectorAll("#activity-options .activity").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("#activity-options .activity").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.activity = button.dataset.value;
    render();
  });
});

document.querySelectorAll(".range-list input").forEach((input) => {
  input.addEventListener("input", () => {
    state.priorities[input.id] = Number(input.value);
    document.querySelector(`#${input.id}-output`).textContent = `${input.value}%`;
    input.style.setProperty("--fill", `${input.value}%`);
    render();
  });
  input.style.setProperty("--fill", `${input.value}%`);
});

document.querySelector("#view-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const nextState = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(nextState));
  button.querySelector("span").textContent = nextState ? "Hide detailed properties" : "Show detailed properties";
  document.querySelector("#materials").classList.toggle("detailed", nextState);
});

document.querySelector("#reset-button").addEventListener("click", () => {
  state.application = "limb";
  state.activity = "moderate";
  state.priorities = { strength: 70, weight: 60, flexibility: 45, durability: 80, cost: 50 };

  document.querySelectorAll("#application-options .segment").forEach((item, index) => item.classList.toggle("active", index === 0));
  document.querySelectorAll("#activity-options .activity").forEach((item, index) => item.classList.toggle("active", index === 1));
  document.querySelectorAll(".range-list input").forEach((input) => {
    input.value = state.priorities[input.id];
    input.style.setProperty("--fill", `${input.value}%`);
    document.querySelector(`#${input.id}-output`).textContent = `${input.value}%`;
  });
  render();
});

render();
