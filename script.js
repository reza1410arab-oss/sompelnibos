
const source = document.getElementById("source");
const namesUsers = document.getElementById("namesUsers");
const amounts = document.getElementById("amounts");
const processBtn = document.getElementById("processBtn");
const clearBtn = document.getElementById("clearBtn");

function cleanText(value) {
  return String(value ?? "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/^>\s*/, "")
    .trim();
}

function formatAmount(value) {
  let digits = String(value ?? "").replace(/[^\d]/g, "");

  if (!digits) return "";

  digits = digits.replace(/^0+(?=\d)/, "");

  return "-" + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function parseVertical(text) {
  const lines = text
    .split(/\r?\n/)
    .map(cleanText)
    .filter(Boolean);

  const records = [];

  for (let i = 0; i + 4 < lines.length; i += 5) {
    const bank = lines[i];
    const account = lines[i + 1];
    const name = lines[i + 2];
    const nominal = lines[i + 3];
    const userId = lines[i + 4];

    if (!name || !userId || !/\d/.test(nominal)) {
      continue;
    }

    records.push({
      name: name.toLowerCase(),
      userId: userId.toLowerCase(),
      nominal
    });
  }

  return records;
}

function parseMarkdown(text) {
  const rows = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.includes("|"));

  const records = [];

  for (const row of rows) {
    const cells = row
      .split("|")
      .map(cleanText)
      .filter(Boolean);

    if (cells.length < 5) continue;

    if (cells.some(cell => /^:?-{3,}:?$/.test(cell))) {
      continue;
    }

    const [bank, account, name, nominal, userId] = cells;

    if (
      !name ||
      !userId ||
      !/\d/.test(nominal) ||
      /nominal|rekening|user.?id|bank/i.test(
        [bank, account, name, nominal, userId].join(" ")
      )
    ) {
      continue;
    }

    records.push({
      name: name.toLowerCase(),
      userId: userId.toLowerCase(),
      nominal
    });
  }

  return records;
}

processBtn.addEventListener("click", () => {
  const input = source.value.trim();

  if (!input) {
    namesUsers.value = "";
    amounts.value = "";
    return;
  }

  let records = parseMarkdown(input);

  if (records.length === 0) {
    records = parseVertical(input);
  }

  namesUsers.value = records
    .map(item => `${item.name}\t${item.userId}`)
    .join("\n");

  amounts.value = records
    .map(item => formatAmount(item.nominal))
    .join("\n");
});

async function copyOutput(element) {
  const text = element.value;

  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    element.focus();
    element.select();
    document.execCommand("copy");
    element.setSelectionRange(0, 0);
  }
}

document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(
      button.dataset.copy
    );

    if (target) {
      copyOutput(target);
    }
  });
});

clearBtn.addEventListener("click", () => {
  source.value = "";
  namesUsers.value = "";
  amounts.value = "";
});
