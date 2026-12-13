const books = [
    { id: 1, title: "Berserk", author: "SWuW",
      category: "Manga", image: "berserk.png" },
    { id: 2, title: "The Lord of the Rings", author: "J. R. R. Tolkien",
      category: "Fantasy", image: "rings.png" },
    { id: 3, title: "Harry Potter", author: "J. K. Rowling",
      category: "Fantasy", image: "potter.png" },
    { id: 4, title: "The Wheel of Time", author: "Robert Jordan & Brandon Sanderson",
      category: "Fantasy", image: "wheel.png" },
    { id: 5, title: "Ruination", author: "Anthony Reynolds",
      category: "Fantasy", image: "ruination.png" },
    { id: 6, title: "Vagabond", author: "Takehiko Inoue",
      category: "Manga", image: "vagabond.png" },
    { id: 7, title: "Norse Mythology", author: "Neil Gaiman",
      category: "Mythology", image: "norse.png" }
];

const query = document.querySelector("#query");
const available = document.querySelector("#available");
const categories = document.querySelectorAll("#categories button");
const shelf = document.querySelector("#books");
const form = document.querySelector("#reserve");
const reader = document.querySelector("#reader");
const desk = document.querySelector("#desk");
const github = document.querySelector("#github");
const profile = document.querySelector("#profile");
let category = "All books";
let chosenBook;

const isAvailable = book => !book.reservation;


function showSection(id) {
    document.querySelectorAll("main > section").forEach(function (section) {
        section.classList.toggle("hidden", section.id !== id);
    });
    document.querySelectorAll("nav a").forEach(function (link) {
        link.classList.toggle("current", link.getAttribute("href") === "#" + id);
    });
    window.scrollTo(0, 0);
}

function showCatalog() {
    displayBooks();
    showSection("catalog");
}

document.querySelectorAll('a[href="#catalog"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        showCatalog();
    });
});

document.querySelector('a[href="#reservations"]').addEventListener("click", function (event) {
    event.preventDefault();
    showReservations("");
});


function displayBooks() {
    const term = query.value.trim().toLowerCase();
    const matches = books.filter(function (book) {
        const text = book.title.toLowerCase() + " " + book.author.toLowerCase();
        const inCategory = category === "All books" || book.category === category;
        const inStock = !available.checked || isAvailable(book);
        return text.includes(term) && inCategory && inStock;
    });

    const cards = matches.map(makeCard);
    shelf.textContent = "";
    for (let i = 0; i < cards.length; i++) {
        shelf.appendChild(cards[i]);
    }

    const total = matches.length;
    document.querySelector("#results").textContent = total === 1 ? "1 book" : total + " books";
    document.querySelector("#empty").classList.toggle("hidden", total > 0);
    const noFilters = !term && category === "All books" && !available.checked;
    document.querySelector("#clear").classList.toggle("hidden", noFilters);
}

