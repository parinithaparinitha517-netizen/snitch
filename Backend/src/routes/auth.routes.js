import {Router} from 'express'
import { ValidationRegisteredUser } from '../validator/auth.validator.js'
import { register } from '../controllers/auth.controller.js'
const router=Router()
router.post("/register",ValidationRegisteredUser,register)
export default router