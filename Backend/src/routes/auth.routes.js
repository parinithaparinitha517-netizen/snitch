import { Router } from 'express'
import { ValidationLoginUser, ValidationRegisteredUser } from '../validator/auth.validator.js'
import { callback, getCurrentUser, login, logout, register } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import passport from 'passport'
const router = Router()


import { config } from '../config/config.js'
router.post("/register", ValidationRegisteredUser, register)
router.post("/login", ValidationLoginUser, login)
router.get('/me', requireAuth, getCurrentUser)
router.post('/logout', logout)
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }))
router.get(
    "/google/callback",
    passport.authenticate("google", {
        failureRedirect: config.NODE_ENV=="development" ? "http://localhost:5173/register?oauthError=failed" : undefined,
        session: false
    }),
    callback
)
export default router