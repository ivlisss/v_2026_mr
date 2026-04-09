import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const WS_PORT = 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Создаем директорию для uploads
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
}

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage, 
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Данные
let users = [
  {
    id: 1,
    email: 'user@example.com',
    name: 'Test User',
    password: 'password123'
  }
];

let recipes = [
  {
    id: 1,
    title: 'Классический Борщ',
    description: 'Наваристый украинский борщ со свеклой и капустой',
    calories: 250,
    cookingTime: 120,
    image: 'https://images.unsplash.com/photo-1580480055278-2289f3af3b2f?w=300&h=200&fit=crop',
    ingredients: ['свекла', 'капуста', 'картофель', 'морковь', 'лук', 'томатная паста', 'говядина'],
    authorId: 1,
    createdAt: new Date('2024-01-15').toISOString(),
    isPublic: true
  },
  {
    id: 2,
    title: 'Паста Карбонара',
    description: 'Кремовая итальянская паста с беконом и пармезаном',
    calories: 580,
    cookingTime: 25,
    image: 'https://images.unsplash.com/photo-1588013273468-315fd88ea34c?w=300&h=200&fit=crop',
    ingredients: ['спагетти', 'бекон', 'яйца', 'пармезан', 'чеснок', 'черный перец'],
    authorId: 1,
    createdAt: new Date('2024-01-20').toISOString(),
    isPublic: true
  },
  {
    id: 3,
    title: 'Цезарь с курицей',
    description: 'Свежий салат с хрустящими гренками и соусом Цезарь',
    calories: 420,
    cookingTime: 30,
    image: 'https://images.unsplash.com/photo-1550304943-4f24f54dd8d5?w=300&h=200&fit=crop',
    ingredients: ['курица', 'салат романо', 'пармезан', 'гренки', 'соус цезарь'],
    authorId: 1,
    createdAt: new Date('2024-01-25').toISOString(),
    isPublic: true
  }
];

let nextId = 4;

// WebSocket сервер
const wss = new WebSocketServer({ port: WS_PORT });
const clients = new Set();

wss.on('connection', (ws) => {
  console.log('WebSocket client connected');
  clients.add(ws);

  ws.on('close', () => {
    clients.delete(ws);
    console.log('WebSocket client disconnected');
  });
});

function broadcastNewRecipe(recipe) {
  const message = JSON.stringify({
    type: 'NEW_RECIPE',
    recipe: recipe
  });
  
  clients.forEach(client => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

// API Routes
app.post('/api/register', (req, res) => {
  const { email, name, password } = req.body;
  
  console.log('Register attempt:', { email, name });
  
  if (!email || !name || !password) {
    return res.status(400).json({ error: 'Все поля обязательны' });
  }
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Пользователь уже существует' });
  }
  
  const user = {
    id: users.length + 1,
    email,
    name,
    password
  };
  
  users.push(user);
  console.log('User registered:', user);
  res.json({ message: 'Регистрация успешна', userId: user.id });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  console.log('Login attempt:', { email });
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }
  
  const token = Buffer.from(`${user.id}:${user.email}`).toString('base64');
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name
    }
  });
});

app.get('/api/recipes', (req, res) => {
  console.log('Fetching all recipes');
  const publicRecipes = recipes.filter(r => r.isPublic);
  res.json(publicRecipes);
});

app.get('/api/recipes/my', authenticateToken, (req, res) => {
  console.log('Fetching my recipes for user:', req.userId);
  const userRecipes = recipes.filter(r => r.authorId === req.userId);
  res.json(userRecipes);
});

app.get('/api/recipes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  console.log('Fetching recipe:', id);
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) {
    return res.status(404).json({ error: 'Рецепт не найден' });
  }
  res.json(recipe);
});

