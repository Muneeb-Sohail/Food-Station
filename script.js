// ---- Menu data (array of objects) ----
// Each category has one emoji. To show a photo on a tile, add  img: "images/zinger.jpg"  to that option.
var MENU = [
  { category: "Burger", icon: "🍔", options: [
    { name: "Zinger", price: 450 }, { name: "Beef", price: 550 },
    { name: "Chicken", price: 350 }, { name: "None", price: 0 }
  ] },
  { category: "Pizza", icon: "🍕", options: [
    { name: "Small", price: 600 }, { name: "Medium", price: 950 },
    { name: "Large", price: 1400 }, { name: "None", price: 0 }
  ] },
  { category: "Fries", icon: "🍟", options: [
    { name: "Regular", price: 150 }, { name: "Loaded", price: 350 },
    { name: "Cheese", price: 300 }, { name: "None", price: 0 }
  ] },
  { category: "Beverage", icon: "🥤", options: [
    { name: "Pepsi", price: 100 }, { name: "Juice", price: 200 },
    { name: "Shake", price: 300 }, { name: "None", price: 0 }
  ] },
  { category: "Dessert", icon: "🍰", options: [
    { name: "Ice Cream", price: 250 }, { name: "Brownie", price: 300 },
    { name: "Cake", price: 350 }, { name: "None", price: 0 }
  ] },
  { category: "Sauce", icon: "🥫", options: [
    { name: "Garlic", price: 50 }, { name: "Mayo", price: 40 },
    { name: "BBQ", price: 60 }, { name: "None", price: 0 }
  ] }
];

var DELIVERY_CHARGE = 200;
var customer = { name: "", contact: "", type: "" };

function $(id) {
  return document.getElementById(id);
}

function fmt(number) {
  return number.toLocaleString("en-US");
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}

// Returns an <img> only when the option has a photo
function imgHTML(option) {
  if (option.img) {
    return '<span class="ic"><img src="' + option.img + '" alt="' + esc(option.name) + '"></span>';
  }
  return "";
}

// ---- Build the ordering menu ----
function buildMenu() {
  var html = "";

  for (var i = 0; i < MENU.length; i++) {
    var category = MENU[i];

    html += '<div class="cat-card"><h3><span>' + category.icon + "</span>" +
      category.category + '</h3><div class="tiles">';

    for (var j = 0; j < category.options.length; j++) {
      var option = category.options[j];
      var checked = option.name === "None" ? " checked" : "";

      html += '<label class="tile"><input type="radio" name="cat' + i +
        '" value="' + j + '"' + checked + ">" +
        '<div class="tile-body">' + imgHTML(option) +
        '<div class="tile-name">' + option.name +
        '</div><div class="tile-price">Rs. ' + fmt(option.price) +
        "</div></div></label>";
    }

    html += "</div></div>";
  }

  $("menuBox").innerHTML = html;
}

// ---- Build the read-only menu preview ----
function buildPreview() {
  var html = "";

  for (var i = 0; i < MENU.length; i++) {
    var category = MENU[i];

    html += '<div class="mp-cat"><h3>' + category.icon + " " +
      category.category + '</h3><div class="mp-items">';

    for (var j = 0; j < category.options.length; j++) {
      var option = category.options[j];

      if (option.price === 0) {
        continue;
      }

      html += '<div class="mp-item">' + imgHTML(option) +
        "<b>" + option.name + '</b><span class="p">Rs. ' +
        fmt(option.price) + "</span></div>";
    }

    html += "</div></div>";
  }

  $("menuPreview").innerHTML = html;
}

// ---- Steps ----
function setStep(number) {
  $("stepInfo").classList.toggle("hidden", number !== 1);
  $("stepConfirm").classList.toggle("hidden", number !== 2);
  $("stepMenu").classList.toggle("hidden", number !== 3);
  $("bar").classList.toggle("hidden", number !== 3);

  var items = document.querySelectorAll("#steps li");

  for (var i = 0; i < items.length; i++) {
    var step = Number(items[i].dataset.step);

    items[i].classList.toggle("active", step === number);
    items[i].classList.toggle("done", step < number);
  }
}

