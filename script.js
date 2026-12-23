
const defaultPages = {
    Drivers: [
        { ID: 1, Name: "Ali Khan", License: "DL-1001", Phone: "03001234567", Status: "Active" },
        { ID: 2, Name: "Ahmed Raza", License: "DL-1002", Phone: "03111234567", Status: "Active" },
        { ID: 3, Name: "Usman Ali", License: "DL-1003", Phone: "03221234567", Status: "Inactive" }
    ],
    Vehicles: [
        { ID: 1, Name: "Toyota Corolla", Number: "LEA-1234", Type: "Car", Status: "Available" },
        { ID: 2, Name: "Honda Civic", Number: "LEB-5678", Type: "Car", Status: "In Use" }
    ],
    Customers: [
        { ID: 1, Name: "Hassan", Email: "hassan@gmail.com", Phone: "03001112222" },
        { ID: 2, Name: "Bilal", Email: "bilal@gmail.com", Phone: "03112223333" }
    ],
    Bookings: [
        { ID: 1, Customer: "Hassan", Vehicle: "Toyota Corolla", Date: "2026-12-20", Status: "Confirmed" },
        { ID: 2, Customer: "Bilal", Vehicle: "Honda Civic", Date: "2026-12-21", Status: "Pending" }
    ],
    Trips: [
        { ID: 1, Driver: "Ali Khan", Vehicle: "Toyota Corolla", Destination: "Lahore", Status: "Completed" },
        { ID: 2, Driver: "Ahmed Raza", Vehicle: "Honda Civic", Destination: "Islamabad", Status: "Ongoing" }
    ],
    Payments: [
        { ID: 1, Customer: "Hassan", Amount: "Rs. 5000", Method: "Cash", Status: "Paid" },
        { ID: 2, Customer: "Bilal", Amount: "Rs. 7000", Method: "Online", Status: "Pending" }
    ],
    Reports: [
        { ID: 1, Report: "Monthly Trips", Date: "2026-12-20", Status: "Generated" },
        { ID: 2, Report: "Payment Summary", Date: "2026-12-21", Status: "Generated" }
    ]
};

let pages = defaultPages;

try {
    const savedData = localStorage.getItem("fleetProData");

    if (savedData) {
        pages = JSON.parse(savedData);
    }
} catch (error) {
    pages = defaultPages;
}

let currentPage = "Dashboard";

function savePages() {
    localStorage.setItem("fleetProData", JSON.stringify(pages));
}

function showPage(page) {
    currentPage = page;

    document.getElementById("pageTitle").textContent = page;

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    const content = document.getElementById("content");

    if (page === "Dashboard") {
        content.innerHTML = `
            <div class="cards">
                <div class="card">
                    <h3>Total Drivers</h3>
                    <h2>${pages.Drivers.length}</h2>
                </div>

                <div class="card">
                    <h3>Total Vehicles</h3>
                    <h2>${pages.Vehicles.length}</h2>
                </div>

                <div class="card">
                    <h3>Total Customers</h3>
                    <h2>${pages.Customers.length}</h2>
                </div>

                <div class="card">
                    <h3>Total Bookings</h3>
                    <h2>${pages.Bookings.length}</h2>
                </div>
            </div>

            <div class="page-box">
                <h2>Welcome to FleetPro</h2>
                <p>Manage your transport operations from one place.</p>
            </div>
        `;
    } else {
        renderTable(page);
    }
}

function renderTable(page, searchText = "") {
    const content = document.getElementById("content");
    const records = pages[page];

    if (!records) return;

    const columns = Object.keys(records[0] || {});

    const filteredRecords = records
        .map((record, index) => ({ record, index }))
        .filter(item =>
            Object.values(item.record).some(value =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );

    content.innerHTML = `
        <div class="page-box">

            <div class="table-header">
                <h2>${page} Management</h2>
                <button class="add-btn" onclick="addRecord()">+ Add New</button>
            </div>

            <input
                type="text"
                id="searchInput"
                class="search-input"
                placeholder="Search ${page.toLowerCase()}..."
                value="${searchText}"
            >

            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            ${columns.map(column => `<th>${column}</th>`).join("")}
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${filteredRecords.map(item => `
                            <tr>
                                ${columns.map(column => `<td>${item.record[column]}</td>`).join("")}
                                <td>
                                    <button class="edit-btn" onclick="editRecord(${item.index})">Edit</button>
                                    <button class="delete-btn" onclick="deleteRecord(${item.index})">Delete</button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>

                ${filteredRecords.length === 0
                    ? "<p class='no-results'>No matching records found.</p>"
                    : ""}
            </div>

        </div>
    `;

    const searchInput = document.getElementById("searchInput");

    searchInput.addEventListener("input", function () {
        const value = this.value;
        const position = this.selectionStart;

        renderTable(page, value);

        const newInput = document.getElementById("searchInput");
        newInput.focus();
        newInput.setSelectionRange(position, position);
    });
}

function addRecord() {
    const columns = Object.keys(pages[currentPage][0] || {});
    const newRecord = {};

    for (const column of columns) {
        const value = prompt("Enter " + column + ":");

        if (value === null) {
            return;
        }

        newRecord[column] = value;
    }

    pages[currentPage].push(newRecord);

    savePages();
    showPage(currentPage);
}

function editRecord(index) {
    const record = pages[currentPage][index];

    Object.keys(record).forEach(column => {
        const value = prompt("Update " + column + ":", record[column]);

        if (value !== null) {
            record[column] = value;
        }
    });

    savePages();
    showPage(currentPage);
}

function deleteRecord(index) {
    const confirmDelete = confirm("Are you sure you want to delete this record?");

    if (confirmDelete) {
        pages[currentPage].splice(index, 1);

        savePages();
        showPage(currentPage);
    }
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        showPage(this.dataset.page);
    });
});

showPage("Dashboard");
