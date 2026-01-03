const express = require('express');
const app = express();
const port = 3000
const cors = require('cors');
const {rateLimit}=require('express-rate-limit')
const dotenv=require('dotenv').config()
const mongoose=require('mongoose')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
let secretkey=process.env.SECRETKEY

async function connection(){
   await mongoose.connect(process.env.MONGODBURL)
   
}


let productschema=new mongoose.Schema({
  title:{type:String,required:true},
  price:{type:Number,required:true},
  image:{type:String,required:true},

})

const productmodel=mongoose.model('products',productschema)

let registerschema=new mongoose.Schema({
  email:{type:String,required:true,unique:true},
  username:{type:String,required:true},
  password:{type:String,required:true}
})

const finalusers=mongoose.model('users',registerschema)

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 1000, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
	// store: ... , // Redis, Memcached, etc. See below.
})
app.use(cors());

app.use(limiter)
app.use(express.json())
// TEST route
app.get('/', (req, res) => {
  res.send('Server is running');
});

// PRODUCTS route 
// app.get('/products', (req, res) => {
//   res.json(products);
// });
app.post('/products',async(req,res)=>{
try{
  const {title,price,image}=req.body
  await productmodel.create({title,price,image})
  res.status(201).json({msg:"products are added successfully"})
}catch(error){
 res.json({
   msg:error.message
 })
}
})

app.get('/products',async (req,res)=>{
  try{
    let products=await productmodel.find()
    res.json(products)

  }catch(error){
    res.json({
      msg:error.message
    })
  }
})

app.put('/products',async (req,res)=>{
  try{
    let products=await productmodel.findByIdAndUpdate('69576c7344770b0ede8395cb',{price:400})
    res.status(200).json({
      msg:"products are updated"
    })

  }catch(error){
    res.json({
      msg:error.message
    })
  }
})


app.delete('/products',async (req,res)=>{
  try{
    let products=await productmodel.findByIdAndDelete('69576c7344770b0ede8395cb')
    res.status(200).json({
      msg:"products are deleted"
    })

  }catch(error){
    res.json({
      msg:error.message
    })
  }
})



// registration
app.post('/register',async (req,res)=>{
  try{
  const {email,username,password}=req.body
  let users=await finalusers.findOne({email})
  if(users) return res.json({
    msg:"user is exicts"
  })
  let hashpasswords=await bcrypt.hash(password,10)
  finalusers.create({email,username,password:hashpasswords})
  res.status(201).json({msg:"register is successful"})
  }catch(error){
   res.json({"msg":error.message})
  }
})


// login
app.post('/login',async(req,res)=>{
try{
  const {email,password}=req.body;
  let users=await finalusers.findOne({email})
  if(!users) return res.json('invalid credinsals')
  let checkpassword=await bcrypt.compare(password,users.password)
if(! checkpassword) return res.json({"msg":"mail or password incorrect password"})
  let payload={email:email}
let token=jwt.sign(payload,secretkey,{expiresIn:'1h'})
  res.json({"msg":"login successful",token:token})
}catch(error){
  res.json({"msg":error.message})
}

})
// demo

// START server
app.listen(port,async() => {
  console.log(`Server running on http://localhost:${port}`);
  connection();
  console.log('DB CONNECTED')

})