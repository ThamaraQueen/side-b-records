// Mobile menu, shopping bag, catalog, audio and contact form.

// MOBILE MENU
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

// This function is called when the menu button is clicked. It toggles the "open" class on the nav element and updates the aria-expanded attribute for accessibility.
function toggleMenu() {
    nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", nav.classList.contains("open"));
}

menuButton.addEventListener("click", toggleMenu);

// SHOPPING BAG
// Creates an array of objects which is the bag.
let bag = [];
const bagButton = document.querySelector(".bag-button");
const bagCount = document.querySelector(".bag-count");
const bagDialog = document.querySelector(".bag-dialog");
const bagItems = document.getElementById("bag-items");
const bagTotal = document.getElementById("bag-total");
const addButtons = document.querySelectorAll(".add-button");
const closeButtons = document.querySelectorAll(".close-bag, .close-bag-bottom");

// This keeps the bag in the local storage, even in other pages
try {
    const savedBag = localStorage.getItem("sideb-bag");
    if (savedBag !== null) {
        const savedItems = JSON.parse(savedBag);
        if (Array.isArray(savedItems)) {
            for (const item of savedItems) {
                if (item && typeof item.id === "string" && typeof item.title === "string" && Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0) {
                    bag.push(item);
                }
            }
        }
    }
} catch (error) {
    bag = [];
}

// Save the bag to local storage using JSON
function saveBag() {
    try {
        localStorage.setItem("sideb-bag", JSON.stringify(bag)); // Save the bag to local storage using stringify
    } catch (error) {
        // The bag still works on this page if storage is unavailable.
    }
}

// Show a short message when a record is added.
const toast = document.querySelector(".toast");
let toastTimer;

function hideMessage() {
    toast.classList.remove("show");
}

function showMessage(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideMessage, 2400);
}

// Find a record in the bag using a loop
function findRecord(id) {
    for (const record of bag) {
        if (record.id === id) {
            return record;
        }
    }
    return null;
}

function addRecord(event) {
    const button = event.currentTarget;
    const id = button.dataset.id;
    const title = button.dataset.title;
    const price = Number(button.dataset.price);
    const record = findRecord(id);

    if (record === null) {
        bag.push({ id: id, title: title, price: price, quantity: 1 });
    } else {
        record.quantity = record.quantity + 1;
    }

    updateBag();
    showMessage(title + " added to your bag.");
}

// Make one row using DOM elements, like the Module 9 exercise.
function makeBagRow(record) {
    const row = document.createElement("div");
    row.classList.add("bag-row");

    const image = document.createElement("img");
    image.src = "assets/" + record.id + ".svg";
    image.alt = "";

    const description = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = record.title;
    const details = document.createElement("p");
    details.textContent = record.quantity + " × $" + record.price.toFixed(2);

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.classList.add("remove-record");
    removeButton.dataset.id = record.id;
    removeButton.setAttribute("aria-label", "Remove one " + record.title);

    description.appendChild(title);
    description.appendChild(details);
    row.appendChild(image);
    row.appendChild(description);
    row.appendChild(removeButton);
    return row;
}

function updateBag() {
    let count = 0;
    let total = 0;
    bagItems.innerHTML = "";

    for (const record of bag) {
        count = count + record.quantity;
        total = total + record.price * record.quantity;
        bagItems.appendChild(makeBagRow(record));
    }

    if (bag.length === 0) {
        const empty = document.createElement("p");
        empty.classList.add("small");
        empty.textContent = "Your bag is empty. Find something worth spinning.";
        bagItems.appendChild(empty);
    }

    bagCount.textContent = count;
    bagTotal.textContent = "$" + total.toFixed(2);
    bagButton.setAttribute("aria-label", "Open shopping bag, " + count + " items");
    saveBag();
}

// The bag rows are recreated by updateBag() 
function removeRecord(event) {
    if (event.target.classList.contains("remove-record")) {
        const id = event.target.dataset.id;
        const remaining = [];

        for (const record of bag) {
            if (record.id === id) {
                record.quantity = record.quantity - 1;
            }
            if (record.quantity > 0) {
                remaining.push(record);
            }
        }

        bag = remaining;
        updateBag();
    }
}

function openBag() {
    bagDialog.showModal();
}

function closeBag() {
    bagDialog.close();
}

for (const button of addButtons) {
    button.addEventListener("click", addRecord);
}
for (const button of closeButtons) {
    button.addEventListener("click", closeBag);
}
bagButton.addEventListener("click", openBag);
bagItems.addEventListener("click", removeRecord);
updateBag();