function makeCard(book) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
        <div class="art book-${book.id}">
            <img class="cover" src="images/${book.image}" alt="">
        </div>
        <h3>${book.title}</h3>
        <p>${book.author}</p>
        <div class="action">
            <span class="status">Available</span>
            <button>Reserve</button>
        </div>`;

    const button = card.querySelector("button");
    const status = button.previousElementSibling;
    if (book.reservation) {
        status.textContent = "Reserved";
        status.classList.add("held");
        button.textContent = "Manage";
        button.addEventListener("click", () => showReservations(""));
    } else {
        button.addEventListener("click", () => openForm(book.id));
    }
    return card;
}

function selectCategory(button) {
    document.querySelector("#categories .selected").classList.remove("selected");
    button.classList.add("selected");
    category = button.textContent;
    displayBooks();
}

categories.forEach(function (button) {
    button.addEventListener("click", () => selectCategory(button));
});

query.addEventListener("input", displayBooks);
available.addEventListener("change", displayBooks);
document.querySelector("#search").addEventListener("submit", function (event) {
    event.preventDefault();
    displayBooks();
});

document.querySelector("#clear").addEventListener("click", function () {
    query.value = "";
    available.checked = false;
    selectCategory(categories[0]);
});

 
function openForm(id) {
    chosenBook = books.find(book => book.id === id);
    if (!chosenBook) return;

    const saved = chosenBook.reservation;
    document.querySelector("#form-title").textContent = saved ? "Edit reservation" : "Reserve a book";
    document.querySelector("#chosen-cover").src = "images/" + chosenBook.image;
    document.querySelector("#chosen-category").textContent = chosenBook.category;
    document.querySelector("#chosen-title").textContent = chosenBook.title;
    document.querySelector("#chosen-author").textContent = chosenBook.author;
    document.querySelector("#confirm").textContent = saved ? "Save changes" : "Confirm reservation";
    document.querySelector("#error").hidden = true;
    reader.value = saved ? saved.name : "";
    desk.value = saved ? saved.desk : "";

    const title = encodeURIComponent(chosenBook.title);
    const author = encodeURIComponent(chosenBook.author.split(" & ")[0]);
    document.querySelector("#editions").href =
        "https://openlibrary.org/search?title=" + title + "&author=" + author;
    profile.textContent = "";
    showSection("pickup");
}

form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = reader.value.trim();
    if (name === "") {
        document.querySelector("#error").hidden = false;
        reader.focus();
        return;
    }
    const editing = chosenBook.reservation;
    chosenBook.reservation = { name: name, desk: desk.value };
    const message = editing ? "Updated pickup for " : "Reserved ";
    showReservations(message + chosenBook.title + ".");
});

document.querySelector("#discard").addEventListener("click", function () {
    if (chosenBook.reservation) showReservations("");
    else showCatalog();
});

function cancelReservation(book) {
    if (confirm("Cancel your reservation for " + book.title + "?")) {
        book.reservation = null;
        showReservations("Canceled the reservation for " + book.title + ".");
    }
}

function showReservations(message) {
    const rows = document.querySelector("#list tbody");
    rows.textContent = "";
    const reserved = books.filter(book => book.reservation);
    reserved.forEach(function (book) {
        const row = document.createElement("tr");
        row.innerHTML = `<td></td><td></td><td></td>
            <td><button class="link">Edit</button>
            <button class="link">Cancel</button></td>`;
        row.children[0].textContent = book.title;
        row.children[1].textContent = book.reservation.name;
        row.children[2].textContent = book.reservation.desk;
        const buttons = row.querySelectorAll("button");
        buttons[0].addEventListener("click", () => openForm(book.id));
        buttons[1].addEventListener("click", () => cancelReservation(book));
        rows.appendChild(row);
    });

    const count = books.reduce((sum, book) => sum + (book.reservation ? 1 : 0), 0);
    document.querySelector("#count").textContent = count;
    document.querySelector("#no-reservations").classList.toggle("hidden", count > 0);
    document.querySelector("#list").classList.toggle("hidden", count === 0);
    const notice = document.querySelector("#message");
    notice.textContent = message;
    notice.classList.toggle("hidden", message === "");
    showSection("reservations");
}


function getAccount(username) {
    return fetch("https://api.github.com/users/" + username).then(function (response) {
        if (response.ok) return response.json();
        return null;
    });
}

async function showLibrary() {
    const username = "internetarchive";
    github.disabled = true;
    profile.textContent = "Loading profile…";
    try {
        const account = await getAccount(username);
        if (account) {
            profile.textContent = (account.name || account.login) + " · " +
                account.public_repos + " public repositories. ";
            const link = document.createElement("a");
            link.href = "https://github.com/internetarchive/openlibrary";
            link.textContent = "View Open Library";
            link.rel = "noopener";
            link.target = "_blank";
            profile.appendChild(link);
        } else {
            profile.textContent = "Profile unavailable. Try again later.";
        }
    } catch (error) {
        profile.textContent = "Cannot reach GitHub. Check your connection and try again.";
    }
    github.disabled = false;
}

github.addEventListener("click", showLibrary);
displayBooks();
