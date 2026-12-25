import mongoose from 'mongoose'
const productSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true},
    description:{
        type:String,
        required:true
    },
    seller:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    }   , 
    price:[{
        price_amount:{
        type:Number,
        required:true
        },price_currency:{
            type:String,
            enum:["USD","EUR","GBP","INR"],
            default:"INR"
    }
    }
],
    images:[
        {
            url:{
                type:String,
                required:true
            },
            alt:{
                type:String,
                required:true
            }
        }
    ],
},{timestamps:true})
const productmodel=mongoose.model("product",productSchema)
export default productmodel