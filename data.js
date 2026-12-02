const IMAGE_FOLDER = "images/";

function resolvePicUrl(picValue) {
  if (!picValue || !picValue.trim()) {
    return "";
  }
  const clean = picValue.trim();
  if (clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("images/")) {
    return clean;
  }
  return `${IMAGE_FOLDER}${clean}`;
}

const DEFAULT_MENU_ITEMS = [
  // TEAS (3)
  { id: 1, name: "Masala Chai", price: 20, category: "Teas", pic: "black-coffee.jpg" },
  { id: 2, name: " Elaichi Chai", price: 25, category: "Teas", pic: "elaichi-chai.jpg" },
  { id: 3, name: " Rose Tea", price: 30, category: "Teas", pic: "rose-tea.jpg" },

  // COFFEES (2)
  { id: 4, name: "Desi Filter Coffee", price: 35, category: "Coffees", pic: "black-coffee.jpg" },
  { id: 5, name: "Cold Coffee Ice-Cream", price: 70, category: "Coffees", pic: "cold-coffee.jpg" },

  // DESSERTS (4)
  { id: 6, name: "Hot Gulab Jamun (2 pcs)", price: 40, category: "Desserts", pic: "gulab-jamun.jpg" },
  { id: 7, name: "Kesar Rasgulla (2 pcs)", price: 45, category: "Desserts", pic: "rasgulla.jpg" },
  { id: 8, name: "Vanilla Scoop Cup", price: 35, category: "Desserts", pic: "vanilla-icecream.jpg" },


  // SNACKS (4)
  { id: 10, name: "Crispy Samosa (2 pcs)", price: 30, category: "Snacks", pic: "samosa.jpg" },
  { id: 11, name: "Butter Bun Maska", price: 35, category: "Snacks", pic: "bun-maska.jpg" },
  { id: 12, name: "Paneer Cheese Patties", price: 45, category: "Snacks", pic: "cheese-patties.jpg" },
  { id: 13, name: "Aloo Vada Pav", price: 30, category: "Snacks", pic: "vada-pav.jpg" },

  // COLD DRINKS (3)
  { id: 14, name: "Chilled Masala Lassi", price: 40, category: "Cold Drinks", pic: "masala-lassi.jpg" },
  { id: 15, name: "Nimbu Soda Sparkle", price: 30, category: "Cold Drinks", pic: "nimbu-soda.jpg" },
  { id: 16, name: "Cold Cola Bottle", price: 25, category: "Cold Drinks", pic: "cold-cola.jpg" },

  // FOOD (4)
  { id: 17, name: "Veg Grilled Sandwich", price: 55, category: "Food", pic: "veg-sandwich.jpg" },
  { id: 18, name: "Cheese Corn Toast", price: 60, category: "Food", pic: "cheese-toast.jpg" },
  { id: 19, name: "Crispy French Fries", price: 50, category: "Food", pic: "french-fries.jpg" },
  { id: 20, name: "Masala Maggi Bowl", price: 45, category: "Food", pic: "masala-maggi.jpg" }
];

const DEFAULT_TABLES = [
  { id: 1, status: "free" },
  { id: 2, status: "booked" },
  { id: 3, status: "free" },
  { id: 4, status: "free" }
];

function getMenuData() {
  return [...DEFAULT_MENU_ITEMS];
}

function getSelectedCart() {
  const saved = localStorage.getItem("cj_cart_v3");
  return saved ? JSON.parse(saved) : [];
}

function saveSelectedCart(cart) {
  localStorage.setItem("cj_cart_v3", JSON.stringify(cart));
}

function getTablesData() {
  const saved = localStorage.getItem("cj_tables_v3");
  return saved ? JSON.parse(saved) : [...DEFAULT_TABLES];
}

function saveTablesData(tables) {
  localStorage.setItem("cj_tables_v3", JSON.stringify(tables));
}

function getBookingInfo() {
  const saved = localStorage.getItem("cj_booking_v3");
  return saved ? JSON.parse(saved) : { orderType: "Dine-in", table: "Table 1", guest: "", slot: "" };
}

function saveBookingInfo(info) {
  localStorage.setItem("cj_booking_v3", JSON.stringify(info));
}

function getBillMeta() {
  const saved = localStorage.getItem("cj_bill_meta_v3");
  return saved ? JSON.parse(saved) : { customerName: "", orderType: "Dine-in", table: "Table 1" };
}

function saveBillMetaData(meta) {
  localStorage.setItem("cj_bill_meta_v3", JSON.stringify(meta));
}