# AutoHub Car Catalog

Student: Temirlan Bolat, group IT-2504.

Assignment 2. Web Application Architecture with Express.

## About the project

AutoHub is a small car catalog. It continues Assignment 1, but now the server uses Express and has a layered architecture. The user can view, search, filter, sort, add, edit, sell and delete cars. The data is stored in a JSON file.

## How to start

Install Node.js version 20 or newer. Run npm install in the project folder to install Express, then run npm start. The terminal will show the message Server running at http://localhost:3000. Open this address in the browser.

Run npm run dev to start the server in watch mode. To use another port, set the PORT environment variable before the start.

## Project structure

server.js starts the server. app.js configures Express, middleware and routes.

The folder routes connects methods and paths to controllers. The folder controllers reads the request and sends the response. The folder services contains the business logic. The folder repositories reads and writes the data file. The folder middleware contains logging, validation and error handling. The folder utils contains the rules for car fields and a small function for creating errors.

The folder data contains cars.json with 22 cars. The folder public contains the page. The folder logs is where requests.log is created. The folders tests and postman are for testing.

## API

GET /api/cars returns a page of cars. It supports the query parameters brand, search, sort, order, page and limit. The field sort can be year, priceUsd, horsepower or brand. The field order can be asc or desc. The limit can be from 1 to 100. If limit is not sent, it is 100.

GET /api/cars/:id returns one car.

POST /api/cars creates a car. PUT /api/cars/:id replaces all fields of a car. PATCH /api/cars/:id changes only the fields that were sent. DELETE /api/cars/:id deletes a car.

POST /api/cars/:id/sell marks a car as sold, so it is no longer in stock. If the car is not in stock already, the server returns status 409.

GET /api/cars/stats returns the number of cars, how many are in stock, the average price and the number of cars of every brand.

## Car fields

The fields brand, model, year, priceUsd, bodyType, fuelType and horsepower are required. The fields inStock and colors are not required. The fields id and addedAt are set by the server and cannot be changed by the user.

## Errors

Validation errors contain the fields error, details and requestId. Other errors contain the fields error, message and requestId.

The server returns 400 for invalid data, 404 for a record or path that does not exist, 405 for a wrong method, 409 when a car cannot be sold and 500 for an unexpected error. Details of unexpected errors are printed only in the terminal.

## Screenshots

Main page with statistics, search and the list of cars.

![Main page with statistics, search and the list of cars.](screenshots/main-page.png)

Search, brand filter and sorting together.

![Search, brand filter and sorting together.](screenshots/search.png)

Details of one car.

![Details of one car.](screenshots/details.png)

A new car was added.

![A new car was added.](screenshots/add-car.png)

Editing a car.

![Editing a car.](screenshots/edit-car.png)

Confirmation before deleting.

![Confirmation before deleting.](screenshots/delete-confirm.png)

A car was sold.

![A car was sold.](screenshots/sell-car.png)

Validation errors from the server are shown under the form.

![Validation errors from the server are shown under the form.](screenshots/validation-errors.png)

API answer with all query parameters.

![API answer with all query parameters.](screenshots/api-query.png)

Validation error, status 400.

![Validation error, status 400.](screenshots/api-400.png)

Unknown id and unknown path, status 404.

![Unknown id and unknown path, status 404.](screenshots/api-404.png)

Selling a car that is not in stock, status 409.

![Selling a car that is not in stock, status 409.](screenshots/api-409.png)
