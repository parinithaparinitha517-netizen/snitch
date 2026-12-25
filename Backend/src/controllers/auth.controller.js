import userModel from '../models/user.model.js'
import { config } from '../config/config.js'
import jwt from 'jsonwebtoken'

const authCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
}

function createAuthToken(user) {
    return jwt.sign({ id: user._id , role: user.role }, config.JWT_SECRET, { expiresIn: '7d' })
}

function setAuthCookie(res, token) {
    res.cookie('token', token, authCookieOptions)
}

async function sendTokenresponse(user, res, message, statusCode = 201) {
    const token = createAuthToken(user)
    setAuthCookie(res, token)
    return res.status(statusCode).json({
        message,
        success: true,
        user: {
            id: user._id,
            email: user.email,
            contact: user.contact,
            fullname: user.fullname,
            role: user.role

        }


    })


}

export const getCurrentUser = async (req, res) => {
    const { user } = req
    return res.status(200).json({
        success: true,
        user: {
            id: user._id,
            email: user.email,
            contact: user.contact,
            fullname: user.fullname,
            role: user.role
        }
    })
}

export const logout = (_req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    })
    return res.status(200).json({ success: true, message: 'Logged out successfully' })
}

export const register = async (req, res) => {
    const { email, contact, password, fullname, isSeller } = req.body
    try {
        const userexists = await userModel.findOne({ $or: [{ email }, { fullname }] })
        if (userexists) {



            return res.status(400).json({ message: "user with this email or username already exists " }

            )

        }
        const user = await userModel.create({
            email, contact, fullname, password, role: isSeller ? "seller" : 'buyer', isSeller
        })
        return sendTokenresponse(user, res, "user registered successfully")

    }

    catch (err) {
        console.error(err)
        return res.status(500).json({ message: "server error" })
    }

}
export const login = async (req, res) => {
    const { email, password } = req.body
    try {
        const user = await userModel.findOne({ email })
        if (!user || !(await user.comparepassword(password))) {
            return res.status(401).json({ message: "Invalid email or password" })
        }
        return sendTokenresponse(user, res, "user logged in successfully", 200)
    }
    catch (err) {
        console.error(err)
        return res.status(500).json({ message: "server error" })
    }
}

export const callback = async (req, res) => {
    try {
        const profile = req.user
        console.log(profile)
        const email = profile.emails?.[0]?.value?.toLowerCase()
        const profilepic=profile.photos?.[0]?.value
        if (!email || profile._json?.email_verified === false || profile._json?.verified_email === false) {
            return res.redirect('http://localhost:5173/register?oauthError=unverified_email')
        }

        let user = await userModel.findOne({ email })
        if (!user) {
            user = await userModel.create({
                email,
                fullname: profile.displayName || email.split('@')[0],
                googleId: profile.id
            })
        }

        setAuthCookie(res, createAuthToken(user))
        return res.redirect('http://localhost:5173/')
    } catch (err) {
        console.error(err)
        return res.redirect('http://localhost:5173/register?oauthError=server_error')
    }
}