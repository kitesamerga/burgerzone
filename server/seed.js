import mongoose from 'mongoose';import 'dotenv/config';import {Burger} from './models.js';
await mongoose.connect(process.env.MONGO_URI);await Burger.deleteMany();
const I=n=>`/images/b${n}.jpg`;
await Burger.insertMany([
 {name:'Classic Cheese',desc:'Sesame bun, melted cheddar, fresh lettuce',price:170,cat:'Beef',img:I(8)},
 {name:'Bacon Deluxe',desc:'Bacon + Cheese = Perfect!',price:220,cat:'Beef',hot:true,img:I(4)},
 {name:'Crispy Chicken',desc:'Crispy & Tasty with garlic mayo',price:180,cat:'Chicken',img:I(3)},
 {name:'Spicy Chicken',desc:'Hot sauce, cheese, crunchy lettuce',price:200,cat:'Chicken',hot:true,img:I(2)},
 {name:'Melt Tower',desc:'Egg, bacon and rivers of cheese',price:290,cat:'Beef',hot:true,img:I(9)},
 {name:'Sesame Duo',desc:'Two juicy sesame burgers',price:260,cat:'Combo',img:I(5)},
 {name:'Smoky BBQ',desc:'Caramelised bacon, creamy sauce',price:240,cat:'Beef',img:I(7)},
 {name:'Forest Grill',desc:'Flame-grilled beef patty',price:190,cat:'Beef',img:I(1)},
 {name:'Party Pack',desc:'Six mixed burgers for sharing',price:900,cat:'Combo',img:I(6)}]);
console.log('Seeded');process.exit();
