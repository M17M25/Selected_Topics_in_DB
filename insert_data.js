use("online_store_db");

// ==============
// 1. CATEGORIES 
// ==============
const categoryResult = db.categories.insertMany([
    { name: "Electronics" },
    { name: "Home & Kitchen" },
    { name: "Books" },
    { name: "Sports & Outdoors" },
    { name: "Clothing" }
]);

const categoryIds = categoryResult.insertedIds; // [0] = Electronics, [1] = Home & Kitchen, etc...

print("Categories inserted: " + Object.keys(categoryIds).length);

// =======================================
// 2. CUSTOMERS, and email must be unique
// =======================================
const customerResult = db.customers.insertMany([
    { name: "Mohammed Yasser",   email: "mohammed.yasser@example.com",   phone: "0100-111-2222", address: "12 Tahrir St, Cairo" },
    { name: "Mona Ali",       email: "mona.ali@example.com",       phone: "0101-222-3333", address: "5 Giza Rd, Giza" },
    { name: "Omar Said",      email: "omar.said@example.com",      phone: "0102-333-4444", address: "20 Nile St, Cairo" },
    { name: "Laila Mostafa",  email: "laila.mostafa@example.com",  phone: "0103-444-5555", address: "8 Mohandeseen, Giza" },
    { name: "Youssef Nabil",  email: "youssef.nabil@example.com",  phone: "0104-555-6666", address: "33 Heliopolis, Cairo" },
    { name: "Nour Ibrahim",   email: "nour.ibrahim@example.com",   phone: "0105-666-7777", address: "7 Maadi, Cairo" },
    { name: "Karim Adel",     email: "karim.adel@example.com",     phone: "0106-777-8888", address: "15 Zamalek, Cairo" },
    { name: "Hana Mahmoud",   email: "hana.mahmoud@example.com",   phone: "0107-888-9999", address: "9 Dokki, Giza" },
    { name: "Tarek Fathy",    email: "tarek.fathy@example.com",    phone: "0108-999-0000", address: "2 Nasr City, Cairo" },
    { name: "Dina Youssef",   email: "dina.youssef@example.com",   phone: "0109-000-1111", address: "41 6th October, Giza" }
]);

const customerIds = customerResult.insertedIds;

print("Customers inserted: " + Object.keys(customerIds).length);

// ============================================================================ 
// 3. PRODUCTS (at least 10) - category_id must reference an existing category
// ============================================================================
const productResult = db.products.insertMany([
    { name: "Wireless Mouse",        category_id: categoryIds[0], price: 250,  stock_quantity: 120 },
    { name: "Bluetooth Headphones",  category_id: categoryIds[0], price: 850,  stock_quantity: 60  },
    { name: "4K Monitor 27in",       category_id: categoryIds[0], price: 6500, stock_quantity: 15  },
    { name: "Non-stick Frying Pan",  category_id: categoryIds[1], price: 400,  stock_quantity: 80  },
    { name: "Electric Kettle",       category_id: categoryIds[1], price: 550,  stock_quantity: 45  },
    { name: "Blender 1000W",         category_id: categoryIds[1], price: 1200, stock_quantity: 30  },
    { name: "Clean Code Guide",     category_id: categoryIds[2], price: 300,  stock_quantity: 50  },
    { name: "Atomic Habits (Book)",  category_id: categoryIds[2], price: 280,  stock_quantity: 70  },
    { name: "Yoga Mat",              category_id: categoryIds[3], price: 350,  stock_quantity: 90  },
    { name: "Dumbbell Set 10kg",     category_id: categoryIds[3], price: 900,  stock_quantity: 25  },
    { name: "Running Shoes",         category_id: categoryIds[4], price: 1500, stock_quantity: 40  },
    { name: "Cotton T-Shirt",        category_id: categoryIds[4], price: 180,  stock_quantity: 150 }
]);

const productIds = productResult.insertedIds;

print("Products inserted: " + Object.keys(productIds).length);

// ============================================================================
// 4. ORDERS (at least 15 were required) - items embedded, customer referenced
//    unit_price in each item = price on purchase time
// ============================================================================


// Helper to build an order item with a purchase-time price
function item(productId, unitPrice, quantity) {
    return { product_id: productId, unit_price: unitPrice, quantity: quantity };
}

