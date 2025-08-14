const fs = require('fs');

const medicines = [
    { "id": 1, "name": "Paracetamol 500mg", "price": 15000 },
    { "id": 2, "name": "Amoxicillin 250mg", "price": 35000 },
    { "id": 3, "name": "Loratadin 10mg", "price": 20000 },
    { "id": 4, "name": "Vitamin C 500mg", "price": 45000 },
    { "id": 5, "name": "Berberin 100mg", "price": 18000 },
    { "id": 6, "name": "Ibuprofen 400mg", "price": 25000 },
    { "id": 7, "name": "Cetirizin 10mg", "price": 22000 },
    { "id": 8, "name": "Omeprazol 20mg", "price": 55000 },
    { "id": 9, "name": "Salbutamol 2mg", "price": 30000 },
    { "id": 10, "name": "B Complex", "price": 60000 }
];

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateOrder(id, date) {
    const numItems = getRandomInt(1, 5);
    const items = [];
    let total = 0;

    for (let i = 0; i < numItems; i++) {
        const medicine = medicines[getRandomInt(0, medicines.length - 1)];
        const quantity = getRandomInt(1, 5);
        items.push({
            id: medicine.id,
            name: medicine.name,
            price: medicine.price,
            quantity: quantity
        });
        total += medicine.price * quantity;
    }

    return {
        id: id,
        date: date.toISOString(),
        items: items,
        total: total
    };
}

function generateOrdersForDateRange(startDate, endDate) {
    const orders = [];
    let currentDate = new Date(startDate);
    let orderId = 1;

    while (currentDate <= endDate) {
        const numOrdersPerDay = getRandomInt(5, 15);
        for (let i = 0; i < numOrdersPerDay; i++) {
            const orderDate = new Date(currentDate);
            orderDate.setHours(getRandomInt(8, 22), getRandomInt(0, 59), getRandomInt(0, 59));
            orders.push(generateOrder(orderId++, orderDate));
        }
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return orders;
}

const startDate = new Date('2024-06-01');
const endDate = new Date('2024-07-31');
const newOrders = generateOrdersForDateRange(startDate, endDate);

fs.writeFileSync('../src/data/new_orders.json', JSON.stringify(newOrders, null, 2));

console.log(`Generated ${newOrders.length} orders from ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}.`);