// ---- Selections and calculations ----
function getSelections() {
  var list = [];

  for (var i = 0; i < MENU.length; i++) {
    var radio = document.querySelector('input[name="cat' + i + '"]:checked');
    var option = MENU[i].options[radio ? Number(radio.value) : 3];

    list.push({
      category: MENU[i].category,
      name: option.name,
      price: option.price
    });
  }

  return list;
}

function getQty() {
  var quantity = Number($("qty").value);

  if (Number.isInteger(quantity) && quantity >= 1 && quantity <= 10) {
    return quantity;
  }

  return 0;
}

function mealTotal(selections) {
  var total = 0;

  for (var i = 0; i < selections.length; i++) {
    total += selections[i].price;
  }

  return total;
}

function discountRate(subtotal) {
  if (subtotal >= 4000) {
    return 0.15;
  }

  if (subtotal >= 2000) {
    return 0.10;
  }

  return 0;
}

// Runs on every selection / quantity change
function updateSubtotal() {
  var quantity = getQty();

  $("orderErr").textContent = quantity ? "" : "Number of meals must be a whole number from 1 to 10.";
  $("subtotal").textContent = "Rs. " + fmt(mealTotal(getSelections()) * quantity);
}

function changeQty(change) {
  var quantity = Number($("qty").value) || 1;

  $("qty").value = Math.min(10, Math.max(1, quantity + change));

  updateSubtotal();
}

