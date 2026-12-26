
use("online_store_db");


function show(title, cursorOrResult) {
    print("\n==================================================");
    print(title);
    print("==================================================");
    if (cursorOrResult && typeof cursorOrResult.toArray === "function") {
        printjson(cursorOrResult.toArray());
    } else {
        printjson(cursorOrResult);
    }
}


const electronics = db.categories.findOne({ name: "Electronics" });
const omar        = db.customers.findOne({ email: "omar.said@example.com" });
const karim       = db.customers.findOne({ email: "karim.adel@example.com" });



show(
    "Q1. Products in category: Electronics",
    db.products.find(
        { category_id: electronics._id },
        { _id: 0, name: 1, price: 1, stock_quantity: 1 }
    ).sort({ price: 1 })
);



show(
    "Q2. Orders placed by Omar Said",
    db.orders.find(
        { customer_id: omar._id },
        { _id: 0, order_date: 1, status: 1, items: 1, total: 1 }
    ).sort({ order_date: -1 })
);



show(
    "Q3. Orders between 2026-11-01 and 2026-11-15",
    db.orders.find(
        {
            order_date: {
                $gte: new Date("2026-11-01"),
                $lt:  new Date("2026-11-16")
            }
        },
        { _id: 0, customer_id: 1, order_date: 1, status: 1, total: 1 }
    ).sort({ order_date: 1 })
);



show(
    "Q4a. Wireless Mouse stock BEFORE update",
    db.products.findOne({ name: "Wireless Mouse" }, { _id: 0, name: 1, stock_quantity: 1 })
);

show(
    "Q4b. Update result",
    db.products.updateOne(
        { name: "Wireless Mouse", stock_quantity: { $gte: 5 } },
        { $inc: { stock_quantity: -5 } }
    )
);

show(
    "Q4c. Wireless Mouse stock AFTER update",
    db.products.findOne({ name: "Wireless Mouse" }, { _id: 0, name: 1, stock_quantity: 1 })
);



const orderToCancel = db.orders.find({
    $and: [
        { customer_id: karim._id },
        { status: { $in: ["Pending", "Shipped"] } }
    ]
}).sort({ order_date: 1 }).limit(1).toArray()[0];

if (orderToCancel) {
    show(
        "Q5a. Cancel result",
        db.orders.updateOne(
            { _id: orderToCancel._id },
            { $set: { status: "Cancelled", cancelled_at: new Date() } }
        )
    );
    show(
        "Q5b. Order AFTER cancellation",
        db.orders.findOne(
            { _id: orderToCancel._id },
            { _id: 0, order_date: 1, status: 1, cancelled_at: 1, total: 1 }
        )
    );
} else {
    print("\nQ5. No Pending/Shipped order found for Karim Adel to cancel.");
}



show(
    "Q6. Products priced between 300 and 1000",
    db.products.find(
        { price: { $gte: 300, $lte: 1000 } },
        { _id: 0, name: 1, price: 1 }
    ).sort({ price: 1 })
);


show(
    "Q7. Low-stock OR premium products ($or)",
    db.products.find(
        {
            $or: [
                { stock_quantity: { $lt: 30 } },
                { price: { $gt: 1000 } }
            ]
        },
        { _id: 0, name: 1, price: 1, stock_quantity: 1 }
    )
);

print("\nAll queries executed successfully!");

