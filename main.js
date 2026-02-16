const books = [];
const STORAGE_KEY = "BOOKSHELF_APP";

// cek localStorage support
function isStorageExist() {
  if (typeof Storage === undefined) {
    alert("Browser kamu tidak mendukung local storage");
    return false;
  }
  return true;
}

// simpan ke localStorage
function saveData() {
  if (isStorageExist()) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }
}

// load data
function loadData() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  if (serializedData !== null) {
    const data = JSON.parse(serializedData);
    books.push(...data);
  }
  document.dispatchEvent(new Event("render-book"));
}

// buat object buku
function generateBookObject(id, title, author, year, isComplete) {
  return { id, title, author, year, isComplete };
}

// cari buku berdasarkan id
function findBook(id) {
  return books.find(book => book.id === id);
}

// cari index buku
function findBookIndex(id) {
  return books.findIndex(book => book.id === id);
}

// render buku ke HTML
function makeBook(book) {
  const title = document.createElement("h3");
  title.innerText = book.title;
  title.setAttribute("data-testid", "bookItemTitle");

  const author = document.createElement("p");
  author.innerText = `Penulis: ${book.author}`;
  author.setAttribute("data-testid", "bookItemAuthor");

  const year = document.createElement("p");
  year.innerText = `Tahun: ${book.year}`;
  year.setAttribute("data-testid", "bookItemYear");

  const container = document.createElement("div");
  container.setAttribute("data-bookid", book.id);
  container.setAttribute("data-testid", "bookItem");

  const actionContainer = document.createElement("div");

  // tombol selesai / belum
  const toggleButton = document.createElement("button");
  toggleButton.setAttribute("data-testid", "bookItemIsCompleteButton");
  toggleButton.innerText = book.isComplete ? "Belum selesai dibaca" : "Selesai dibaca";

  toggleButton.addEventListener("click", () => {
    book.isComplete = !book.isComplete;
    saveData();
    document.dispatchEvent(new Event("render-book"));
  });

  // tombol hapus
  const deleteButton = document.createElement("button");
  deleteButton.innerText = "Hapus Buku";
  deleteButton.setAttribute("data-testid", "bookItemDeleteButton");

  deleteButton.addEventListener("click", () => {
    const index = findBookIndex(book.id);
    books.splice(index, 1);
    saveData();
    document.dispatchEvent(new Event("render-book"));
  });

  // tombol edit
  const editButton = document.createElement("button");
  editButton.innerText = "Edit Buku";
  editButton.setAttribute("data-testid", "bookItemEditButton");

  editButton.addEventListener("click", () => {
    const newTitle = prompt("Judul baru:", book.title);
    const newAuthor = prompt("Penulis baru:", book.author);
    const newYear = prompt("Tahun baru:", book.year);

    if (newTitle && newAuthor && newYear) {
      book.title = newTitle;
      book.author = newAuthor;
      book.year = Number(newYear);
      saveData();
      document.dispatchEvent(new Event("render-book"));
    }
  });

  actionContainer.append(toggleButton, deleteButton, editButton);
  container.append(title, author, year, actionContainer);

  return container;
}

// render semua buku
document.addEventListener("render-book", () => {
  const incompleteBookList = document.getElementById("incompleteBookList");
  const completeBookList = document.getElementById("completeBookList");

  incompleteBookList.innerHTML = "";
  completeBookList.innerHTML = "";

  for (const book of books) {
    const bookElement = makeBook(book);

    if (book.isComplete) {
      completeBookList.append(bookElement);
    } else {
      incompleteBookList.append(bookElement);
    }
  }
});

// tambah buku
document.getElementById("bookForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("bookFormTitle").value;
  const author = document.getElementById("bookFormAuthor").value;
  const year = Number(document.getElementById("bookFormYear").value);
  const isComplete = document.getElementById("bookFormIsComplete").checked;

  const id = +new Date();
  const bookObject = generateBookObject(id, title, author, year, isComplete);

  books.push(bookObject);
  saveData();
  document.dispatchEvent(new Event("render-book"));
  e.target.reset();
});

// fitur search
document.getElementById("searchBook").addEventListener("submit", (e) => {
  e.preventDefault();
  const keyword = document.getElementById("searchBookTitle").value.toLowerCase();

  const filtered = books.filter(book =>
    book.title.toLowerCase().includes(keyword)
  );

  const incompleteBookList = document.getElementById("incompleteBookList");
  const completeBookList = document.getElementById("completeBookList");

  incompleteBookList.innerHTML = "";
  completeBookList.innerHTML = "";

  for (const book of filtered) {
    const bookElement = makeBook(book);
    book.isComplete
      ? completeBookList.append(bookElement)
      : incompleteBookList.append(bookElement);
  }
});

// load saat halaman dibuka
window.addEventListener("load", () => {
  if (isStorageExist()) {
    loadData();
  }
});
