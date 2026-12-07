// Mobile menu, shopping bag, catalog, audio and contact form.

// MOBILE MENU TOGGLE
// We created variables for the menu button and the nav element
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
// This function toggles the "open" class on the nav element and update the aria-expanded attribute on the menu button
function toggleMenu() {
    nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", nav.classList.contains("open"));
}

menuButton.addEventListener("click", toggleMenu);

// SHOPPING BAG
let bag = []; // The bag is an array of objects, each with id, title, price and quantity properties
const bagButton = document.querySelector(".bag-button");
const bagCount = document.querySelector(".bag-count");
const bagDialog = document.querySelector(".bag-dialog");
const bagItems = document.getElementById("bag-items");
const bagTotal = document.getElementById("bag-total");
const addButtons = document.querySelectorAll(".add-button");
const closeButtons = document.querySelectorAll(".close-bag, .close-bag-bottom");
//keep the bag when visiting another page.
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

// This function saves the bag to localStorage, but it is not critical if it fails.
function saveBag() {
    try {
        localStorage.setItem("sideb-bag", JSON.stringify(bag)); // stringify converts the array to a string for storage
    } catch (error) {
        // The bag still works on this page if storage is unavailable.
    }
}

// MESSAGE TOAST
const toast = document.querySelector(".toast");
let toastTimer;
// This function hides the toast message after a short delay
function hideMessage() {
    toast.classList.remove("show");
}
// This function shows a short message when a record is added
function showMessage(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideMessage, 2400);
}

// this function finds a record in the bag by its id, or returns null if not found using a for loop
function findRecord(id) {
    for (const record of bag) {
        if (record.id === id) {
            return record;
        }
    }
    return null;
}
// This function adds a record to the bag when the "Add to Bag" button is clicked
function addRecord(event) {
    const button = event.currentTarget;
    const id = button.dataset.id;
    const title = button.dataset.title;
    const price = Number(button.dataset.price);
    const record = findRecord(id);
    // If the record is not already in the bag, add it with quantity 1. If it is, then increase the quantity by 1
    if (record === null) {
        bag.push({ id: id, title: title, price: price, quantity: 1 });
    } else {
        record.quantity = record.quantity + 1;
    }

    updateBag();
    showMessage(title + " added to your bag.");
}

// Make one row using DOM elements, like the Module 9 exercise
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

    // Append the elements to the row in the correct order
    description.appendChild(title);
    description.appendChild(details);
    row.appendChild(image);
    row.appendChild(description);
    row.appendChild(removeButton);
    return row;
}

// The function updates the bag dialog with the current items, total price and item count. It also saves the bag to localStorage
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

// Event delegation: the bag rows are recreated by updateBag().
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

// SHOP SEARCH AND FILTERS
const catalog = document.getElementById("catalog");
const search = document.getElementById("search");
const sort = document.getElementById("sort");
const filters = document.querySelectorAll(".filter");
let genre = "All";
const cards = [];

// Extra array method: sort the cards by the selected option.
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
    // This conditional sorts the cards by the selected option, unless it's "featured" which is the default order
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
// This function handles the click event on the genre filter buttons. It updates the active button, sets the genre variable, and calls renderCatalog() to update the displayed records
function chooseGenre(event) {
    const clicked = event.currentTarget;
    for (const button of filters) {
        button.classList.remove("active");
        button.setAttribute("aria-pressed", "false");
    }
    clicked.classList.add("active");
    clicked.setAttribute("aria-pressed", "true");
    genre = clicked.dataset.filter; // the dataset property allows us to access data-* attributes on the button
    renderCatalog(); // This function is called to update the displayed records based on the selected genre and search query
}

// Only shop.html has the full catalog.
if (catalog !== null) {
    for (const card of catalog.querySelectorAll(".product")) {
        cards.push(card); // the push() method adds the card to the end of the cards array
    }
    search.addEventListener("input", renderCatalog);
    sort.addEventListener("change", renderCatalog);
    for (const button of filters) {
        button.addEventListener("click", chooseGenre);
    }
    renderCatalog();
}

// LISTENING SECTION
const audio = document.getElementById("audio-player");
const previewButtons = document.querySelectorAll(".preview-button");
let currentPreview = null;

// This function updates the preview buttons to show the correct icon and aria-pressed state based on the current audio state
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

// This function plays or pauses the audio preview when a button is clicked. It also updates the track name and handles errors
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
// Only the listening section has audio previews
if (audio !== null) {
  // This adds event listeners to the preview buttons and the audio element
    for (const button of previewButtons) {
        button.setAttribute("aria-pressed", "false");
        button.addEventListener("click", playPreview);
    }
    audio.addEventListener("play", updatePreviewButtons);
    audio.addEventListener("pause", updatePreviewButtons);
    audio.addEventListener("ended", updatePreviewButtons);
}

// CONTACT FORM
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
    status.textContent = "Thanks, " + name + "! Your form passed validation. This is a demo, so no message was sent."; // status.textContent is used to show a message to the user
    status.hidden = false;
    form.reset(); // reset the form fields to their default values
    countCharacters(); // reset the character count to 0
}

// HTML required, type and minlength attributes handle validation.
if (form !== null) {
    message.addEventListener("input", countCharacters);
    form.addEventListener("submit", submitForm);
}