// SEARCH AND FILTERS
const catalog = document.getElementById("catalog");
const search = document.getElementById("search");
const sort = document.getElementById("sort");
const filters = document.querySelectorAll(".filter");
let genre = "All";
const cards = [];

// This sorts the cards by the selected option.
function compareRecords(a, b) {
    if (sort.value === "low") {
        return Number(a.dataset.price) - Number(b.dataset.price);
    } else if (sort.value === "high") {
        return Number(b.dataset.price) - Number(a.dataset.price);
    } else if (sort.value === "name") {
        return a.dataset.name.localeCompare(b.dataset.name);
    }
    return 0;
}

// This function updates the catalog display based on the search query and sort options
function renderCatalog() {
    const query = search.value.trim().toLowerCase();
    const orderedCards = cards.slice();
    let shown = 0;

    if (sort.value !== "featured") {
        orderedCards.sort(compareRecords);
    }

    for (const card of orderedCards) {
        const name = card.dataset.name.toLowerCase();
        const matchesGenre = genre === "All" || card.dataset.genre === genre;
        const matchesSearch = name.includes(query);

        if (matchesGenre && matchesSearch) {
            card.hidden = false;
            shown = shown + 1;
        } else {
            card.hidden = true;
        }
        catalog.appendChild(card);
    }

    const results = document.getElementById("results-count");
    const emptyState = document.getElementById("empty-state");
    if (shown === 1) {
        results.textContent = "1 record";
    } else {
        results.textContent = shown + " records";
    }
    emptyState.hidden = shown !== 0;
}

function chooseGenre(event) {
    const clicked = event.currentTarget;
    for (const button of filters) {
        button.classList.remove("active");
        button.setAttribute("aria-pressed", "false");
    }
    clicked.classList.add("active");
    clicked.setAttribute("aria-pressed", "true");
    genre = clicked.dataset.filter;
    renderCatalog();
}

// Only shop.html has the full catalog.
if (catalog !== null) {
    for (const card of catalog.querySelectorAll(".product")) {
        cards.push(card);
    }
    search.addEventListener("input", renderCatalog);
    sort.addEventListener("change", renderCatalog);
    for (const button of filters) {
        button.addEventListener("click", chooseGenre);
    }
    renderCatalog();
}

// LISTENING TO AUDIO
const audio = document.getElementById("audio-player");
const previewButtons = document.querySelectorAll(".preview-button");
let currentPreview = null;

// This function updates the preview buttons to show the correct state (play or pause) based on the current audio playback status
function updatePreviewButtons() {
    for (const button of previewButtons) {
        if (button === currentPreview && !audio.paused && !audio.ended) {
            button.textContent = "Ⅱ";
            button.setAttribute("aria-pressed", "true");
        } else {
            button.textContent = "▶";
            button.setAttribute("aria-pressed", "false");
        }
    }
}

function audioError() {
    showMessage("Use the player controls to start the sample.");
}

//This function plays or pauses the audio preview based on the current state and updates the track name displayed to the user.
function playPreview(event) {
    const button = event.currentTarget;
    if (currentPreview === button && !audio.paused) {
        audio.pause();
    } else {
        if (currentPreview !== button) {
            currentPreview = button;
            audio.src = button.dataset.audio;
            document.getElementById("track-name").textContent = button.dataset.title + " · 10-second sample";
        }
        // play() returns a promise; handle a browser playback error.
        audio.play().catch(audioError);
    }
}

if (audio !== null) {
    for (const button of previewButtons) {
        button.setAttribute("aria-pressed", "false");
        button.addEventListener("click", playPreview);
    }
    audio.addEventListener("play", updatePreviewButtons);
    audio.addEventListener("pause", updatePreviewButtons);
    audio.addEventListener("ended", updatePreviewButtons);
}

// ---------- Contact form ----------
const form = document.getElementById("contact-form");
const message = document.getElementById("message");
const counter = document.getElementById("char-count");
const status = document.getElementById("form-status");

function countCharacters() {
    counter.textContent = message.value.length + " / 500 characters";
}

function submitForm(event) {
    event.preventDefault();
    const name = document.getElementById("first-name").value.trim();
    status.textContent = "Thanks, " + name + "! Your form passed validation. This is a demo, so no message was sent.";
    status.hidden = false;
    form.reset();
    countCharacters();
}

// HTML required, type and minlength attributes handle validation.
if (form !== null) {
    message.addEventListener("input", countCharacters);
    form.addEventListener("submit", submitForm);
}
