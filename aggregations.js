use("online_store_db");

print("\n========== Task 7: Order Summary ==========");

db.orders.aggregate([
   
    {
        $lookup: {
            from: "customers",
            localField: "customer_id",
            foreignField: "_id",
            as: "customer"
        }
    },
    {
        $unwind: "$customer"
    },
    {
    $project: {
        _id: 0,
        customerName: "$customer.name",
        customerEmail:"$customer.email",
        customerPhone:"$customer.phone",
        customerAddress:"$customer.address",
        items: 1,
        orderTotal: "$total",
        order_date: 1
    }}
]).forEach(printjson);

print("\n========== Task 8: Sales per Category ==========");

db.orders.aggregate([
   
    {
        $match: {
            status: { $in: ["Delivered", "Shipped"] }
        }
    }
    ,
    {
        $unwind: "$items"
    }
    
    , {
        $lookup: {
            from: "products",
            localField: "items.product_id",
            foreignField: "_id",
            as: "product"
        }
    },
    {
        $unwind: "$product"
    },
    {
        $lookup: {
            from: "categories",
            localField: "product.category_id",
            foreignField: "_id",
            as: "category"
        }
    },
    {
        $unwind: "$category"
    },
    {
        $group: {
            _id: "$category.name",
           
            totalSales: {
                $sum:{
                    $multiply:[ "$items.unit_price",
                    "$items.quantity"]
                }
            },
            numberOfItems: { $sum: "$items.quantity" }
        }
    }
]).forEach(printjson);

print("\n========== Task 9: Top-Selling Products ==========");

db.orders.aggregate([
   
    {
        $match: {
            status: { $in: ["Delivered", "Shipped"] }
        }
    }
    ,
    {
        $unwind: "$items"
    }
    
    , {
        $lookup: {
            from: "products",
            localField: "items.product_id",
            foreignField: "_id",
            as: "product"
        }
    },
    {
        $unwind: "$product"
    },
    
    {
        $group: {
            _id: "$product._id",
           
            totalQuantity: { $sum: "$items.quantity" }
           
        }
    },
    {
         $sort:{
                totalQuantity:-1
            }
    }
]).forEach(printjson);

print("\n========== Task 10: Customer Spending ==========");

db.orders.aggregate([
   
    {
        $match: {
            status: { $in: ["Delivered", "Shipped"] }
        }
    }, {
        $lookup: {
            from: "customers",
            localField: "customer_id",
            foreignField: "_id",
            as: "customer"
        }
    },
    {
        $unwind: "$customer"
    },
    {
        $group: {
            _id: "$customer._id",
            customerName: {
                $first: "$customer.name"
            },
            totalAmountsSpent: {
                $sum:"$total"
            },
            numberOfOrders: { $sum: 1 }
        }
    }
]).forEach(printjson);