# Faculty of Computing and Artificial Intelligence

Cairo University

SIS418: Selected Topics in Database

# MongoDB Project – Option 1: Online Store and Order Analytics

## Project Objective

This project implements an online store database with MongoDB. It demonstrates document modeling, embedded and referenced relationships, CRUD operations, MongoDB query operators, aggregation pipelines, and indexes.

## Submission Structure

The project folder should use the submission format below:

```text
MongoDB_Project1_StudentID/
├── create_indexes.js
├── insert_data.js
├── queries.js
├── aggregations.js
├── README.md
└── screenshots/
    └── compass_view.png
```

For a group submission, replace `StudentID` as required by the group and use the ZIP format `studentID_projectNumber.zip`.

## Database Schema

The scripts use the MongoDB database `online_store_db`.

### Categories

```text
categories
  _id
  name
```

### Customers

```text
customers
  _id
  name
  email
  phone
  address
```

### Products

```text
products
  _id
  name
  category_id  -> categories._id
  price
  stock_quantity
```

### Orders

```text
orders
  _id
  customer_id  -> customers._id
  order_date
  status
  cancelled_at (optional)
  total
  items: [
    {
      product_id,
      unit_price,
      quantity
    }
  ]
```

## Design Decisions

### Embedded data

Order items are embedded inside each order document. This models a strong parent-child relationship: items belong to their order and are normally read, calculated, and displayed together. Embedding preserves the purchase-time unit price and quantity and avoids a separate order-items collection.

### Referenced data

- Each order references a customer through `customer_id`.
- Each product references a category through `category_id`.
- Each embedded order item references a product through `product_id`.

References were used where the same entity is shared or may be maintained independently. Customers, categories, and products therefore have single records that can be updated and reused rather than being duplicated in every order.

### Constraints and assumptions

- Customer email is unique.
- Each order has at least one embedded item.
- Order item `unit_price` is stored at purchase time and is not expected to change when the product price changes later.
- Products in the supplied sample data use category IDs returned by `insertMany` for existing categories. The sample script does not add a MongoDB schema validator or application-level check to prevent future invalid references.
- Order status values include `Pending`, `Shipped`, `Delivered`, and `Cancelled`.
- For sales reports, only `Delivered` and `Shipped` orders are considered completed sales.
- The sample data includes 5 categories, 10 customers, 12 products, and 18 orders.

## Project Files

| File | Purpose |
| --- | --- |
| `create_indexes.js` | Creates the required collections and indexes. It must be run before inserting data. |
| `insert_data.js` | Inserts sample categories, customers, products, and orders. |
| `queries.js` | Demonstrates CRUD operations and find queries. |
| `aggregations.js` | Runs the required order and sales aggregation pipelines. |
| `README.md` | Documents the database design and usage instructions. |
| `screenshots/compass_view.png` | Shows the database or a collection in MongoDB Compass. |

## Prerequisites

- MongoDB Server
- MongoDB Shell (`mongosh`)
- MongoDB Compass for the required screenshot

Verify MongoDB Shell:

```bash
mongosh --version
```

## Setup and Execution

Start MongoDB, open a terminal in the project directory, and run the scripts in order:

```bash
mongosh create_indexes.js
mongosh insert_data.js
mongosh queries.js
mongosh aggregations.js
```

Alternatively, from `mongosh`:

```javascript
load("create_indexes.js")
load("insert_data.js")
load("queries.js")
load("aggregations.js")
```

Running `create_indexes.js` more than once can fail if collections already exist. To recreate the database, drop `online_store_db` before rerunning the setup scripts.

## Required Queries

`queries.js` includes:

- `Electronics` products sorted by ascending price.
- Orders for the customer with email `omar.said@example.com`, sorted by descending `order_date`.
- Orders from `2026-11-01` inclusive through `2026-11-16` exclusive, sorted by ascending `order_date`.
- A stock update that decreases `Wireless Mouse` stock by 5 only when its current stock is at least 5.
- Cancellation of the earliest `Pending` or `Shipped` order for `karim.adel@example.com`, setting `status` to `Cancelled` and adding `cancelled_at`.
- Products priced from 300 through 1000 inclusive, sorted by ascending price.
- Products with stock below 30 or price above 1000.

## Aggregation Pipelines

### 7. Order Summary

The pipeline uses `$lookup` to join `orders.customer_id` to `customers._id`, `$unwind` to remove unmatched or expanded customer arrays, and `$project` to return `_id: 0`, `customerName`, `customerEmail`, `customerPhone`, `customerAddress`, `items`, `orderTotal` (from `total`), and `order_date`.

**Purpose:** Present an order together with the customer's identifying information.

### 8. Sales per Category

The pipeline first uses `$match` for `status` values `Delivered` or `Shipped`, then `$unwind` on `items`. It uses `$lookup` to join `items.product_id` to `products._id`, `$unwind` on `product`, `$lookup` to join `product.category_id` to `categories._id`, and `$unwind` on `category`. It finishes with `$group` by `category.name`, producing `numberOfItems` by summing `items.quantity` and `totalSales` by multiplying `items.unit_price` by `items.quantity` before summing.

**Purpose:** Measure the number of items sold and the revenue generated for each category.

### 9. Top-Selling Products

The pipeline filters completed orders with `$match`, `$unwind`s the embedded `items`, and uses `$lookup` plus `$unwind` to join each item to `products`. It uses `$group` with `_id: "$product._id"` and sums `items.quantity` into `totalQuantity`, then sorts by `totalQuantity: -1`. It does not limit the result to a fixed number of products.

**Purpose:** Rank products by the total quantity sold.

### 10. Customer Spending

The pipeline filters completed orders with `$match`, uses `$lookup` and `$unwind` to join `orders.customer_id` to `customers._id`, and uses `$group` with `_id: "$customer._id"`. It stores the customer name with `$first`, sums `total` into `totalAmountsSpent`, and counts orders with `$sum: 1` as `numberOfOrders`.

**Purpose:** Identify customer purchasing activity and total spending.

## Indexes

`create_indexes.js` creates:

- `customers` unique index `{ email: 1 }`, named `idx_unique_customer_email`
- `products` compound index `{ category_id: 1, price: 1 }`, named `idx_products_category_price`
- `orders` compound index `{ customer_id: 1, order_date: -1 }`, named `idx_orders_customer_date`
