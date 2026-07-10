const API_BASE_URL = "http://localhost:3000";

const loadButton = document.querySelector("#load-items");
const searchDepartmentInput = document.querySelector("#load-items-department")
const searchIdInput = document.querySelector("#load-items-id")
const itemList = document.querySelector("#items");
const form = document.querySelector("#add-item-form");
const itemNameInput = document.querySelector("#item-name");
const itemDepartmentInput = document.querySelector("#item-department");
const itemQuantityInput = document.querySelector("#item-quantity");
const statusBox = document.querySelector("#status");
const editIdBox = document.querySelector("#editing-identity");
const nameBox = document.querySelector("#name-label");
const departmentBox = document.querySelector("#department-label");
const quantityBox = document.querySelector("#quantity-label");
const resetEditButton = document.querySelector("#reset-edit");

function shouldOverwrite() {
    const newName = itemNameInput.value.trim();
    const newDepartment = itemDepartmentInput.value.trim();
    const newQuantity = itemQuantityInput.value.trim();
    const original = getOriginalEditValues();
    console.log(`${newName} : ${original.name} => ${newName != original.name}`);
    console.log(`${newDepartment} : ${original.department} => ${newDepartment != original.department}`);
    console.log(`${newQuantity} : ${original.quantity} => ${Number(newQuantity) != Number(original.quantity)}`);
    return (newName !== original.name &&
        newDepartment !== original.department &&
        Number(newQuantity) !== Number(original.quantity));
}
function shouldEdit() {
    const newName = itemNameInput.value.trim();
    const newDepartment = itemDepartmentInput.value.trim();
    const newQuantity = itemQuantityInput.value.trim();
    const original = getOriginalEditValues();
    console.log(`${newName} : ${original.name} => ${newName != original.name}`);
    console.log(`${newDepartment} : ${original.department} => ${newDepartment != original.department}`);
    console.log(`${newQuantity} : ${original.quantity} => ${Number(newQuantity) != Number(original.quantity)}`);
    return (newName !== original.name ||
        newDepartment !== original.department ||
        Number(newQuantity) !== Number(original.quantity));
}

function resetOriginalEditValues() {
    nameBox.textContent = `Name: New Name`;
    departmentBox.textContent = `Department: New Department`;
    quantityBox.textContent = `Quantity: New Quantity`;
}
function getOriginalEditValues() {
    const name = nameBox.textContent.slice(nameBox.textContent.indexOf(":") + 1).trim();
    const department = departmentBox.textContent.slice(departmentBox.textContent.indexOf(":") + 1).trim();
    const quantity = quantityBox.textContent.slice(quantityBox.textContent.indexOf(":") + 1).trim();
    return {name: name, department: department, quantity: quantity};
}
function setOriginalEditValues(name, department, quantity) {
    nameBox.textContent = `Name: ${name}`;
    departmentBox.textContent = `Department: ${department}`;
    quantityBox.textContent = `Quantity: ${quantity}`;
}

function setStatus(message) {
    statusBox.textContent = message;
}

function setEditingId(id) {
    editIdBox.textContent = `Editing: Item ${id}`;
}

function getEditingId() {
    return (Number(editIdBox.textContent.trim().split(" ").pop()))
}

function resetEditingId() {
    editIdBox.textContent = `Editing: New Item`;
}

function isNewItem(message) {
    return editIdBox.textContent.trim() == `Editing: New Item`;
}

function renderItems(items) {
    itemList.replaceChildren();

    for (const item of items) {
        const li = document.createElement("li");

        const text = document.createElement("span");
        text.textContent = `${item.id}: ${item.name} (${item.quantity}) #${item.department}`;

        const buttons = document.createElement('div');
        buttons.className = 'button-group';
        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.addEventListener("click", () => { editItem(item.id, item.name, item.quantity, item.department) });
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener("click", () => { deleteItem(item.id) });
        buttons.appendChild(editButton)
        buttons.appendChild(deleteButton)

        li.appendChild(text)
        li.appendChild(buttons)

        itemList.appendChild(li);
    }
}

async function loadItems() {
    setStatus("Loading items...");

    try {
        const department = searchDepartmentInput.value.trim();
        const id = searchIdInput.value.trim();
        var command = `${API_BASE_URL}/api/items`

        const validId = id && Number(id) > 0;

        if (validId && searchDepartmentInput) {
            command = `${API_BASE_URL}/api/items/${id}?department=${department}`
        } else if (searchDepartmentInput) {
            command = `${API_BASE_URL}/api/items?department=${department}`
        } else if (validId) {
            command = `${API_BASE_URL}/api/items/${id}`
        }

        const response = await fetch(command);

        if (response.status == 404) {
            setStatus("No items matching the filters");
        } else if (!response.ok) {
            throw new Error(`GET /api/items failed with status ${response.status}`);
        } else {
            const data = await response.json();
            renderItems(data.items);
            if (data.items.length != 0) {
                setStatus("Items loaded.");
            } else {
                setStatus("No items matching the filters");
            }
        }


        
    } catch (error) {
        setStatus(error.message);
    }
}

async function addItem(name, quantity, department) {
    setStatus("Adding item...");

    try {
        const response = await fetch(`${API_BASE_URL}/api/items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, quantity, department })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message ?? `POST /api/items failed with status ${response.status}`);
        }

        setStatus(`Added item: ${data.item.name}`);
    } catch (error) {
        setStatus(error.message);
    }
}

async function editItem(id, name, quantity, department) {
    setEditingId(id);
    setOriginalEditValues(name, department, quantity);
    itemNameInput.value = name;
    itemDepartmentInput.value = department;
    itemQuantityInput.value = quantity;
}

async function submitEditItem(id, name, quantity, department) {
    setStatus("Editing item...");

    try {
        const response = await fetch(`${API_BASE_URL}/api/items/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, quantity, department })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message ?? `POST /api/items failed with status ${response.status}`);
        }

        setStatus(`Added item: ${data.item.name}`);
    } catch (error) {
        setStatus(error.message);
    }
}

async function submitOverrideItem(id, name, quantity, department) {
    setStatus("Overwriting item...");

    try {
        const response = await fetch(`${API_BASE_URL}/api/items/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, quantity, department })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message ?? `POST /api/items failed with status ${response.status}`);
        }

        setStatus(`Added item: ${data.item.name}`);
    } catch (error) {
        setStatus(error.message);
    }
}

async function deleteItem(id) {
    setStatus("Deleting item...");

    try {
        const response = await fetch(`${API_BASE_URL}/api/items/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message ?? `DELETE /api/items:${id} failed with status ${response.status}`);
        }

        setStatus(`Deleted item: ${id}`);
    } catch (error) {
        setStatus(error.message);
    }

    await loadItems();
}

function resetEditItem() {
    resetEditingId();
    resetOriginalEditValues();
    itemNameInput.value = "";
    itemDepartmentInput.value = "";
    itemQuantityInput.value = "0";
}

loadButton.addEventListener("click", loadItems);

resetEditButton.addEventListener("click", resetEditItem);

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = itemNameInput.value.trim();
    const department = itemDepartmentInput.value.trim();
    const quantity = Number(itemQuantityInput.value);

    if (!name || !department || !Number.isInteger(quantity) || quantity < 0) {
        setStatus("Enter a name and a non-negative integer quantity.");
        return;
    }

    if (isNewItem()) {
        await addItem(name, quantity, department);
    } else if (shouldOverwrite()) {
        await submitOverrideItem(getEditingId(), name, quantity, department)
    } else if (shouldEdit()) {
        await submitEditItem(getEditingId(), name, quantity, department)
    }
    resetEditItem()
    await loadItems();
});
