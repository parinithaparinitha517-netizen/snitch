import mongoose from 'mongoose'
import bcryptjs from 'bcryptjs'
const userSchema=new mongoose.Schema({
    email:{type:String,required:true,unique:true},
    contact:{type:String,required:true},
    fullname:{type:String,required:true},
    password:{type:String,required:true},
    role:{
        type:String,
        enum:["buyer","seller"],
        defualt:"seller"
    },
    isSeller:{type:Boolean,required:true}
})
userSchema.pre("save",async function(next){
    if(!this.isModified("password")){
        return next()
    }
    this.password=await bcrypt.hash(this.password,10)
    next()


})
userSchema.methods.comparepassword=async function(password){
    return await bcrypt.compare(password,this.password)
    
}


const usermodel=mongoose.model("user",userSchema)
export default  usermodel;