function orderTotal(items) {
    return items.reduce((sum, it) => sum + it.unit_price * it.quantity, 0);
}

const ordersData = [
    {
        customer_id: customerIds[0], 
        order_date: new Date("2026-11-01"), 
        status: "Delivered",
        items: [item(productIds[0], 250, 2), item(productIds[6], 300, 1)] 
    },
    { 
        customer_id: customerIds[1], 
        order_date: new Date("2026-11-02"), 
        status: "Delivered",
        items: [item(productIds[1], 850, 1)]
    },
    {
        customer_id: customerIds[2], 
        order_date: new Date("2026-11-03"), 
        status: "Shipped",
        items: [item(productIds[3], 400, 1), item(productIds[4], 550, 1), item(productIds[5], 1200, 1)] 
    },
    {
        customer_id: customerIds[3], 
        order_date: new Date("2026-11-05"), 
        status: "Delivered",
        items: [item(productIds[8], 350, 2)] 
    },
    {
        customer_id: customerIds[4], 
        order_date: new Date("2026-11-06"), 
        status: "Cancelled",
        items: [item(productIds[2], 6500, 1)] 
    },
    {
        customer_id: customerIds[5], 
        order_date: new Date("2026-11-07"), 
        status: "Delivered",
        items: [item(productIds[9], 900, 1), item(productIds[10], 1500, 1)]
    },
    {
        customer_id: customerIds[6], 
        order_date: new Date("2026-11-08"), 
        status: "Pending",
        items: [item(productIds[11], 180, 3)] 
    },
    {
        customer_id: customerIds[7], 
        order_date: new Date("2026-11-09"), 
        status: "Delivered",
        items: [item(productIds[7], 280, 2), item(productIds[6], 300, 1)]
    },
    {
        customer_id: customerIds[8], 
        order_date: new Date("2026-11-10"), 
        status: "Shipped",
        items: [item(productIds[0], 250, 1), item(productIds[1], 850, 1)]
    },
    {
        customer_id: customerIds[9], 
        order_date: new Date("2026-11-11"), 
        status: "Delivered",
        items: [item(productIds[4], 550, 1)]
    },
    {
        customer_id: customerIds[0], 
        order_date: new Date("2026-11-15"), 
        status: "Delivered",
        items: [item(productIds[10], 1500, 1), item(productIds[11], 180, 2)]
    },
    {
        customer_id: customerIds[2], 
        order_date: new Date("2026-11-18"), 
        status: "Delivered",
        items: [item(productIds[2], 6400, 1)]
    },
    {
        customer_id: customerIds[3], 
        order_date: new Date("2026-11-20"), 
        status: "Pending",
        items: [item(productIds[5], 1200, 1), item(productIds[3], 400, 2)]
    },
    {
        customer_id: customerIds[5], 
        order_date: new Date("2026-11-22"), 
        status: "Delivered",
        items: [item(productIds[6], 300, 1), item(productIds[7], 280, 1)]
    },
    {
        customer_id: customerIds[6], 
        order_date: new Date("2026-11-25"), 
        status: "Shipped",
        items: [item(productIds[9], 900, 1)]
    },
    {
        customer_id: customerIds[7], 
        order_date: new Date("2026-12-01"), 
        status: "Delivered",
        items: [item(productIds[8], 350, 1), item(productIds[11], 180, 1)]
    },
    {
        customer_id: customerIds[8], 
        order_date: new Date("2026-12-05"), 
        status: "No-show".replace("No-show","Pending"),
        items: [item(productIds[1], 870, 1)]
    },
    {
        customer_id: customerIds[9], 
        order_date: new Date("2026-12-10"), 
        status: "Delivered",
        items: [item(productIds[0], 250, 3)]
    }
];

// attach computed total to each order before inserting
const ordersWithTotals = ordersData.map(o => ({
    customer_id: o.customer_id,
    order_date: o.order_date,
    status: o.status,
    items: o.items,
    total: orderTotal(o.items)
}));

const orderResult = db.orders.insertMany(ordersWithTotals);

print("Orders inserted: " + Object.keys(orderResult.insertedIds).length);

print("All sample data inserted successfully!");