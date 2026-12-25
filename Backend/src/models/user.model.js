import mongoose from 'mongoose'
import bcryptjs from 'bcryptjs'
const userSchema=new mongoose.Schema({
    email:{type:String,required:true,unique:true},
    contact:{type:String,default:null},
    fullname:{type:String,required:true},
    password:{type:String,required:function(){
        return !this.googleId;
    }},
    role:{
        type:String,
        enum:["buyer","seller"],
        default:"buyer"
    },
    googleId:{type:String,default:null},
    isSeller:{type:Boolean,default:false}
})
userSchema.pre("save", async function () {

    if (!this.password || !this.isModified("password")) {
        return
    }

    this.password = await bcryptjs.hash(this.password, 10)
})
userSchema.methods.comparepassword=async function(password){
    if (!this.password) {
        return false
    }
    return await bcryptjs.compare(password,this.password)
    
}


const usermodel=mongoose.model("user",userSchema)
export default  usermodel;
