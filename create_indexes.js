use("online_store_db");

db.createCollection("categories");
db.createCollection("customers");
db.createCollection("products");
db.createCollection("orders");

db.customers.createIndex(
    {email:1},
    {unique: true, name:"idx_unique_customer_email"}
);

db.products.createIndex(
    {category_id: 1, price: 1},
    {name: "idx_products_category_price"}
);

db.orders.createIndex(
    {customer_id: 1, order_date: -1},
    {name: "idx_orders_customer_date"}
);


print("All Collections and Indexes are Created Successfully!");