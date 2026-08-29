import usermodel from '../models/user.model.js'
import userModel from '../models/user.model.js'
import {config} from '../config/config.js'
async function sendTokenresponse(user,res,message){
    const token=jwt.sign({
        id:user._id

    },config.JWT_SECRET,{
        expiresIn:"7d",
})
res.cookie("token",token)
return res.status(200).json({
    message,
    success:true,
    token,
    user:{
        id:user._id,
        email:user.email,
        contact:user.contact,
        fullname:user.fullname,
        role:user.role

    }


})

    
}
export const register=async(req,res)=>{
    const {email,contact,password,fullname,isSeller}=req.body
    try{
        const userexists=await userModel.findOne({$or:[{email},{fullname}]})
        if (userexists){
            
        
    
            return res.status(400).json({message:"user with this email or username already exists "}

            )

  }
  const user=await userModel.create({
    email,contact,fullname,password,role:isSeller?"seller":'buyer'
  })
  res.status(201).json({
    message: "User registered successfully",
    user: {
        id: user._id,
        email: user.email,
        contact: user.contact,
        fullname: user.fullname
    }
});
  await sendTokenresponse(user,res,"user registered successfully")

    }
    
    catch(err){
        console.log(error)
        res.status(500).json({message:"server error"})
    }

}