app.post('/api/recipes', authenticateToken, upload.single('image'), (req, res) => {
  console.log('Creating new recipe');
  console.log('Body:', req.body);
  console.log('File:', req.file);
  console.log('User:', req.userId);
  
  try {
    const { title, description, calories, cookingTime, ingredients, isPublic } = req.body;
    
    // Parse ingredients if it's a string
    let parsedIngredients = ingredients;
    if (typeof ingredients === 'string') {
      try {
        parsedIngredients = JSON.parse(ingredients);
      } catch (e) {
        parsedIngredients = ingredients.split(',').map(i => i.trim());
      }
    }
    
    const imageUrl = req.file 
      ? `http://localhost:${PORT}/uploads/${req.file.filename}`
      : 'https://via.placeholder.com/300x200?text=Recipe+Image';
    
    const newRecipe = {
      id: nextId++,
      title: title,
      description: description,
      calories: parseInt(calories),
      cookingTime: parseInt(cookingTime),
      image: imageUrl,
      ingredients: parsedIngredients,
      authorId: req.userId,
      createdAt: new Date().toISOString(),
      isPublic: isPublic === 'true' || isPublic === true
    };
    
    recipes.push(newRecipe);
    console.log('Recipe created:', newRecipe);
    
    if (newRecipe.isPublic) {
      broadcastNewRecipe(newRecipe);
    }
    
    res.json(newRecipe);
  } catch (error) {
    console.error('Error creating recipe:', error);
    res.status(500).json({ error: 'Ошибка при создании рецепта' });
  }
});

app.put('/api/recipes/:id', authenticateToken, upload.single('image'), (req, res) => {
  const recipeId = parseInt(req.params.id);
  console.log('Updating recipe:', recipeId);
  
  const recipeIndex = recipes.findIndex(r => r.id === recipeId);
  
  if (recipeIndex === -1) {
    return res.status(404).json({ error: 'Рецепт не найден' });
  }
  
  if (recipes[recipeIndex].authorId !== req.userId) {
    return res.status(403).json({ error: 'Нет прав на редактирование' });
  }
  
  const { title, description, calories, cookingTime, ingredients, isPublic } = req.body;
  
  let parsedIngredients = ingredients;
  if (typeof ingredients === 'string') {
    try {
      parsedIngredients = JSON.parse(ingredients);
    } catch (e) {
      parsedIngredients = ingredients.split(',').map(i => i.trim());
    }
  }
  
  const imageUrl = req.file 
    ? `http://localhost:${PORT}/uploads/${req.file.filename}`
    : recipes[recipeIndex].image;
  
  recipes[recipeIndex] = {
    ...recipes[recipeIndex],
    title: title || recipes[recipeIndex].title,
    description: description || recipes[recipeIndex].description,
    calories: calories ? parseInt(calories) : recipes[recipeIndex].calories,
    cookingTime: cookingTime ? parseInt(cookingTime) : recipes[recipeIndex].cookingTime,
    image: imageUrl,
    ingredients: parsedIngredients || recipes[recipeIndex].ingredients,
    isPublic: isPublic !== undefined ? (isPublic === 'true' || isPublic === true) : recipes[recipeIndex].isPublic
  };
  
  console.log('Recipe updated:', recipes[recipeIndex]);
  res.json(recipes[recipeIndex]);
});

app.delete('/api/recipes/:id', authenticateToken, (req, res) => {
  const recipeId = parseInt(req.params.id);
  console.log('Deleting recipe:', recipeId);
  
  const recipeIndex = recipes.findIndex(r => r.id === recipeId);
  
  if (recipeIndex === -1) {
    return res.status(404).json({ error: 'Рецепт не найден' });
  }
  
  if (recipes[recipeIndex].authorId !== req.userId) {
    return res.status(403).json({ error: 'Нет прав на удаление' });
  }
  
  recipes.splice(recipeIndex, 1);
  console.log('Recipe deleted');
  res.json({ message: 'Рецепт удален' });
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }
  
  const token = authHeader.substring(7);
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const [userId, email] = decoded.split(':');
    req.userId = parseInt(userId);
    req.userEmail = email;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Неверный токен' });
  }
}

app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`✅ Mock server running on http://localhost:${PORT}`);
  console.log(`✅ WebSocket server running on ws://localhost:${WS_PORT}`);
  console.log(`========================================`);
  console.log(`📝 Test credentials:`);
  console.log(`   Email: user@example.com`);
  console.log(`   Password: password123`);
  console.log(`========================================`);
});