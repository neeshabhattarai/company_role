const mongoose=require('mongoose');
const dotenv=require('dotenv');
dotenv.config()
const connectionDb=async()=>{
const client= await mongoose.connect(`mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASS}@blog.f75wmeu.mongodb.net/`)
return client
}
module.exports=connectionDb;