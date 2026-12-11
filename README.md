# AutoHub Car Catalog

Student: Temirlan Bolat, group IT-2504.

Assignment 1. Server-Side Programming Fundamentals with Node.js.

## About the project

AutoHub is a small car catalog. The server is written without Express or any other framework. It uses only the built-in Node.js modules node:http, node:fs/promises, node:path, node:url and node:crypto.

The server shows a web page with the list of cars, returns cars as JSON, accepts new cars from the page and saves them in a file. The main resource of the project is cars, and the filter field is brand.

## How to start

Install Node.js version 20 or newer. The project has no dependencies, so npm install is not needed.

Run npm start in the project folder. The terminal will show the message Server running at http://localhost:3000. Open this address in the browser.

Run npm run dev to start the server in watch mode. In this mode the server restarts by itself after every change in the code.

The server listens on port 3000. To use another port, set the PORT environment variable before the start.

## Project structure

The file server.js creates the server, connects the modules and catches unexpected errors.

The folder modules has three own modules. The module storage.js reads and writes the data file and has the functions getAll, getById and create. The module router.js checks the method and the path of every request, reads the request body, checks the data and sends the answer. The module logger.js writes every request to the terminal and to the log file.

The folder data contains the file cars.json with ten cars. The folder public contains the page index.html, the styles style.css and the frontend script app.js. The folder logs is where the file requests.log is created. The folder tests contains JSON bodies for testing POST requests. The folder postman contains a Postman collection with all requests and error cases.

## API

GET on the path / returns the main HTML page with status 200.

GET on the paths /style.css and /app.js returns the static files with the correct Content-Type and status 200.

GET on the path /api/cars returns all cars as a JSON array with status 200.

GET on the path /api/cars with the query parameter brand returns only the cars of this brand, for example /api/cars?brand=BMW. Upper and lower case letters do not matter. If no car matches, the server returns an empty array with status 200.

GET on the path /api/cars/ with an id at the end returns one car with status 200. If there is no car with this id, the server returns status 404.

POST on the path /api/cars creates a new car from a JSON body and returns it with status 201. If the data is wrong, the server returns status 400.

Any other path that starts with /api returns a JSON error with status 404. Any other page returns a simple HTML Not Found page with status 404.

## Car fields

Every car has an id. The id is created on the server with crypto.randomUUID and is never taken from the client.

The fields brand, model, bodyType and fuelType are required text. The field year is a required number from 1900 to 2027. The field priceUsd is a required number greater than zero. The field horsepower is a required number greater than zero. The field inStock is true or false, and if it is not sent it is true. The field colors is a list of colors and is not required. The field addedAt is the date when the car was added, the server sets it by itself.

## Errors

All JSON errors have the same format. It is an object with one field named error, which holds the text of the error.

The server returns status 400 when the body is not valid JSON or when the car data is wrong. The message says which field is wrong.

The server returns status 404 when the car id does not exist, when the API path does not exist, or when the page does not exist.

The server returns status 405 when a known API path is called with a wrong method, for example DELETE on /api/cars. The response has the Allow header with the allowed methods.

The server returns status 500 for any unexpected error, for example when cars.json contains broken JSON. The client only gets the text Internal Server Error. The details and the stack trace are printed only in the terminal.

If the file cars.json does not exist, the server does not crash. It creates the file with an empty list and continues to work.

## Logging

Every request is written as one line to the terminal and to the file logs/requests.log. The line contains the time, the method, the address, the status code and how long the request took in milliseconds. The line is written when the response is finished, so the final status code is already known.

## Testing

The folder tests contains JSON bodies for POST requests: a correct car, invalid JSON, a car without a model and a car with wrong values. They can be sent with curl, for example curl.exe -i -X POST -H "Content-Type: application/json" --data-binary "@tests/new-car.json" http://localhost:3000/api/cars.

Open Postman, choose Import and select the file from the postman folder. The collection contains the normal requests and all error cases: invalid JSON, missing field, wrong values, unknown id, wrong method and unknown path.
