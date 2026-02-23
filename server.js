// Import packages, initialize an express app, and define the port you will use
const express = require('express');
const app = express();
const port = 4000;


const requestLogger = (_req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${_req.method} ${_req.originalUrl}`);

  if (_req.method === 'POST' || _req.method === 'PUT') {
    console.log('Request Body:', JSON.stringify(_req.body, null, 2));
  }
  next();
};


const { body, validationResult } = require('express-validator');


app.use(express.json());
app.use(requestLogger);


if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

module.exports = app;



// Data for the server
const menuItems = [
  {
    id: 1,
    name: "Classic Burger",
    description: "Beef patty with lettuce, tomato, and cheese on a sesame seed bun",
    price: 12.99,
    category: "entree",
    ingredients: ["beef", "lettuce", "tomato", "cheese", "bun"],
    available: true
  },
  {
    id: 2,
    name: "Chicken Caesar Salad",
    description: "Grilled chicken breast over romaine lettuce with parmesan and croutons",
    price: 11.50,
    category: "entree",
    ingredients: ["chicken", "romaine lettuce", "parmesan cheese", "croutons", "caesar dressing"],
    available: true
  },
  {
    id: 3,
    name: "Mozzarella Sticks",
    description: "Crispy breaded mozzarella served with marinara sauce",
    price: 8.99,
    category: "appetizer",
    ingredients: ["mozzarella cheese", "breadcrumbs", "marinara sauce"],
    available: true
  },
  {
    id: 4,
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with molten center, served with vanilla ice cream",
    price: 7.99,
    category: "dessert",
    ingredients: ["chocolate", "flour", "eggs", "butter", "vanilla ice cream"],
    available: true
  },
  {
    id: 5,
    name: "Fresh Lemonade",
    description: "House-made lemonade with fresh lemons and mint",
    price: 3.99,
    category: "beverage",
    ingredients: ["lemons", "sugar", "water", "mint"],
    available: true
  },
  {
    id: 6,
    name: "Fish and Chips",
    description: "Beer-battered cod with seasoned fries and coleslaw",
    price: 14.99,
    category: "entree",
    ingredients: ["cod", "beer batter", "potatoes", "coleslaw", "tartar sauce"],
    available: false
  }
];

// Define routes and implement middleware here

app.get('/api/menu', (_req, res) => {
  res.json(menuItems);
  console.log("Headers:", _req.headers);
  console.log("Body:", _req.body);
});

app.get('/api/menu/:id', (_req, res) => {
  const menuId = parseInt(_req.params.id);
  const menuItem = menuItems.find(item => item.id == menuId);
  if (menuItem) {
    res.json(menuItem);
  } else {
    res.status(404).json({ error: 'Menu item not found'});
  }
});

app.post('/api/menu', (_req, res) => {
  const { name, description, price, category, ingredients, available } = _req.body;
  const newMenuItem = {
    id: menuItems.length +1,
    name,
    description,
    price, 
    category,
    ingredients,
    available
  };
  menuItems.push(newMenuItem);
  res.status(201).json(newMenuItem);
});

app.put('/api/menu/:id', (_req, res) => {
  const menuItemsId = parseInt(_req.params.id);
  const { name, description, price, category, ingredients, available } = _req.body;
  const menuIndex = menuItems.findIndex(item => item.id == menuItemsId);

  if (menuIndex == -1) {
    return res.status(404).json({error: 'Menu item not found'});
  }

  menuItems[menuIndex] = {
    id: menuItemsId,
    name,
    description,
    price,
    category,
    ingredients,
    available
  };
  res.json(menuItems[menuIndex]);
});

app.delete('/api/menu/:id', (_req, res) => {
  const menuItemsId = parseInt(_req.params.id);
  const menuIndex = menuItems.findIndex(items => items.id == menuItemsId);
  
  if (menuIndex == -1) {
    return res.status(404).json({error: 'Menu item not found'});
  }
  const deleteMenuItem = menuItems.splice(menuIndex, 1)[0];
  res.json({message: 'Menu item deleted successfully', menuItems: deleteMenuItem});
});



const todoValidation = [
  body('name')
  .isLength({ min: 3 })
  .withMessage('Name must be at least 3 characters long'),

  body('description')
  .isLength({ min: 10 })
  .withMessage('Description must be more than 10 characters'),

  body('price')
  .isFloat({ min: 0.01})
  .withMessage('Price needs to be more than $0'),

  body('category')
  .isIn(['appetizer', 'entree', 'dessert', 'beverage'])
  .withMessage('Category must be either appetizer, entree, dessert, or beverage'),

  body('ingredients')
  .isArray({ min: 1})
  .withMessage('Item must have at least 1 ingredient'),

  body('available')
  .isBoolean()
  .withMessage('Availability must be true or false'),

];


const handleValidationErrors = (_req, res, next) => {
  const errors = validationResult(_req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);

    return res.status(400).json({
      error: 'validation failed',
      messages: errorMessages
    });
  }

  if (_req.body.available === undefined) {
    _req.body.available = false;
  }
  next();
};

app.post('/api/todos', todoValidation, handleValidationErrors, (_req, res) => {
  res.status(201).json({
    message: 'Todo created succesfully',
    data: _req.body
  });
});

app.put('/api/todos/:id', todoValidation, handleValidationErrors, (_req, res) => {
  res.json({
    message: 'Todo updated succesfully',
    id: _req.params.id,
    data: _req.body
  });
});

