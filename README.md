# Weftmarket: an online clothes shop in React and MySQL

A small online clothes shop called "Urban Threads". Customers browse, fill a cart and place orders, and staff manage products and orders. It is a demo: no payment is taken.

![The shop page with filters and products](screenshot.png)

## What it does

- **Customers** can search and filter 54 products, choose a size and colour, order, and see their past orders.
- **Staff** get a dashboard with sales figures, can move orders from pending to delivered, and can add or delete products.

It uses React, Express and MySQL. The server also delivers the site, so one program runs everything.

## The parts that are easy to get wrong

- **Stock:** two people can't both buy the last item. An order locks its products, and if one runs out, nothing is saved.
- **Totals:** VAT and delivery are added up in one place, in pence, so the cart, the checkout and the saved order always match.
- **Accounts:** passwords are hashed with bcrypt, and staff pages check the account's role on the server.

Six tests cover these against a real database.

## Run it

You need Node.js 20 or newer and MySQL or MariaDB.

Create the database and its products:

```bash
mysql -u root -p < database/setup.sql
```

Copy the settings file, then fill in your database login and a long random `JWT_SECRET`:

```bash
cp backend/.env.example backend/.env
```

Build the site:

```bash
cd frontend && npm ci && npm run build
```

Start the server, then open http://localhost:5000:

```bash
cd backend && npm ci && npm start
```

To open the staff pages, register on the site, then give that account access:

```bash
cd backend && npm run create-admin -- you@example.com
```

Run the tests:

```bash
cd backend && npm test
```

## Limits

- Nothing slows down repeated password guesses. Add a limit before putting this online.
- A staff account that loses its access keeps it until its login runs out, up to seven days later.
- Cancelling an order doesn't put its items back in stock.
- The photos load from Unsplash, and some only roughly match their product.