// ---- Part A: validation and details confirmation ----
function startOrder() {
  var name = $("custName").value.trim();
  var contact = $("contact").value.trim();
  var type = $("orderType").value;
  var valid = true;

  $("nameErr").textContent = "";
  $("contactErr").textContent = "";
  $("typeErr").textContent = "";

  if (!/^[A-Za-z][A-Za-z .'-]{1,}$/.test(name)) {
    $("nameErr").textContent = "Please enter a valid name.";
    valid = false;
  }

  if (!/^03\d{2}-?\d{7}$/.test(contact)) {
    $("contactErr").textContent = "Use a valid number, e.g. 0300-1234567.";
    valid = false;
  }

  if (!type) {
    $("typeErr").textContent = "Please select an order type.";
    valid = false;
  }

  if (!valid) {
    return;
  }

  customer = { name: name, contact: contact, type: type };

  $("cName").textContent = name;
  $("cContact").textContent = contact;
  $("cType").textContent = type;

  setStep(2);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function confirmIdentity() {
  $("whoChip").textContent = customer.name + " · " + customer.type;

  setStep(3);
  updateSubtotal();

  $("stepMenu").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---- Part C and D: calculate bill and show modal ----
function placeOrder() {
  $("orderErr").textContent = "";
  $("confirmMsg").classList.add("hidden");

  var quantity = getQty();

  if (!quantity) {
    $("orderErr").textContent = "Number of meals must be a whole number from 1 to 10.";
    $("qty").focus();
    return;
  }

  var selections = getSelections();

  if (mealTotal(selections) === 0) {
    $("orderErr").textContent = "Please select at least one item before placing your order.";
    return;
  }

  var subtotal = mealTotal(selections) * quantity;
  var rate = discountRate(subtotal);
  var discount = Math.round(subtotal * rate);
  var delivery = customer.type === "Home Delivery" ? DELIVERY_CHARGE : 0;
  var finalBill = subtotal - discount + delivery;

  $("mInfo").innerHTML =
    "<div><small>Customer</small><b>" + esc(customer.name) + "</b></div>" +
    "<div><small>Contact</small><b>" + esc(customer.contact) + "</b></div>" +
    "<div><small>Order type</small><b>" + esc(customer.type) + "</b></div>" +
    "<div><small>Number of meals</small><b>" + quantity + "</b></div>";

  var rows = "";
  var rowNumber = 0;

  for (var i = 0; i < selections.length; i++) {
    if (selections[i].price === 0) {
      continue;
    }

    rowNumber++;

    rows += "<tr><td>" + rowNumber + "</td><td>" +
      selections[i].category + "</td><td>" + selections[i].name +
      '</td><td class="n">' + fmt(selections[i].price) +
      '</td><td class="n">' + fmt(selections[i].price * quantity) +
      "</td></tr>";
  }

  $("mRows").innerHTML = rows;

  $("mBill").innerHTML =
    "<tr><td>Subtotal</td><td>" + fmt(subtotal) + "</td></tr>" +
    "<tr><td>Discount (" + Math.round(rate * 100) + "%)</td><td>" +
    (discount ? "−" : "") + fmt(discount) + "</td></tr>" +
    "<tr><td>Delivery Charges</td><td>" + fmt(delivery) + "</td></tr>" +
    '<tr class="total"><td>Final Payable Amount</td><td>Rs. ' +
    fmt(finalBill) + "</td></tr>";

  $("confirmBtn").dataset.total = finalBill;

  $("overlay").classList.remove("hidden");
  $("closeX").focus();
}

function closeModal() {
  $("overlay").classList.add("hidden");
}

function confirmOrder() {
  var total = Number($("confirmBtn").dataset.total);

  closeModal();

  var message = $("confirmMsg");

  message.textContent = "Thank you, " + customer.name +
    ". Your order has been confirmed. Total payable: Rs. " + fmt(total) + ".";
  message.classList.remove("hidden");
  message.scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---- Reset selections ----
function resetOrder() {
  buildMenu();

  $("qty").value = 1;
  $("confirmMsg").classList.add("hidden");

  updateSubtotal();
}

// ---- Menu preview modal ----
function openPreview() {
  $("menuOverlay").classList.remove("hidden");
  $("menuClose").focus();
}

function closePreview() {
  $("menuOverlay").classList.add("hidden");
}

function scrollToForm() {
  $("stepInfo").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---- Events ----
$("startBtn").addEventListener("click", startOrder);
$("heroStart").addEventListener("click", scrollToForm);

$("editBtn").addEventListener("click", function () {
  setStep(1);
  scrollToForm();
});

$("changeBtn").addEventListener("click", function () {
  setStep(1);
  scrollToForm();
});

$("confirmIdBtn").addEventListener("click", confirmIdentity);
$("placeBtn").addEventListener("click", placeOrder);
$("resetBtn").addEventListener("click", resetOrder);

$("menuBox").addEventListener("change", updateSubtotal);
$("qty").addEventListener("input", updateSubtotal);
$("minusBtn").addEventListener("click", function () { changeQty(-1); });
$("plusBtn").addEventListener("click", function () { changeQty(1); });

$("modifyBtn").addEventListener("click", function () {
  closeModal();
  $("stepMenu").scrollIntoView({ behavior: "smooth", block: "start" });
});

$("closeX").addEventListener("click", closeModal);
$("confirmBtn").addEventListener("click", confirmOrder);

["viewMenuBtn", "viewMenuBtn2", "viewMenuBtn3"].forEach(function (id) {
  $(id).addEventListener("click", openPreview);
});

$("menuClose").addEventListener("click", closePreview);

$("menuGo").addEventListener("click", function () {
  closePreview();
  scrollToForm();
});

$("overlay").addEventListener("click", function (event) {
  if (event.target === this) {
    closeModal();
  }
});

$("menuOverlay").addEventListener("click", function (event) {
  if (event.target === this) {
    closePreview();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeModal();
    closePreview();
  }
});

// ---- Initial page setup ----
buildMenu();
buildPreview();
setStep(1);
updateSubtotal();