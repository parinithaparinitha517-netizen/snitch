//tp check if the request is from seller 
import jwt from 'jsonwebtoken'
import {config} from '../config/config.js'
import userModel from '../models/user.model.js'

export async function authenticateSeller(req, res, next) {
    const token = req.cookies.token 
    if(!token){
        return res.status(401).json({ message: 'Authentication required' })
    }
    
        const decoded = jwt.verify(token, config.JWT_SECRET)
        const user=await userModel.findById(decoded.id)
        if(!user){
            return res.status(401).json({ message: 'User not found' })
        }   
        try{
        if(user.role !== 'seller'){
            return res.status(403).json({ message: 'Access denied. Only sellers are allowed.' })
        }
        req.user = user
        next()
    }
    catch(error){
        console.error(error)
        return res.status(500).json({ message: 'Unable to authenticate request' })
    }
      

} 
