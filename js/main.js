/* Shared interactions: mobile navigation, shopping bag, catalog and form. */
"use strict";
// This is for the menu in the mobile view. So we select the class of the menu-toggle, and we have the nav class
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
// We added an event listener that will make the nav open or close when the user clicks on it
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

// The bag is a demo. Local storage keeps it available across pages.
let bag = []; //This creates an empty array called bag
try {
  // To recover the info we convert it usign parse
  const saved = JSON.parse(localStorage.getItem("sideb-bag") || "[]");
  if (Array.isArray(saved))
    bag = saved.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        Number.isFinite(item.price) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
} catch (error) {
  bag = [];
}
const dialog = document.querySelector(".bag-dialog");
const bagButton = document.querySelector(".bag-button");
const money = (value) => "$" + value.toFixed(2);
let toastTimer;
function notify(message) {
  const toast = document.querySelector(".toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

// Function to update the info in the bag
function updateBag() {
  try {
    // Local Storage stores info as a string as a JSON, so we convert it using stringify
    localStorage.setItem("sideb-bag", JSON.stringify(bag));
  } catch (error) {
    /* The bag still works for this page. */
  }
  // Reduce method will sum all the values in the array
  const count = bag.reduce((total, item) => total + item.quantity, 0);
  document.querySelector(".bag-count").textContent = count;
  bagButton.setAttribute(
    "aria-label",
    "Open shopping bag, " + count + " items",
  );
  const items = document.querySelector("#bag-items");
  items.replaceChildren();
  if (!bag.length) {
    // Creates HTML elements that where not there originally
    const empty = document.createElement("p");
    empty.className = "small";
    empty.textContent = "Your bag is empty. Find something worth spinning.";
    // Add the element inside another element
    items.append(empty);
  }
  bag.forEach((item) => {
    const row = document.createElement("div");
    row.className = "bag-row";
    const img = document.createElement("img");
    img.src = "assets/" + item.id + ".svg";
    img.alt = "";
    const description = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = item.title;
    const details = document.createElement("p");
    details.textContent = item.quantity + " × " + money(item.price);
    description.append(title, details);
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove one " + item.title);
    remove.addEventListener("click", () => {
      item.quantity--;
      bag = bag.filter((product) => product.quantity > 0);
      updateBag();
    });
    row.append(img, description, remove);
    items.append(row);
  });
  document.querySelector("#bag-total").textContent = money(
    bag.reduce((total, item) => total + item.price * item.quantity, 0),
  );
}

//It search for all the buttons that has the .add-button class
document.querySelectorAll(".add-button").forEach((button) => { 
  // We use forEach to get them and add them to the Event listener
  button.addEventListener("click", () => {
    //Get the product info. Destructuring so we dont have to write all the variables for the data
    const { id, title, price } = button.dataset;
    // This is to know if it's already in the bag
    const existing = bag.find((item) => item.id === id);
    if (existing) existing.quantity++; // If it does then add one more
    else bag.push({ id, title, price: Number(price), quantity: 1 }); // If not then add one
    // Originaly the price value is a string, so we need to change it to number
    updateBag();
    notify(title + " added to your bag.");
  });
});
// We used an HTML native element called dialog
bagButton.addEventListener("click", () => dialog.showModal()); //ShowModal is a method that opens a modal dialog 
document
  .querySelectorAll(".close-bag, .close-bag-bottom")
  .forEach((button) => button.addEventListener("click", () => dialog.close()));
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close(); // this closes the dialog
  }
});
updateBag();

// Shop: combine text search, category selection and sorting.
const catalog = document.querySelector("#catalog");
if (catalog) {
  const cards = Array.from(catalog.querySelectorAll(".product"));
  const search = document.querySelector("#search");
  const sort = document.querySelector("#sort");
  const filters = document.querySelectorAll(".filter");
  let genre = "All";
  function renderCatalog() {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    const ordered = [...cards];
    if (sort.value === "low")
      ordered.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    if (sort.value === "high")
      ordered.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
    if (sort.value === "name")
      ordered.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name));
    ordered.forEach((card) => {
      const matches =
        (genre === "All" || card.dataset.genre === genre) &&
        card.dataset.name.toLowerCase().includes(query);
      card.hidden = !matches;
      if (matches) shown++;
      catalog.append(card);
    });
    document.querySelector("#results-count").textContent =
      shown + (shown === 1 ? " record" : " records");
    document.querySelector("#empty-state").hidden = shown !== 0;
  }
  search.addEventListener("input", renderCatalog);
  sort.addEventListener("change", renderCatalog);
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      genre = button.dataset.filter;
      filters.forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      renderCatalog();
    }),
  );
}

// Native audio controls play three original synthesized sample loops.
const audio = document.querySelector("#audio-player");
if (audio) {
  const previewButtons = document.querySelectorAll(".preview-button");
  let current = null;
  function syncPreview() {
    previewButtons.forEach((button) => {
      const playing = button === current && !audio.paused && !audio.ended;
      button.textContent = playing ? "Ⅱ" : "▶";
      button.setAttribute("aria-pressed", String(playing));
    });
  }
  previewButtons.forEach((button) => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      if (current === button && !audio.paused) {
        audio.pause();
        return;
      }
      if (current !== button) {
        current = button;
        audio.src = button.dataset.audio;
        document.querySelector("#track-name").textContent =
          button.dataset.title + " · 10-second sample";
      }
      audio
        .play()
        .catch(() => notify("Use the player controls to start the sample."));
    });
  });
  ["play", "pause", "ended"].forEach((event) =>
    audio.addEventListener(event, syncPreview),
  );
}

// Contact form: native HTML validation plus feedback and a live character count.
const form = document.querySelector("#contact-form");
if (form) {
  const message = document.querySelector("#message");
  const counter = document.querySelector("#char-count");
  const status = document.querySelector("#form-status");
  message.addEventListener("input", () => {
    counter.textContent = message.value.length + " / 500 characters";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const name = document.querySelector("#first-name").value.trim();
    status.textContent =
      "Thanks, " +
      name +
      "! Your form passed validation. This is a demo, so no message was sent.";
    status.hidden = false;
    form.reset();
    counter.textContent = "0 / 500 characters";
  });
}
