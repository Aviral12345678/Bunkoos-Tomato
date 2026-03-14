import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URL);
  console.log("DB Connected");
};

const addAdmin = async () => {
  await connectDB();
  const userModel = mongoose.model("user", new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: { type: String, default: "user" },
    cartData: { type: Object, default: {} }
  }, { minimize: false }));

  const existingAdmin = await userModel.findOne({ email: "admin@admin.com" });
  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);
    const admin = {
      name: "Admin",
      email: "admin@admin.com",
      password: hashedPassword,
      role: "admin",
      cartData: {}
    };
    await userModel.create(admin);
    console.log("Admin user added");
  } else {
    console.log("Admin user already exists");
  }

  // Add sample food
  const foodModel = mongoose.model("food", new mongoose.Schema({
    name: String,
    description: String,
    price: Number,
    category: String,
    image: String
  }));

  const existingFoods = await foodModel.find({});
  if (existingFoods.length === 0) {
    const foods = [
      { name: "Pizza", description: "Delicious cheese pizza", price: 10, category: "Pizza", image: "pizza.jpg" },
      { name: "Burger", description: "Juicy beef burger", price: 8, category: "Burger", image: "burger.jpg" },
      { name: "Pasta", description: "Creamy pasta", price: 12, category: "Pasta", image: "pasta.jpg" }
    ];
    await foodModel.insertMany(foods);
    console.log("Sample foods added");
  } else {
    console.log("Foods already exist");
  }

  process.exit();
};

addAdmin();